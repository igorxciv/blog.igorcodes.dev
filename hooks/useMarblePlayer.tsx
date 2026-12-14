import { useEffect, useRef, useState } from "react";
import {
  createBoard,
  createRenderer,
} from "@/components/mdx/visualizations/marble-board";
import {
  type Board,
  billingDuration,
  frameSeconds,
  impact,
  trioBeat,
  trioStep,
} from "@/lib/marble-motion";

// Keep the animation clock separate from React. Only instruction changes
// update the readout, and no frames are requested while the board is still.
export function useMarblePlayer(board: Board) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<{
    seek: (seconds: number) => void;
    pause: () => void;
    resume: () => void;
  } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const renderer = useRef<ReturnType<typeof createRenderer> | null>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) {
      return;
    }
    try {
      renderer.current = createRenderer(element);
    } catch {
      setUnavailable(true);
      return;
    }
    const gl = renderer.current;
    const lost = () => {
      delete element.dataset.ready;
      setUnavailable(true);
      controls.current?.pause();
    };
    element.addEventListener("webglcontextlost", lost);
    return () => {
      element.removeEventListener("webglcontextlost", lost);
      gl.dispose();
      renderer.current = null;
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element) {
      return;
    }
    const gl = renderer.current;
    const surface = gl ? createBoard(board) : null;
    const duration = board.kind === "trio" ? trioBeat * 4 : billingDuration;
    const still = matchMedia(
      "(prefers-reduced-motion: reduce), (forced-colors: active)",
    );
    let seconds = 0;
    let frame = 0;
    let last = 0;
    setPlaying(false);
    let turn = 0;
    let previous = -1;
    let visible = false;
    function draw() {
      if (gl && surface && !gl.getContext().isContextLost()) {
        surface.draw(gl, seconds, turn);
        if (element && !element.dataset.ready) {
          element.dataset.ready = "true";
        }
      }
      const next = board.kind === "trio" ? trioStep(seconds) : 0;
      if (next !== previous) {
        previous = next;
        setStep(next);
      }
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      setPlaying(false);
    }
    function tick(now: number) {
      seconds = Math.min(duration, seconds + frameSeconds(now, last));
      last = now;
      draw();
      if (seconds >= duration) {
        pause();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    function resume() {
      if (frame || document.hidden) {
        return;
      }
      if (
        seconds >= duration ||
        (board.kind === "trio" && trioStep(seconds) === 4)
      ) {
        seconds = 0;
      }
      if (still.matches) {
        seconds = duration;
        draw();
        return;
      }
      if (!visible) {
        return;
      }
      last = performance.now();
      setPlaying(true);
      frame = requestAnimationFrame(tick);
    }
    function seek(time: number) {
      pause();
      seconds = time;
      draw();
    }
    controls.current = { seek, pause, resume };
    let first = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (!visible) {
        pause();
      } else if (first) {
        first = false;
        if (!still.matches) {
          resume();
        }
      }
    });
    const size = new ResizeObserver(() => {
      if (gl) {
        const width = Math.min(
          1200,
          Math.round(element.clientWidth * devicePixelRatio),
        );
        gl.setSize(width, Math.round((width * 9) / 14), false);
      }
      draw();
    });
    const move = (event: PointerEvent) => {
      if (still.matches || event.pointerType === "touch") {
        return;
      }
      turn = (event.offsetX / element.clientWidth - 0.5) * 1.3;
      draw();
    };
    const center = () => {
      turn = 0;
      draw();
    };
    const hide = () => {
      if (document.hidden) {
        pause();
      }
    };
    const reduce = () => {
      if (still.matches) {
        pause();
        center();
      }
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", center);
    document.addEventListener("visibilitychange", hide);
    still.addEventListener("change", reduce);
    size.observe(element);
    observer.observe(element.parentElement ?? element);
    if (still.matches && board.kind === "billing") {
      seconds = duration;
    }
    draw();
    return () => {
      cancelAnimationFrame(frame);
      controls.current = null;
      size.disconnect();
      observer.disconnect();
      surface?.dispose();
      document.removeEventListener("visibilitychange", hide);
      still.removeEventListener("change", reduce);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", center);
    };
  }, [board]);

  return {
    live: <canvas ref={canvas} />,
    unavailable,
    playing,
    step,
    toggle: () =>
      playing ? controls.current?.pause() : controls.current?.resume(),
    next: () => controls.current?.seek((step % 4) * trioBeat + impact + 0.4),
    reset: () => controls.current?.seek(0),
  };
}
