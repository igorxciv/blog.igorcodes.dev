import { describe, expect, it } from "vitest";
import { trioTrace } from "./trio-trace";

describe("Trio example", () => {
  it("shows both complete results with no active step in the preview", () => {
    expect(trioTrace("inside").current).toBeUndefined();
    expect(trioTrace("inside").output).toEqual(["done", "working"]);
    expect(trioTrace("outside").output).toEqual(["working", "done"]);
  });

  it.each([
    "inside",
    "outside",
  ] as const)("schedules without printing %s", (placement) => {
    expect(trioTrace(placement, 0).current).toBeUndefined();
    expect(trioTrace(placement, 1).current?.task).toBe("main");
    expect(trioTrace(placement, 1).output).toEqual([]);
  });

  it("prints done before main waits inside the block", () => {
    expect(trioTrace("inside", 2).output).toEqual(["done"]);
    expect(trioTrace("inside", 3).current?.label).toBe("wait for job");
    expect(trioTrace("inside", 4)).toMatchObject({
      nurseryEnd: 4,
      current: { task: "job" },
      output: ["done", "working"],
    });
  });

  it("waits for job to finish before printing outside the block", () => {
    expect(trioTrace("outside", 2).output).toEqual([]);
    expect(trioTrace("outside", 3)).toMatchObject({
      nurseryEnd: 3,
      current: { task: "job" },
      output: ["working"],
    });
    expect(trioTrace("outside", 4).output).toEqual(["working", "done"]);
  });
});
