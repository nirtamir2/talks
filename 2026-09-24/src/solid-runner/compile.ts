import * as Babel from "@babel/standalone";
import solidPreset from "babel-preset-solid";

let registered = false;

function ensurePresets(): void {
  if (registered) return;
  Babel.registerPreset("solid", solidPreset);
  registered = true;
}

export function isCompilable(path: string): boolean {
  return (
    /\.[cm]?[jt]sx?$/u.test(path) || /\.(?:ts|tsx|js|jsx|mjs|cjs)$/u.test(path)
  );
}

export function compileModule(
  path: string,
  source: string,
  framework: "solid" | "react" = "solid",
): string {
  ensurePresets();

  const result = Babel.transform(source, {
    filename: path,
    babelrc: false,
    configFile: false,
    sourceType: "module",
    presets: [
      framework === "react"
        ? ["react", { runtime: "automatic" }]
        : ["solid", { generate: "dom", hydratable: false }],
      [
        "typescript",
        {
          allExtensions: true,
          isTSX: path.endsWith(".tsx") || path.endsWith(".jsx"),
        },
      ],
    ],
  });

  const code = result?.code;
  if (typeof code !== "string") {
    throw new TypeError(`Babel produced no output for ${path}.`);
  }

  return code;
}
