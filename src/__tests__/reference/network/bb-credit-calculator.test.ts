import { describe, expect, it } from "vitest";
import { calculateBBCredits } from "@/lib/converters/network/bb-credit-calculator";

// Brocade FOS Administration Guide 9.2.x "Buffer credit allocation, full-size frames":
// credits for distance = distance_km x speed_Gbps / 2 (+6 reserved).
// https://techdocs.broadcom.com/us/en/fibre-channel-networking/fabric-os/fabric-os-administration/9-2-x/v26761894/v26760586/v26760662.html
// Worked example in that page: 50 km at 8G -> 206 buffers (= 200 + 6).
const calc = (distanceKm: number, speedGbps: 4 | 8 | 16 | 32) => {
  const r = calculateBBCredits({ distanceKm, speedGbps, portId: "1/1" });
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("bb-credit-calculator reference cases", () => {
  it("RTT over 10 km of fibre is 100 us — source: ~5 us/km one way (speed of light in glass, c/1.5)", () => {
    expect(calc(10, 8).rttMicroseconds).toBeCloseTo(100, 6);
  });

  // v8-bug: expected 200 (50*8/2, Brocade doc, 206 with 6 reserved), actual 233 (uses 1 GB/s line rate and 2148 B frames); recommended 280.
  it.fails("50 km at 8G needs 200 distance credits — source: Brocade FOS 9.2 Admin Guide (206 incl. 6 reserved)", () => {
    expect(calc(50, 8).minCredits).toBe(200);
  });

  // v8-bug: expected 80 (10*16/2), actual 94.
  it.fails("10 km at 16G needs 80 credits — source: Brocade FOS 9.2 Admin Guide formula", () => {
    expect(calc(10, 16).minCredits).toBe(80);
  });

  // v8-bug: expected 20 (10*4/2), actual 24.
  it.fails("10 km at 4G needs 20 credits — source: Brocade FOS 9.2 Admin Guide formula", () => {
    expect(calc(10, 4).minCredits).toBe(20);
  });

  // v8-bug: generated command is wrong. `portcfgex -buffers` is not a documented FOS command; in
  // `portcfglongdistance <port> LE <x>` the 3rd arg is vc_translation_link_init, not a buffer count.
  // Documented form: portcfglongdistance <port> LS 1 -buffer <n>.
  it.fails("Brocade CLI uses documented portcfglongdistance -buffer syntax — source: Brocade FOS Command Reference (portcfglongdistance)", () => {
    const r = calc(10, 8);
    expect(r.brocadePortcfgld).toMatch(/-buffer \d+/);
  });

  // v8-bug: `switchport buf-size` does not exist on Cisco MDS; closest is `switchport fcrxbufsize <bytes>` (frame size, not credits).
  it.fails("Cisco MDS commands are real NX-OS commands — source: Cisco MDS 9000 Interfaces Config Guide 8.x (Configuring Interface Buffers)", () => {
    const r = calc(10, 8);
    expect(r.mdsBufSize).not.toMatch(/buf-size/);
  });

  it("Cisco MDS fcrxbbcredit syntax — source: Cisco MDS 9000 Interfaces Config Guide 8.x", () => {
    expect(calc(10, 8).mdsFcrxbbcredit).toMatch(
      /^interface fc1\/1\n {2}switchport fcrxbbcredit \d+$/
    );
  });
});
