import { useMemo, useState } from "react";
import { useMarblePlayer } from "@/hooks/useMarblePlayer";
import {
  type BillingScenario,
  initialBillingScenario,
} from "@/lib/billing-lookup";
import { BillingDiagram } from "./billing-diagram";
import styles from "./visualization.module.css";

const settings = [
  { key: "lookup", label: "Lookups", options: ["separate", "shared"] },
  { key: "price", label: "New ID", options: ["missing", "listed"] },
  { key: "input", label: "Test input", options: ["plan", "event"] },
] as const;

export default function BillingPlayer() {
  const [scenario, setScenario] = useState<BillingScenario>(
    initialBillingScenario,
  );

  const board = useMemo(
    () => ({ kind: "billing" as const, scenario }),
    [scenario],
  );
  const player = useMarblePlayer(board);
  return (
    <>
      {player.unavailable && (
        <div role="status">
          3D unavailable. The diagram still responds to the controls.
        </div>
      )}
      <BillingDiagram
        live={player.live}
        scenario={scenario}
        controls={settings.map(({ key, label, options }) => (
          <div key={key} className={styles.row}>
            <span>{label}</span>
            <fieldset className={styles.buttons}>
              <legend className="sr-only">{label}</legend>
              {options.map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={scenario[key] === option}
                  onClick={() => setScenario({ ...scenario, [key]: option })}
                >
                  {option[0]?.toUpperCase()}
                  {option.slice(1)}
                </button>
              ))}
            </fieldset>
          </div>
        ))}
        reset={
          <div className={styles.buttons}>
            {!player.unavailable && (
              <button type="button" onClick={player.toggle}>
                {player.playing ? "Pause" : "Replay"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setScenario({ ...initialBillingScenario })}
            >
              Reset
            </button>
          </div>
        }
      />
    </>
  );
}
