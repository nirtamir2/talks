import type { SandpackDemo, SandpackDemoStep } from "slidev-addon-sandpack";
import type { BuildResult } from "./bundle";
import { buildDemoModules } from "./bundle";
import { compileModule, isCompilable } from "./compile";
import { highlightCode } from "./highlight";
import { createPreviewDocument } from "./preview";
import "./runner.css";

export interface MountedSolidRunner {
  render: (demo: SandpackDemo) => void;
  unmount: () => void;
}

interface RunnerState {
  activeFile?: string;
  build?: BuildResult;
  demo?: SandpackDemo;
  isEditing: boolean;
  stepIndex: number;
  unmounted: boolean;
}

interface IconSpec {
  action: string;
  label: string;
  path: string;
}

const PREVIOUS_ICON: IconSpec = {
  action: "previous-step",
  label: "Previous step",
  path: "m15 18-6-6 6-6",
};
const NEXT_ICON: IconSpec = {
  action: "next-step",
  label: "Next step",
  path: "m9 18 6-6-6-6",
};
const MODE_ICON: IconSpec = {
  action: "toggle-edit",
  label: "Enable editing",
  path: "M12 20h9|M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z",
};

const RESTART_ICON: IconSpec = {
  action: "restart-preview",
  label: "Restart demo",
  path: "M3 11a9 9 0 1 1 2.6 6.4|M3 4v7h7",
};

const SVG_NS = "http://www.w3.org/2000/svg";

function createIcon(path: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "slidev-sandpack__control-icon");
  svg.setAttribute("fill", "none");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("viewBox", "0 0 24 24");
  for (const d of path.split("|")) {
    const el = document.createElementNS(SVG_NS, "path");
    el.setAttribute("d", d);
    svg.append(el);
  }
  return svg;
}

function setData(el: Element, key: string, value: string): void {
  el.setAttribute(`data-${key}`, value);
}

function iconButton(options: IconSpec): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `slidev-sandpack__control-button slidev-sandpack__control-button--${options.action}`;
  setData(button, "slidev-sandpack-part", "control-button");
  setData(button, "slidev-sandpack-action", options.action);
  button.setAttribute("aria-label", options.label);
  button.title = options.label;
  button.append(createIcon(options.path));
  return button;
}

function visibleFilePaths(step: SandpackDemoStep): Array<string> {
  return Object.entries(step.files)
    .filter(([, file]) => !file.hidden)
    .map(([path]) => path);
}

function stopKeyboardPropagation(event: KeyboardEvent): void {
  event.stopPropagation();
}

function rawSources(step: SandpackDemoStep): Record<string, string> {
  const sources: Record<string, string> = {};
  for (const [path, file] of Object.entries(step.files)) {
    if (path.endsWith(".css") || isCompilable(path)) sources[path] = file.code;
  }
  return sources;
}

