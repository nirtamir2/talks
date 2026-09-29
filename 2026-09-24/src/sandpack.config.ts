import { defineSandpackConfig } from "slidev-addon-sandpack";

export default defineSandpackConfig({
  defaultPreset: "solid2",
  presets: {
    react19: {
      template: "react-ts",
      dependencies: { react: "19.2.1", "react-dom": "19.2.1" },
      entry: "/index.tsx",
      files: {
        "/index.tsx": { source: "./sandpack/react-index.tsx", hidden: true },
        "/styles.css": { source: "./sandpack/styles.css", hidden: true },
      },
      layout: {
        defaultMode: "read",
        editorSize: 64,
        previewSize: 36,
        height: "410px",
        minHeight: "410px",
      },
    },
    solidPokemon: {
      extends: "solid2",
      files: {
        "/pokemon.ts": { source: "./sandpack/pokemon.ts", hidden: false },
        "/api.ts": { source: "./sandpack/api.ts", hidden: false },
      },
    },
    solidLocations: {
      extends: "solid2",
      files: {
        "/location-api.ts": { source: "./sandpack/locations/api.ts", hidden: true },
      },
      layout: { editorSize: 64, previewSize: 36 },
    },
    solidTodos: {
      extends: "solid2",
      files: {
        "/App.tsx": { source: "./sandpack/todos/App.tsx", readOnly: true },
        "/TodoView.tsx": {
          source: "./sandpack/todos/TodoView.tsx",
          readOnly: true,
        },
        "/todo-api.ts": {
          source: "./sandpack/todos/todo-api.ts",
          readOnly: true,
        },
        "/todo-types.ts": {
          source: "./sandpack/todos/todo-types.ts",
          hidden: true,
        },
      },
      layout: { editorSize: 58, previewSize: 42 },
    },
    solid2: {
      template: "solid",
      dependencies: {
        "solid-js": "2.0.0-rc.2",
        "@solidjs/web": "2.0.0-rc.2",
        "babel-preset-solid": "2.0.0-rc.2",
      },
      entry: "/index.tsx",
      files: {
        "/index.tsx": {
          source: "./sandpack/index.tsx",
          hidden: true,
        },
        "/.babelrc": {
          source: "./sandpack/babelrc.json",
          hidden: true,
        },
        "/styles.css": {
          source: "./sandpack/styles.css",
          hidden: true,
        },
        "/api.ts": {
          source: "./sandpack/api.ts",
          hidden: true,
        },
        "/pokemon.ts": {
          source: "./sandpack/pokemon.ts",
          hidden: true,
        },
        "/pokemon-types.ts": {
          source: "./sandpack/pokemon-types.ts",
          hidden: true,
        },
        "/demo-fetch.ts": {
          source: "./sandpack/demo-fetch.ts",
          hidden: true,
        },
      },
      layout: {
        defaultMode: "read",
        editorSize: 64,
        height: "410px",
        minHeight: "410px",
        previewSize: 36,
      },
    },
  },
});
