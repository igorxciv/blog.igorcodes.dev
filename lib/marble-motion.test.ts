import { describe, expect, it } from "vitest";
import { billingOutcome } from "./billing-lookup";
import {
  billingDuration,
  billingMotion,
  bounce,
  frameSeconds,
  impact,
  outlets,
  priceGates,
  queue,
  trioBeat,
  trioMotion,
  trioPads,
  trioStep,
} from "./marble-motion";

describe("marble motion", () => {
  it("never rewinds when a queued frame predates the start", () => {
    expect(frameSeconds(99, 101)).toBe(0);
    expect(frameSeconds(117, 101)).toBeCloseTo(0.016);
    expect(frameSeconds(4000, 101)).toBe(0.1);
  });
  it("loses energy on each rebound and comes to rest on the pad", () => {
    const first = bounce(0.4, 0.8);
    expect(bounce(0.8, 0.8)).toBe(0);
    expect(bounce(0.8 + 0.34 * 0.4, 0.8)).toBeCloseTo(first * 0.34 ** 2);
    expect(bounce(2, 0.8)).toBe(0);
  });
  it.each([
    "inside",
    "outside",
  ] as const)("holds the job until main waits with done %s", (placement) => {
    const at = (t: number) => trioMotion(placement, t);
    const release = (placement === "inside" ? 3 : 2) * trioBeat;
    expect(at(0).job.visible).toBe(false);
    expect(at(impact).job.visible).toBe(true);
    expect(at(release).job.x).toBe(queue.x);
    expect(at(release).gate).toBeCloseTo(1);
    expect(at(release + impact).main.x).toBe(at(release).main.x);
    for (const [index, pad] of trioPads(placement).entries()) {
      const time = index * trioBeat + impact;
      expect(trioStep(time - 0.001)).toBe(index);
      expect(trioStep(time + 0.001)).toBe(index + 1);
      const state = at(time);
      expect((pad.z > 0 ? state.job : state.main).x).toBeCloseTo(pad.x);
    }
  });

  it.each([
    "separate",
    "shared",
  ] as const)("routes both marbles to match the %s lookup results", (lookup) => {
    for (const price of ["missing", "listed"] as const) {
      for (const input of ["plan", "event"] as const) {
        const scenario = { lookup, price, input };
        const outcome = billingOutcome(scenario);
        const target = outlets[0].z;
        expect(priceGates(scenario)).toHaveLength(lookup === "shared" ? 1 : 3);
        expect(
          billingMotion(scenario, true, billingDuration).z === target,
        ).toBe(outcome.testPasses);
        expect(
          billingMotion(scenario, false, billingDuration).z === target,
        ).toBe(outcome.customerSeesSetup);
        if (price === "missing") {
          expect(billingMotion(scenario, false, 1.2).z).toBeLessThan(
            billingMotion(scenario, false, 1.1).z,
          );
        }
      }
    }
  });
});
