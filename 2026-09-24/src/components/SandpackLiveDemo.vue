<script setup lang="ts">
// Deck-local override of slidev-addon-sandpack's React/Sandpack bridge.
import type { SandpackDemo } from "slidev-addon-sandpack";
import { onBeforeUnmount, onMounted, ref, toRaw, watch } from "vue";
import type { MountedSandpackRenderer } from "../solid-runner/bridge";
import { mountSandpackRenderer } from "../solid-runner/bridge";

const props = defineProps<{ demo: SandpackDemo }>();
const mountElement = ref<HTMLDivElement | null>(null);
const errorMessage = ref("");
const state: { renderer?: MountedSandpackRenderer } = {};

function renderDemo(): void {
  if (!state.renderer) return;
  try {
    state.renderer.render(toRaw(props.demo));
    errorMessage.value = "";
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error);
  }
}

onMounted(() => {
  if (!mountElement.value) {
    errorMessage.value = "This live demo could not be mounted.";
    return;
  }

  try {
    state.renderer = mountSandpackRenderer(mountElement.value);
    renderDemo();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error);
  }
});

watch(() => props.demo, renderDemo, { deep: true });

onBeforeUnmount(() => {
  state.renderer?.unmount();
  delete state.renderer;
});
</script>

<template>
  <div class="slidev-sandpack-bridge">
    <div ref="mountElement" class="slidev-sandpack-bridge__mount" />
    <p v-if="errorMessage" class="slidev-sandpack__error" role="alert">
      {{ errorMessage }}
    </p>
  </div>
</template>

<style>
.slidev-sandpack-bridge,
.slidev-sandpack-bridge__mount {
  width: 100%;
  height: 100%;
  min-height: inherit;
}

.slidev-sandpack {
  display: flex;
  width: 100%;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 0.5rem;
  background: var(--slidev-theme-background, canvas);
  color: var(--slidev-theme-foreground, canvastext);
}

:where([data-slidev-sandpack-part="controls"]) {
  display: flex;
  min-height: 2.5rem;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem;
  border-bottom: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  background: color-mix(in srgb, currentColor 5%, transparent);
  font-size: 0.75rem;
}

button:where([data-slidev-sandpack-part="control-button"]) {
  display: inline-grid;
  width: 1.875rem;
  height: 1.875rem;
  box-sizing: border-box;
  flex: 0 0 auto;
  place-items: center;
  padding: 0.375rem;
  border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  border-radius: 0.375rem;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  line-height: 1;
}

button:where(
  [data-slidev-sandpack-part="control-button"]:hover:not(:disabled)
) {
  background: color-mix(in srgb, currentColor 9%, transparent);
}

button:where([data-slidev-sandpack-part="control-button"]:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

button:where([data-slidev-sandpack-part="control-button"]:disabled) {
  cursor: not-allowed;
  opacity: 0.45;
}

svg:where([data-slidev-sandpack-part="control-icon"]) {
  display: block;
  width: 1rem;
  height: 1rem;
  flex: none;
  pointer-events: none;
}

:where([data-slidev-sandpack-part="step-status"]) {
  min-width: 5rem;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.slidev-sandpack__error {
  display: grid;
  min-height: 12rem;
  place-items: center;
  padding: 1rem;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  border-radius: 0.5rem;
  background: color-mix(in srgb, currentColor 5%, transparent);
  text-align: center;
}
</style>
