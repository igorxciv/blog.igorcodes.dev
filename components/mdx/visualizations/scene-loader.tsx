"use client";

import { Component, type ComponentType, type ReactNode } from "react";
import { type Scene } from "./visualization";
import styles from "./visualization.module.css";

const loaders = {
  "async-execution": () => import("./trio-player"),
  "billing-lookup": () => import("./billing-player"),
} satisfies Record<Scene, () => Promise<{ default: ComponentType }>>;

type State = {
  Player: ComponentType | null;
  loading: boolean;
  failed: boolean;
};

// Keep the server preview available if either the download or rendering fails.
export class SceneLoader extends Component<
  {
    scene: Scene;
    title: string;
    children: ReactNode;
  },
  State
> {
  state: State = { Player: null, loading: false, failed: false };

  static getDerivedStateFromError() {
    return { Player: null, loading: false, failed: true };
  }

  toggle = async () => {
    if (this.state.Player) {
      this.setState({ Player: null });
      return;
    }
    if (this.state.loading) {
      return;
    }
    this.setState({ loading: true, failed: false });
    try {
      const { default: Player } = await loaders[this.props.scene]();
      this.setState({ Player, loading: false });
    } catch {
      this.setState({ failed: true, loading: false });
    }
  };

  render() {
    const { Player, loading, failed } = this.state;
    return (
      <div className={styles.panel}>
        <div className={styles.heading}>
          <strong>{this.props.title}</strong>
          <button
            type="button"
            onClick={this.toggle}
            aria-expanded={!!Player}
            aria-disabled={loading}
          >
            {loading
              ? "Loading…"
              : failed
                ? "Retry"
                : Player
                  ? "Close"
                  : "Play in 3D"}
          </button>
        </div>
        {failed && (
          <div role="alert">
            Couldn’t open the interactive view. The diagram is still available.
          </div>
        )}
        {Player ? <Player /> : this.props.children}
      </div>
    );
  }
}
