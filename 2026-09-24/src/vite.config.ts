import { fileURLToPath } from "node:url";
import type { AliasOptions, UserConfig } from "vite";
import { defineConfig } from "vite";
import vite from "../../vite.config";

const solidDemo = fileURLToPath(
  new URL("components/SandpackLiveDemo.vue", import.meta.url),
);

function toArray(value: AliasOptions | undefined): Array<unknown> {
  if (!value) return [];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value;
  return [value];
}

const baseAlias = toArray(vite.resolve?.alias);
const slidevConfig = vite.slidev;
const baseComponents = slidevConfig?.components;

const config: UserConfig = {
  ...vite,
  define: {
    // Babel's types package checks this Node environment flag in the browser.
    "process.env.BABEL_TYPES_8_BREAKING": "false",
  },
  optimizeDeps: {
    ...vite.optimizeDeps,
    include: [
      ...(vite.optimizeDeps?.include ?? []),
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@babel/standalone",
      "babel-preset-solid",
    ],
  },
  resolve: {
    ...vite.resolve,
    alias: [
      ...baseAlias,
      {
        find: /^(?:node:)?assert$/u,
        replacement: fileURLToPath(
          new URL("solid-runner/browser-assert.cjs", import.meta.url),
        ),
      },
      {
        // The addon imports its bridge relatively. Alias its component instead
        // so both dev and production use our pinned Solid 2 compiler/runtime.
        find: /^.*\/slidev-addon-sandpack\/components\/SandpackLiveDemo\.vue$/u,
        replacement: solidDemo,
      },
    ] as AliasOptions,
  },
  slidev: {
    ...slidevConfig,
    components: {
      ...baseComponents,
      allowOverrides: true,
    },
  },
};

export default defineConfig(config);
