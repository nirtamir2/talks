import type { SandpackDemo } from "slidev-addon-sandpack";
import type { MountedSolidRunner } from "./mount";
import { mountSolidRunner } from "./mount";
import "./runner.css";

export interface MountedSandpackRenderer {
  render: (demo: SandpackDemo) => void;
  unmount: () => void;
}

export function mountSandpackRenderer(element: HTMLElement): MountedSandpackRenderer {
  const state: { runner?: MountedSolidRunner; unmounted: boolean } = {
    unmounted: false,
  };

  return {
    render(demo: SandpackDemo) {
      if (state.unmounted) throw new TypeError("Cannot render an unmounted Solid demo.");
      state.runner ??= mountSolidRunner(element);
      state.runner.render(demo);
    },
    unmount() {
      if (state.unmounted) return;
      state.unmounted = true;
      state.runner?.unmount();
      delete state.runner;
    },
  };
}
