import { useEffect, useRef, useState } from "react";
import { type Placement, sequences } from "@/lib/trio-trace";
import { TrioDiagram } from "./trio-diagram";
import styles from "./visualization.module.css";

export default function TrioPlayer() {
  const [placement, setPlacement] = useState<Placement>("inside");
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const finished = step === sequences[placement].length;
  const playing = running && !finished;

  useEffect(() => {
    if (!playing || !root.current) {
      return;
    }
    const pauseWhenHidden = () => {
      if (document.hidden) {
        setRunning(false);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) {
        setRunning(false);
      }
    });
    observer.observe(root.current);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      observer.disconnect();
    };
  }, [playing]);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const timer = window.setTimeout(() => {
      setStep(step + 1);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  function advance(play: boolean) {
    setRunning(play);
    setStep(finished ? 1 : step + 1);
  }

  return (
    <div ref={root}>
      <TrioDiagram
        placement={placement}
        step={step}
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
                onClick={() => {
                  if (placement !== option) {
                    setRunning(false);
                    setStep(0);
                    setPlacement(option);
                  }
                }}
              >
                {option === "inside" ? "Inside" : "Outside"}
              </button>
            ))}
          </fieldset>
        }
        controls={
          <div className={styles.buttons}>
            <button
              type="button"
              onClick={() => (playing ? setRunning(false) : advance(true))}
            >
              {finished ? "Replay" : running ? "Pause" : "Run"}
            </button>
            <button type="button" onClick={() => advance(false)}>
              Step
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setRunning(false);
              }}
            >
              Reset
            </button>
          </div>
        }
      />
    </div>
  );
}
