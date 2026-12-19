# Introduction to SolidJS 2

A talk for React developers, built from small examples: a counter, a Pokémon picker using PokéAPI, dependent dropdowns, and an optimistic todo list.

**25 slides, about 28–30 minutes plus questions.** No optional slides after the closing. Live examples use Solid **2.0.0-rc.2** and React **19.2.1**.

## Run

```sh
pnpm install
pnpm --filter solid-2-talk dev
```

Open [the slides](http://localhost:3030/) or [presenter mode](http://localhost:3030/presenter/). Edit [slides and spoken notes](./src/slides.md). [Reference notes](./REFERENCE-NOTES.md) keep the attribution and technical preparation separate from the narration.

## Story and pacing

| Slides | Topic                                                        | Time  |
| ------ | ------------------------------------------------------------ | ----- |
| 1–8    | Meet Solid; convert a React counter; compare update paths    | 5 min |
| 9–14   | React effect to Solid async memo; pending and derived values | 9 min |
| 15–17  | Dependent dropdowns and a default the user can edit          | 5 min |
| 18–22  | Local todos, optimistic actions, confirmation and rollback   | 7 min |
| 23–25  | Takeaways, exercise, and resources                           | 2 min |

Start with the familiar React model, introduce Solid through components, JSX, and reactive state, then let the counter show the difference. Distinguish Solid's longstanding fine-grained updates from Solid 2's async behavior.

Ask what will happen before clicking. Show the result, then explain the code. The React effect is deliberately incomplete and labeled as such. Acknowledge framework loaders, TanStack Query, and React's async primitives in the narration, then go straight to Solid's async memo. Query caching remains an application concern.

Module-scope signals, manual DOM bindings, and the longer React async comparisons are preparation material in [REFERENCE-NOTES.md](./REFERENCE-NOTES.md). Keep the main counter walkthrough to one Solid step and one diagram.

## Demo rehearsal

Use the arrows **inside** a demo to change its code step. **Restart demo** creates a fresh preview and resets the fake data. Restart before demonstrating initial loading, because Slidev preloads slides. Longer examples scroll in the editor.

- **5 — React counter:** click three times. The component logs each render. StrictMode is omitted for a predictable demonstration.
- **7 — Solid counter:** ask whether the setup log will repeat, then click three times. Explain the getter, setter, and tracked JSX read. The signal remains local to this component instance.
- **8 — Update paths:** explain the two routes to the same changed text. Both libraries preserve the browser elements in this counter. The diagram illustrates the model, not measured performance.
- **10 — React effect:** identify response state, missing race cleanup, and the query-library alternative. Use the code transition on slide 11 to replace response state and the effect with an async memo.
- **12 — Pokémon:** one complete async example with `createMemo`, `Loading`, and `isPending`. Restart to show the initial fallback, wait for Pikachu, then click Eevee. Pikachu stays visible and dims while the status says Updating. When Eevee arrives, the status returns to Ready. Click Pikachu to repeat. The two buttons are the only selection controls. PokéAPI supplies live data; a 900 ms minimum delay makes pending states visible, even for cached results.
- **16 — Editable default:** contrast the tracked function form of `createSignal` with a one-time initializer. Ask which city will be selected after changing from California to Texas.
- **17 — Dropdowns:** wait for California and Los Angeles. Select San Francisco. Change the state to Texas: the city dropdown disables during the request, then selects Houston. Select Austin, then another state, to show that the selected city follows its new source. Requests each take 900 ms.
- **20 — Todos:** select `model.ts`. Step 1 is local: add, toggle, and remove a todo. Step 2 uses the supplied optimistic-store pattern. Keep `model.ts` at the top and focus on the add action. Add “Try Solid 2”; it appears immediately and remains after the server confirms. Check **Reject next save**, then toggle a todo: it changes immediately and rolls back after rejection. Rejected additions disappear and leave their text available to retry. Rejected removals restore the row. The request takes 1000 ms; refresh takes 300 ms. Leave the rejection control alone in the local step.
- **21 — Add action:** walk through just three operations: update the list, yield the server save, refresh the source. This is the code to focus on, rather than scrolling through all three mutations during the demo.

- **22 — Save outcomes:** use the diagram to distinguish the confirmed list from the temporary edit. On success, refresh supplies a confirmed row. On rejection, removing the temporary edit reveals the unchanged server list. The diagram shows one existing row for clarity; the demo starts with two.
- **24 — Next step:** point to the pinned talk code. Suggest deriving a label from Pokémon name/type, then adding an `Errored` boundary for an invalid id.

## The supplied examples

Both examples are adapted from Ryan Carniato's StackBlitz projects:

- [Solid2 Todos Optimistic Data — API](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Fapi.ts), [optimistic store](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Ftodos.ts). The talk retains `createOptimisticStore`, generator actions, add/remove/toggle operations, and `refresh(todos)`. The local first step helps introduce the change. In-memory storage replaces localStorage because the preview is sandboxed; longer latency and a rejection switch make the behavior visible.
- [Solid2 States — main.tsx](https://stackblitz.com/edit/github-evfywxxk-vgqaqsdm?file=src%2Fmain.tsx). The talk retains the dependent async memos and writable selected values. Controls have explicit value bindings and labels; API functions are separated so the example fits the editor.

The supplied projects use beta.16; the talk runs their patterns on the pinned RC.2 compiler, renderer, and runtime. These are adaptations, not embedded copies of the StackBlitz pages.

The fake APIs reject before changing their saved data. Local rollback cannot undo a partially completed server write. The location timers and PokéAPI requests are not canceled when selections change.

The runner compiles locally but loads pinned runtime modules from esm.sh. Warm the demos before presenting; a cold run needs internet access. The Pokémon demo also requests data from [PokéAPI](https://pokeapi.co/docs/v2#pokemon).