export function mountSolidRunner(element: HTMLElement): MountedSolidRunner {
  const state: RunnerState = {
    isEditing: false,
    stepIndex: 0,
    unmounted: false,
  };

  const render = (demo: SandpackDemo): void => {
    if (state.unmounted) {
      throw new TypeError("Cannot render an unmounted Solid demo.");
    }

    state.build?.dispose();
    state.build = undefined;
    state.demo = demo;
    state.stepIndex = 0;
    state.isEditing = demo.layout.defaultMode === "edit";
    state.activeFile = undefined;

    element.replaceChildren();
    element.classList.add("slidev-sandpack-bridge__solid");

    const section = document.createElement("section");
    section.className = "slidev-sandpack";
    section.setAttribute("aria-label", "Live code demo");
    section.style.height = demo.layout.height;
    section.style.minHeight = demo.layout.minHeight;
    section.style.setProperty(
      "--slidev-sandpack-editor-size",
      String(demo.layout.editorSize),
    );
    section.style.setProperty(
      "--slidev-sandpack-preview-size",
      String(demo.layout.previewSize),
    );
    section.addEventListener("keydown", stopKeyboardPropagation);
    section.addEventListener("keyup", stopKeyboardPropagation);

    const controls = document.createElement("div");
    controls.className = "slidev-sandpack__controls";
    setData(controls, "slidev-sandpack-part", "controls");
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Live code controls");

    const previous = iconButton(PREVIOUS_ICON);
    const status = document.createElement("span");
    status.className = "slidev-sandpack__step-status";
    setData(status, "slidev-sandpack-part", "step-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    const next = iconButton(NEXT_ICON);
    const mode = iconButton(MODE_ICON);
    const restart = iconButton(RESTART_ICON);

    const workspace = document.createElement("div");
    workspace.className = "slidev-sandpack__workspace solid-runner__workspace";

    const editor = document.createElement("div");
    editor.className = "solid-runner__editor";

    const tabs = document.createElement("div");
    tabs.className = "solid-runner__tabs";
    setData(tabs, "slidev-sandpack-part", "file-tabs");

    const codeHost = document.createElement("div");
    codeHost.className = "solid-runner__code";

    const preview = document.createElement("div");
    preview.className = "solid-runner__preview";

    const errorHost = document.createElement("div");
    errorHost.className = "slidev-sandpack__error solid-runner__error";
    errorHost.hidden = true;
    errorHost.setAttribute("role", "alert");

    const iframe = document.createElement("iframe");
    iframe.title = "Live preview";
    iframe.className = "solid-runner__iframe";
    iframe.setAttribute(
      "sandbox",
      "allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock",
    );

    const showError = (message: string): void => {
      errorHost.hidden = false;
      errorHost.textContent = message;
    };

    const clearError = (): void => {
      errorHost.hidden = true;
      errorHost.textContent = "";
    };

    const runStep = (
      currentStep: SandpackDemoStep,
      currentDemo: SandpackDemo,
    ): void => {
      clearError();

      try {
        state.build?.dispose();
        state.build = buildDemoModules(
          {
            dependencies: currentDemo.dependencies,
            entry: currentDemo.entry ?? "/index.tsx",
            files: rawSources(currentStep),
          },
          (path, source) =>
            compileModule(
              path,
              source,
              currentDemo.template.startsWith("react") ? "react" : "solid",
            ),
        );

        const built = state.build;
        iframe.srcdoc = createPreviewDocument({
          css: [],
          entryUrl: built.entryUrl,
          importMap: built.importMap,
        });
      } catch (error) {
        showError(error instanceof Error ? error.message : String(error));
      }
    };

    const renderCode = (step: SandpackDemoStep): void => {
      codeHost.replaceChildren();
      const path = state.activeFile;
      const file = path ? step.files[path] : undefined;
      if (!path || !file) {
        codeHost.textContent = "No visible files in this step.";
        return;
      }

      if (state.isEditing) {
        const editor = document.createElement("div");
        editor.className = "solid-runner__input";
        const backdrop = document.createElement("pre");
        backdrop.className = "solid-runner__pre solid-runner__highlight";
        backdrop.setAttribute("aria-hidden", "true");
        const code = document.createElement("code");
        backdrop.append(code);

        const textarea = document.createElement("textarea");
        textarea.className = "solid-runner__textarea";
        textarea.spellcheck = false;
        textarea.wrap = "off";
        textarea.value = file.code;
        textarea.setAttribute("aria-label", `Edit ${path}`);
        const syncScroll = (): void => {
          backdrop.scrollTop = textarea.scrollTop;
          backdrop.scrollLeft = textarea.scrollLeft;
        };
        let highlightVersion = 0;
        const updateHighlight = async (): Promise<void> => {
          const version = ++highlightVersion;
          // Preserve the final empty line so both layers have the same height.
          const source = `${textarea.value} `;
          code.textContent = source;
          syncScroll();
          try {
            const html = await highlightCode(source);
            if (!editor.isConnected || version !== highlightVersion) return;
            const template = document.createElement("template");
            // Shiki escapes the source before producing this markup.
            // eslint-disable-next-line github/no-inner-html
            template.innerHTML = html;
            const highlighted = template.content.querySelector("code");
            if (!highlighted) return;
            code.replaceChildren(...highlighted.childNodes);
            syncScroll();
          } catch {
            // The backdrop still contains readable plain text on failure.
          }
        };
        // Both layers must follow the exact scroll offset, not visibility changes.
        // eslint-disable-next-line github/prefer-observers
        textarea.addEventListener("scroll", syncScroll);
        textarea.addEventListener("input", () => {
          file.code = textarea.value;
          void updateHighlight();
          const { demo, stepIndex } = state;
          if (!demo) return;
          const current = demo.steps[stepIndex];
          if (current) runStep(current, demo);
        });
        editor.append(backdrop, textarea);
        codeHost.append(editor);
        void updateHighlight();
        return;
      }

      const pre = document.createElement("pre");
      pre.className = "solid-runner__pre";
      const code = document.createElement("code");
      code.textContent = file.code;
      pre.append(code);
      codeHost.append(pre);
      void highlightCode(file.code)
        .then((html) => {
          // A step or mode change may have replaced this view while highlighting.
          if (!pre.isConnected) return;
          const template = document.createElement("template");
          template.innerHTML = html;
          const highlighted = template.content.querySelector("pre");
          if (!highlighted) return;
          highlighted.classList.add("solid-runner__pre");
          pre.replaceWith(highlighted);
        })
        .catch(() => {
          // Keep the readable plain-text code if highlighting is unavailable.
        });
    };

    const renderTabs = (currentStep: SandpackDemoStep): void => {
      tabs.replaceChildren();
      const paths = visibleFilePaths(currentStep);
      const { activeFile } = state;
      if (!activeFile || !Object.hasOwn(currentStep.files, activeFile)) {
        state.activeFile = Object.hasOwn(
          currentStep.files,
          currentStep.activeFile,
        )
          ? currentStep.activeFile
          : paths[0];
      }

      const { activeFile: selected } = state;
      for (const path of paths) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "solid-runner__tab";
        button.textContent = path.replace(/^\//u, "");
        setData(button, "file", path);
        const isSelected = path === selected;
        setData(button, "active", String(isSelected));
        button.setAttribute("aria-pressed", String(isSelected));
        button.addEventListener("click", () => {
          state.activeFile = path;
          renderTabs(currentStep);
          renderCode(currentStep);
        });
        tabs.append(button);
      }
    };

    const syncDemo = (): void => {
      const { demo, isEditing, stepIndex } = state;
      if (!demo) return;

      const step = demo.steps[stepIndex];
      if (!step) {
        showError("Sandpack demos require at least one step.");
        return;
      }

      const last = demo.steps.length - 1;
      const isFirst = stepIndex === 0;
      const isLast = stepIndex === last;
      previous.disabled = isFirst;
      next.disabled = isLast;
      setData(
        previous,
        "slidev-sandpack-state",
        isFirst ? "disabled" : "enabled",
      );
      setData(next, "slidev-sandpack-state", isLast ? "disabled" : "enabled");
      status.textContent = `Step ${stepIndex + 1} of ${demo.steps.length}`;
      setData(status, "slidev-sandpack-step", String(stepIndex + 1));
      setData(status, "slidev-sandpack-step-count", String(demo.steps.length));

      const modeLabel = isEditing ? "Use read-only mode" : "Enable editing";
      mode.title = modeLabel;
      mode.setAttribute("aria-label", modeLabel);
      mode.setAttribute("aria-pressed", String(isEditing));
      setData(
        mode,
        "slidev-sandpack-state",
        isEditing ? "editing" : "read-only",
      );
      setData(
        controls,
        "slidev-sandpack-state",
        isEditing ? "editing" : "read-only",
      );

      editor.style.flexBasis = `${demo.layout.editorSize}%`;
      preview.style.flexBasis = `${demo.layout.previewSize}%`;

      renderTabs(step);
      renderCode(step);
      runStep(step, demo);
    };

    const setStep = (index: number): void => {
      const { demo } = state;
      if (!demo) return;
      const last = demo.steps.length - 1;
      state.stepIndex = Math.min(Math.max(index, 0), last);
      state.activeFile = undefined;
      syncDemo();
    };

    previous.addEventListener("click", () => setStep(state.stepIndex - 1));
    next.addEventListener("click", () => setStep(state.stepIndex + 1));
    mode.addEventListener("click", () => {
      state.isEditing = !state.isEditing;
      syncDemo();
    });

    restart.addEventListener("click", () => {
      const { demo, stepIndex } = state;
      const step = demo?.steps[stepIndex];
      if (demo && step) runStep(step, demo);
    });

    controls.append(previous, status, next, mode, restart);
    editor.append(tabs, codeHost);
    preview.append(iframe, errorHost);
    workspace.append(editor, preview);
    section.append(controls, workspace);
    element.append(section);

    syncDemo();
  };

  const unmount = (): void => {
    if (state.unmounted) return;
    state.unmounted = true;
    state.build?.dispose();
    state.build = undefined;
    element.replaceChildren();
    element.classList.remove("slidev-sandpack-bridge__solid");
  };

  return { render, unmount };
}
