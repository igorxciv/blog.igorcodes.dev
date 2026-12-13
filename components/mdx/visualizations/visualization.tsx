import { type ReactNode } from "react";
import { BillingDiagram } from "./billing-diagram";
import { SceneLoader } from "./scene-loader";
import { TrioDiagram } from "./trio-diagram";
import styles from "./visualization.module.css";

const previews = {
  "async-execution": TrioDiagram,
  "billing-lookup": BillingDiagram,
};

export type Scene = keyof typeof previews;

export function Visualization({
  scene,
  title,
  children,
}: {
  scene: Scene;
  title: string;
  children: ReactNode;
}) {
  if (!Object.hasOwn(previews, scene) || !title?.trim() || !children) {
    throw new Error(
      `Visualization needs a registered scene, title and caption (received "${scene}").`,
    );
  }
  const Preview = previews[scene];
  return (
    <figure className={`prose-figure ${styles.figure}`} aria-label={title}>
      <SceneLoader scene={scene} title={title}>
        <Preview />
      </SceneLoader>
      <figcaption>{children}</figcaption>
    </figure>
  );
}
