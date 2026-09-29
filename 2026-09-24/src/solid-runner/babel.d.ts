declare module "babel-preset-solid" {
  import type { PluginItem } from "@babel/core";

  function solidPreset(api: unknown, options?: Record<string, unknown>): {
    plugins: Array<PluginItem>;
  };

  export default solidPreset;
}

declare module "@babel/standalone" {
  export interface BabelFileResult {
    code?: string | null;
  }

  export interface TransformOptions {
    [key: string]: unknown;
    filename?: string;
    presets?: Array<unknown>;
    plugins?: Array<unknown>;
    babelrc?: boolean;
    configFile?: boolean;
    sourceType?: string;
    ast?: boolean;
  }

  export function transform(
    code: string,
    options?: TransformOptions,
  ): BabelFileResult | null;
  export function registerPreset(name: string, preset: unknown): void;
  export function availablePresets(name?: string): unknown;

  const Babel: {
    availablePresets: typeof availablePresets;
    registerPreset: typeof registerPreset;
    transform: typeof transform;
  };

  export default Babel;
}
