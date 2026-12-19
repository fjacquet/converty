import { describe, expect, it } from "vitest";
import { calculateK8sCapacity } from "@/lib/converters/infrastructure/k8s-capacity";

// Kubernetes docs "Reserve Compute Resources for System Daemons":
//   Allocatable = Node Capacity - kube-reserved - system-reserved - eviction-threshold
// https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/
// Packing uses ceil(total requests / allocatable at target utilization) (scheduler sums pod *requests*).
const base = {
  podCpuRequest: 500,
  podMemoryRequest: 512,
  podReplicas: 50,
  daemonSetCpuPerNode: 0,
  daemonSetMemoryPerNode: 0,
  nodeCpuCores: 4,
  nodeMemoryMb: 16384,
  systemReservedCpu: 100,
  systemReservedMemory: 1024,
  targetCpuUtilization: 100,
  targetMemoryUtilization: 100,
};
const run = (o = {}) => {
  const r = calculateK8sCapacity({ ...base, ...o });
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("k8s-capacity reference cases", () => {
  it("4 cores/16 GiB node, 100m+1024Mi reserved: allocatable 3900m / 15360Mi, 50 pods x 500m/512Mi -> 7 nodes (CPU-bound) — source: Kubernetes node allocatable formula", () => {
    const r = run();
    expect(r.allocatableCpuPerNode).toBe(3900);
    expect(r.allocatableMemoryPerNode).toBe(15360);
    expect(r.nodesNeededByCpu).toBe(7); // ceil(25000/3900)
    expect(r.nodesNeededByMemory).toBe(2); // ceil(25600/15360)
    expect(r.nodesNeededTotal).toBe(7);
    expect(r.limitingFactor).toBe("cpu");
  });

  it("DaemonSet requests reduce allocatable — source: Kubernetes scheduler (DaemonSet pods consume node allocatable)", () => {
    const r = run({ daemonSetCpuPerNode: 200, daemonSetMemoryPerNode: 256 });
    expect(r.allocatableCpuPerNode).toBe(3700);
    expect(r.allocatableMemoryPerNode).toBe(15104);
  });

  it("70% target utilization: 3900m x 0.7 = 2730m/node -> ceil(25000/2730) = 10 nodes — source: arithmetic from Kubernetes allocatable", () => {
    expect(run({ targetCpuUtilization: 70 }).nodesNeededTotal).toBe(10);
  });
});
