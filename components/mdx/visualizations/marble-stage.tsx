import { type ReactNode } from "react";
import { type Board, outlets, priceGates, trioPads } from "@/lib/marble-motion";
import { sequences } from "@/lib/trio-trace";
import { MarblePreview } from "./marble-preview";
import styles from "./marbles.module.css";

function left(x: number) {
  return `${50 + (x * 100) / 14}%`;
}

export function MarbleStage({
  board,
  live,
}: {
  board: Board;
  live?: ReactNode;
}) {
  const trio = board.kind === "trio";
  return (
    <div className={styles.layer}>
      <div style={{ width: "100%" }}>
        <div className={styles.frame}>
          {live ?? <MarblePreview kind={board.kind} />}
          {trio ? (
            <>
              {trioPads(board.placement).map(({ x, z }, index) => (
                <span
                  key={x}
                  style={{ left: left(x), top: z < 0 ? "42%" : "78%" }}
                >
                  <small>{index + 1} · </small>
                  {sequences[board.placement][index]?.shortLabel}
                </span>
              ))}
              <span style={{ left: "17%", top: "78%" }}>Queued</span>
              <span
                style={{
                  left: "40%",
                  top: "83%",
                  color: "#6de9ff",
                  background: "#24364a",
                  paddingInline: "0.4em",
                }}
              >
                nursery
              </span>
            </>
          ) : (
            <>
              <span style={{ left: "20%", top: "15%" }}>Price ID</span>
              {priceGates(board.scenario).map(({ x, open }) => (
                <span
                  key={x}
                  style={{
                    left: left(x),
                    top: "51%",
                    background: "#101721",
                    borderRadius: "0.3em",
                    padding: "0.15em 0.3em",
                  }}
                >
                  {board.scenario.lookup === "shared" ? "Shared · " : ""}
                  {open ? "ID found" : "Missing ID"}
                </span>
              ))}
              {outlets.map(({ x }, i) => (
                <span key={x} style={{ left: left(x), top: "87%" }}>
                  {["Onboarding", "Account", "Downgrade"][i]}
                </span>
              ))}
            </>
          )}
        </div>
        <div className={styles.legend}>
          <span>{trio ? "main" : "Test"}</span>
          <span>{trio ? "job" : "Customer"}</span>
        </div>
      </div>
    </div>
  );
}
