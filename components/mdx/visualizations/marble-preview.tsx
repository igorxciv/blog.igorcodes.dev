"use client";

import { useEffect, useRef, useState } from "react";
import { type Board } from "@/lib/marble-motion";
import styles from "./marbles.module.css";

export function MarblePreview({ kind }: { kind: Board["kind"] }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) {
      return;
    }
    const still = matchMedia(
      "(prefers-reduced-motion: reduce), (forced-colors: active)",
    );
    let visible = false;
    function sync() {
      if (!video) {
        return;
      }
      if (!visible || document.hidden || still.matches) {
        video.pause();
        return;
      }
      if (!video.src) {
        video.src = `/images/posts/visualizations/${kind}.mp4`;
      }
      if (!video.ended) {
        video.play().catch(() => {
          /* The HTML diagram remains available. */
        });
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = (entry?.intersectionRatio ?? 0) >= 0.55;
        sync();
      },
      { threshold: 0.55 },
    );
    observer.observe(video);
    still.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      video.pause();
      observer.disconnect();
      still.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [kind]);
  return (
    <video
      ref={ref}
      className={styles.preview}
      muted
      playsInline
      preload="none"
      data-ready={ready}
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
    />
  );
}
