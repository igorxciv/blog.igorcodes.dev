import { type ReactNode } from "react";
import { type Placement, trioTrace } from "@/lib/trio-trace";
import { MarbleStage } from "./marble-stage";
import styles from "./visualization.module.css";

export function TrioDiagram({
  placement = "inside",
  step,
  selector,
  live,
  controls,
}: {
  placement?: Placement;
  step?: number;
  selector?: ReactNode;
  live?: ReactNode;
  controls?: ReactNode;
}) {
  const { steps, current, nurseryEnd, output } = trioTrace(placement, step);
  return (
    <>
      <div className={styles.row}>
        <span className="meta-face">print("done")</span>
        {selector ?? <span>Inside the block</span>}
      </div>
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.plane}>
          <div
            className={styles.boundary}
            style={{ height: `${(nurseryEnd / steps.length) * 100}%` }}
          >
            <span>nursery</span>
          </div>
          {["main", "job"].map((task) => (
            <div
              className={styles.track}
              key={task}
              data-task={task}
              style={{
                height: `${((task === "job" ? nurseryEnd - 0.5 : steps.length) / steps.length) * 100}%`,
              }}
            >
              <span>{task}</span>
            </div>
          ))}
          {steps.map((event, index) => (
            <div
              key={event.label}
              className={styles.block}
              data-active={event === current}
              style={{
                gridRow: index + 1,
                gridColumn: event.task === "main" ? 1 : 2,
              }}
            >
              <span className={styles.index}>{index + 1}</span>
              <span className={styles.full}>{event.label}</span>
              <span className={styles.short}>{event.shortLabel}</span>
            </div>
          ))}
        </div>
        <MarbleStage board={{ kind: "trio", placement }} live={live} />
      </div>
      <div className={styles.readout} aria-live="polite" aria-atomic="true">
        <div className={styles.row}>
          <span>{step === undefined ? "Inside" : "Output"}</span>
          <samp>{output.join(" → ") || "—"}</samp>
        </div>
        {step === undefined && (
          <div className={styles.row}>
            <span>Outside</span>
            <samp>{trioTrace("outside").output.join(" → ")}</samp>
          </div>
        )}
        <div className={styles.details}>
          {step === undefined ? (
            "The nursery waits for the queued job before closing."
          ) : (
            <>
              {step}/{steps.length} ·{" "}
              {current?.explanation ?? "Which line will print first?"}
            </>
          )}
        </div>
      </div>
      {controls}
    </>
  );
}
