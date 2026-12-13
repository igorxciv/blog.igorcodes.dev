export type BillingScenario = {
  lookup: "separate" | "shared";
  price: "missing" | "listed";
  input: "plan" | "event";
};

export const initialBillingScenario: BillingScenario = {
  lookup: "separate",
  price: "missing",
  input: "plan",
};

// Only onboarding's list is faulty in the separate version. In the shared
// version all three features depend on the same price-to-plan decision.
export function billingOutcome({ lookup, price, input }: BillingScenario) {
  const onboarding = price === "listed";
  const otherFeatures = lookup === "separate" || onboarding;
  const checksPrice = input === "event";

  return {
    recognized: {
      onboarding,
      account: otherFeatures,
      downgrade: otherFeatures,
    },
    checksPrice,
    testPasses: checksPrice ? onboarding : true,
    customerSeesSetup: onboarding,
  };
}
