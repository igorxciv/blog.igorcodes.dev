import { describe, expect, it } from "vitest";
import { billingOutcome, initialBillingScenario } from "./billing-lookup";

describe("billing example", () => {
  it("opens with a passing test and a customer who cannot set up SSO", () => {
    expect(billingOutcome(initialBillingScenario)).toMatchObject({
      checksPrice: false,
      testPasses: true,
      customerSeesSetup: false,
    });
  });

  it.each([
    "separate",
    "shared",
  ] as const)("compares both test inputs with %s lookups", (lookup) => {
    for (const price of ["missing", "listed"] as const) {
      const plan = billingOutcome({ lookup, price, input: "plan" });
      const event = billingOutcome({ lookup, price, input: "event" });

      expect(plan.testPasses).toBe(true);
      expect(plan.checksPrice).toBe(false);
      expect(event.checksPrice).toBe(true);
      expect(event.testPasses).toBe(price === "listed");
      expect(event.customerSeesSetup).toBe(price === "listed");
      expect(plan.customerSeesSetup).toBe(event.customerSeesSetup);
      expect(plan.recognized).toEqual(event.recognized);
      expect(event.recognized).toEqual({
        onboarding: price === "listed",
        account: lookup === "separate" || price === "listed",
        downgrade: lookup === "separate" || price === "listed",
      });
    }
  });
});
