import { useMemo, useState } from "react";
import { useMarblePlayer } from "@/hooks/useMarblePlayer";
import { type Placement } from "@/lib/trio-trace";
import { TrioDiagram } from "./trio-diagram";
import styles from "./visualization.module.css";

export default function TrioPlayer() {
  const [placement, setPlacement] = useState<Placement>("inside");
  const board = useMemo(
    () => ({ kind: "trio" as const, placement }),
    [placement],
  );
  const player = useMarblePlayer(board);
  return (
    <>
      {player.unavailable && (
        <div role="status">3D unavailable. Follow the steps below.</div>
      )}
      <TrioDiagram
        live={player.live}
        placement={placement}
        step={player.step}
        selector={
          <fieldset className={styles.buttons}>
            <legend className="sr-only">
              Position of print("done") relative to the nursery block
            </legend>
            {(["inside", "outside"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={placement === option}
                onClick={() => setPlacement(option)}
              >
                {option === "inside" ? "Inside" : "Outside"}
              </button>
            ))}
          </fieldset>
        }
        controls={
          <div className={styles.buttons}>
            <button type="button" onClick={player.toggle}>
              {player.playing ? "Pause" : player.step === 4 ? "Replay" : "Run"}
            </button>
            <button type="button" onClick={player.next}>
              Step
            </button>
            <button type="button" onClick={player.reset}>
              Reset
            </button>
          </div>
        }
      />
    </>
  );
}
