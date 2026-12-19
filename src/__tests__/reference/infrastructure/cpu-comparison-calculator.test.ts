import { describe, expect, it } from "vitest";
import { calculateCpuComparison } from "@/lib/converters/infrastructure/cpu-comparison";

// Vendor datasheets: Intel ARK (ark.intel.com) and AMD EPYC product pages.
//  Xeon 6980P 128C/500W; 6972P 96C; 6978P 120C; Platinum 8592V 64C; 8480+ 56C/350W; EPYC 9654 96C/360W; 9755 128C/500W Zen 5 "Turin"; 9374F 320W
//  https://www.intel.com/content/www/us/en/products/sku/240777/intel-xeon-6980p-processor-504m-cache-2-00-ghz/specifications.html
//  https://www.intel.com/content/www/us/en/products/sku/237554/intel-xeon-platinum-8592v-processor-320m-cache-2-00-ghz/specifications.html
//  https://www.amd.com/en/partner/articles/epyc-9005-series-processors.html
const row = (a: string, b: string, which = 0) => {
  const r = calculateCpuComparison({ cpuIds: `${a},${b}`, vendor: "all", generation: "all" });
  if (!r.ok) throw new Error(r.error);
  return r.value.rows[which];
};

describe("cpu-comparison reference cases", () => {
  it("EPYC 9654: 96 cores, 360 W — source: AMD EPYC 9004 product page", () => {
    const r = row("amd-epyc-9654", "intel-xeon-platinum-8480plus");
    expect(r.cores).toBe(96);
    expect(r.tdpW).toBe(360);
  });

  it("Xeon Platinum 8480+: 56 cores, 350 W — source: Intel ARK", () => {
    const r = row("amd-epyc-9654", "intel-xeon-platinum-8480plus", 1);
    expect(r.cores).toBe(56);
    expect(r.tdpW).toBe(350);
  });

  // v8-bug: Intel Xeon 6980P TDP is 500 W (Intel ARK); data says 350 W (also skews perf/W by 43%).
  it.fails("Xeon 6980P TDP is 500 W — source: Intel ARK 240777", () => {
    expect(row("intel-xeon-6980p", "amd-epyc-9654").tdpW).toBe(500);
  });

  // v8-bug: EPYC 9755 default TDP is 500 W, data says 360 W; also labelled family "Bergamo" but 9755 is Zen 5 "Turin".
  it.fails("EPYC 9755 TDP is 500 W — source: AMD EPYC 9005 series page", () => {
    expect(row("amd-epyc-9755", "amd-epyc-9654").tdpW).toBe(500);
  });

  // v8-bug: EPYC 9374F TDP is 320 W, data says 360 W.
  it.fails("EPYC 9374F TDP is 320 W — source: AMD EPYC 9004 product page", () => {
    expect(row("amd-epyc-9374f", "amd-epyc-9654").tdpW).toBe(320);
  });

  // v8-bug: 'Score normalized from 2-chip submission' entries also doubled the core count. Xeon 6972P has 96 cores (data: 192).
  it.fails("Xeon 6972P has 96 cores — source: Intel ARK Xeon 6 series", () => {
    expect(row("intel-xeon-6972p", "amd-epyc-9654").cores).toBe(96);
  });

  // v8-bug: Xeon 6978P has 120 cores (data: 240).
  it.fails("Xeon 6978P has 120 cores — source: Intel ARK Xeon 6 series", () => {
    expect(row("intel-xeon-6978p", "amd-epyc-9654").cores).toBe(120);
  });

  // v8-bug: Xeon Platinum 8592V has 64 cores (data: 128).
  it.fails("Xeon Platinum 8592V has 64 cores — source: Intel ARK 237554", () => {
    expect(row("intel-xeon-platinum-8592v", "amd-epyc-9654").cores).toBe(64);
  });
});
