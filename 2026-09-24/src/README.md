# Introduction to SolidJS 2 — source

Edit [slides.md](./slides.md). The [talk guide](../README.md) has timing, demo choreography, and references.

```sh
pnpm dev
pnpm build
pnpm exec tsc -p sandpack/tsconfig.json
```

`slidev-addon-sandpack` supplies Markdown code blocks, presets, and steps. The deck-local runner compiles TSX with Babel and renders sandboxed previews. It chooses the React transform for the `react19` preset and the Solid transform for the Solid presets. Runtime modules load from esm.sh.

- `sandpack/pokemon.ts`: local Pokémon data for step 1.
- `sandpack/api.ts`: the PokéAPI request and response mapping for the async steps, which also accept a numeric ID on form submission.
- `sandpack/demo-fetch.ts`: request caching and a 900 ms minimum demo delay; hidden in the live editor. Change `DELAY_MS` here (`0` disables the artificial delay). Shared response types live in the hidden `sandpack/pokemon-types.ts`.
- `sandpack/locations/`: Ryan Carniato’s state/city example, adapted for the live runner.
- `sandpack/todos/`: fake todo server, typed shared view, and the standalone optimistic model. The live local/optimistic models are authored in `slides.md`; App and TodoView are shared across steps.
- `sandpack/react-index.tsx`: React bootstrap, used by the React preset. It is excluded from the Solid-specific TypeScript configuration.
- `solid-runner/`: compilation, module mapping, code highlighting, preview console, and restart controls.

Solid JSX types come from `@solidjs/web`. The compiler and runtime use `2.0.0-rc.2`. The React counter uses `19.2.1` without StrictMode to make its render log predictable.
