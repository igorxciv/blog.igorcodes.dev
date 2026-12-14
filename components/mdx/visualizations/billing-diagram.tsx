import { type ReactNode } from "react";
import {
  type BillingScenario,
  billingOutcome,
  initialBillingScenario,
} from "@/lib/billing-lookup";
import styles from "./billing.module.css";
import { MarbleStage } from "./marble-stage";
import shared from "./visualization.module.css";

const features = [
  ["onboarding", "Onboarding"],
  ["account", "Account"],
  ["downgrade", "Downgrade"],
] as const;

function Connections({
  branch,
  covered,
}: {
  branch: boolean;
  covered: boolean;
}) {
  return (
    <svg
      className={styles.wires}
      viewBox="0 0 300 40"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={
          branch
            ? "M150 0V40 M50 40V26Q50 20 56 20H244Q250 20 250 26V40"
            : "M50 0V40 M150 0V40 M250 0V40"
        }
      />
      {covered && (
        <path
          className={styles.covered}
          d={branch ? "M150 0V20H56Q50 20 50 26V40" : "M50 0V40"}
        />
      )}
    </svg>
  );
}

export function BillingDiagram({
  scenario = initialBillingScenario,
  live,
  controls,
  reset,
}: {
  scenario?: BillingScenario;
  live?: ReactNode;
  controls?: ReactNode;
  reset?: ReactNode;
}) {
  const { recognized, checksPrice, testPasses, customerSeesSetup } =
    billingOutcome(scenario);
  const centralized = scenario.lookup === "shared";
  const explanation = checksPrice
    ? "The test follows the provider event through the lookup."
    : "The test supplies the enterprise plan and skips the lookup.";
  const scope = customerSeesSetup
    ? "All three features recognize the ID."
    : centralized
      ? "The shared lookup misses the ID for all three features."
      : "Only onboarding misses the ID.";

  return (
    <>
      <div className={styles.settings}>
        {controls ?? (
          <>
            <div className={shared.row}>
              Lookups <span>One per feature</span>
            </div>
            <div className={shared.row}>
              New ID <span>Missing in onboarding</span>
            </div>
            <div className={shared.row}>
              Test input <span>Enterprise plan</span>
            </div>
          </>
        )}
      </div>
      <div className={styles.diagram} aria-hidden="true">
        <div className={styles.tree}>
          <div className={styles.source} data-covered={checksPrice}>
            Provider event
            <span>{checksPrice ? "Test start" : "New price ID"}</span>
          </div>
          {centralized ? (
            <div className={styles.stem} data-covered={checksPrice} />
          ) : (
            <Connections branch covered={checksPrice} />
          )}
          <div className={styles.tier}>
            {(centralized ? features.slice(0, 1) : features).map(([key]) => (
              <div
                className={styles.lookup}
                key={key}
                data-covered={checksPrice && key === "onboarding"}
                data-missing={!recognized[key]}
              >
                {centralized ? "Shared lookup" : "Lookup"}
                <span>{recognized[key] ? "ID found" : "ID missing"}</span>
              </div>
            ))}
          </div>
          <Connections branch={centralized} covered={checksPrice} />
          <div className={styles.tier}>
            {features.map(([key, label]) => (
              <div
                className={styles.feature}
                key={key}
                data-covered={key === "onboarding"}
              >
                {label}
                {key === "onboarding" && (
                  <span>{checksPrice ? "Test end" : "Test start"}</span>
                )}
              </div>
            ))}
          </div>
        </div>
        <MarbleStage board={{ kind: "billing", scenario }} live={live} />
      </div>
      <div className={shared.readout}>
        <div aria-live="polite" aria-atomic="true">
          <div className={shared.row}>
            <strong>Test {testPasses ? "passes" : "fails"}</strong>
            <span>
              <span className="sr-only">Customer view. </span>SSO setup{" "}
              {customerSeesSetup ? "visible" : "hidden"}
            </span>
          </div>
          <div className={styles.explanation}>
            {explanation} {scope}
          </div>
        </div>
        <div className={shared.row}>
          <span className={styles.key}>Path under test</span>
          {reset}
        </div>
      </div>
    </>
  );
}
