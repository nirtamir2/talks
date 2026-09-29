# Introduction to SolidJS 2

A talk for React developers, built from small examples: a counter, a Pokémon picker using PokéAPI, dependent dropdowns, and an optimistic todo list.

**29 slides, about 30–35 minutes plus questions.** No optional slides after the closing. Live examples use Solid **2.0.0-rc.2** and React **19.2.1**.

## Run

```sh
pnpm install
pnpm --filter solid-2-talk dev
```

Open [the slides](http://localhost:3030/) or [presenter mode](http://localhost:3030/presenter/). Edit [slides and spoken notes](./src/slides.md). [Reference notes](./REFERENCE-NOTES.md) keep the attribution and technical preparation separate from the narration.

## Story and pacing

| Slides | Topic                                                                      | Time  |
| ------ | -------------------------------------------------------------------------- | ----- |
| 1–9    | Meet Solid; convert a React counter; show the DOM binding                  | 8 min |
| 10–15  | Fetching in React; TanStack Query, promises, Suspense, and transitions     | 5 min |
| 16–19  | Local Pokémon → async Pokémon; loading; pending updates; a derived heading | 6 min |
| 20–21  | States → selected state → cities → selected city                           | 4 min |
| 22–26  | Local todos → optimistic store → server confirmation or rollback           | 8 min |
| 27–29  | Takeaways, original examples, questions                                    | 2 min |

Ask what will happen before clicking. Show the result, then explain the code. Introduce each API when the next example needs it.

The hook-order, derived-effect, editable-field, and external-store examples are removed. If asked, briefly mention that Solid tracks dependencies through reads and sets up components once; avoid restarting those detours during the main talk.

## Demo rehearsal

Use the arrows **inside** a demo to change its code step. **Restart demo** creates a fresh preview and resets the fake data. Restart before demonstrating initial loading, because Slidev preloads slides. Longer examples scroll in the editor.

- **5 — React counter:** click three times. The component logs each render. StrictMode is omitted for a predictable demonstration.
- **7 — Solid counter:** step 1 introduces the getter and setter and logs setup once per instance. Step 2 moves the signal to module scope: click to show it still works, and mention that instances now share state. Step 3 replaces JSX with a runnable DOM binding that updates only the number text node. It is a teaching model, not literal compiler output. Each code step restarts the preview.
- **9 — DOM tree:** click Count twice. Only the number node lights up; the elements and fixed label stay in place. This is an interactive diagram, not an instrumented Solid runtime.
- **12 — TanStack Query:** walk through the Pokémon query key, initial loading/error guards, and `keepPreviousData`. After Pikachu loads, selecting Eevee keeps Pikachu visible with Updating feedback. This is a code snippet; it assumes a stable `QueryClient` supplied by `QueryClientProvider` at the app root.
- **14 — Waiting in React:** walk through the three visible states: initial fallback, Pikachu plus Updating while Eevee loads, then Eevee plus Ready. The snippet assumes a cached promise source and an already revealed Suspense boundary for the update.
- **17 — Pokémon:** step 1 switches instantly between local Pokémon. Step 2 changes the memo to `fetchPokemon` and adds `Loading`: show the initial fallback, wait for Pikachu, then select Eevee. Pikachu stays visible during the request. Step 3 adds `isPending`, dimming, and an Updating indicator. The async steps also include an ID input and Fetch button; try ID 1 for Bulbasaur. Typing alone does not fetch. PokéAPI supplies the live data. A 900 ms minimum delay makes pending states visible, even for cached results. Restart the demo if initial loading finished while the slide was preloaded.
- **21 — Dropdowns:** wait for California and Los Angeles. Select San Francisco. Change the state to Texas: the city dropdown disables during the request, then selects Houston. Select Austin, then another state, to show that the selected city follows its new source. Requests each take 900 ms.
- **24 — Todos:** select `model.ts`. Step 1 is local: add, toggle, and remove a todo. Step 2 uses the supplied optimistic-store pattern. Add a todo; it appears immediately and remains after the server confirms. Check **Reject next save**, then toggle a todo: it changes immediately and rolls back after rejection. Rejected additions disappear and leave their text available to retry. Rejected removals restore the row. The request takes 1000 ms; refresh takes 300 ms. Leave the rejection control alone in the local step.
- **25 — Add action:** walk through just three operations: update the list, yield the server save, refresh the source. This is the code to focus on, rather than scrolling through all three mutations during the demo.

## The supplied examples

Both examples are adapted from Ryan Carniato's StackBlitz projects:

- [Solid2 Todos Optimistic Data — API](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Fapi.ts), [optimistic store](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Ftodos.ts). The talk retains `createOptimisticStore`, generator actions, add/remove/toggle operations, and `refresh(todos)`. The local first step helps introduce the change. In-memory storage replaces localStorage because the preview is sandboxed; longer latency and a rejection switch make the behavior visible.
- [Solid2 States — main.tsx](https://stackblitz.com/edit/github-evfywxxk-vgqaqsdm?file=src%2Fmain.tsx). The talk retains the dependent async memos and writable selected values. Controls have explicit value bindings and labels; API functions are separated so the example fits the editor.

The supplied projects use beta.16; the talk runs their patterns on the pinned RC.2 compiler, renderer, and runtime. These are adaptations, not embedded copies of the StackBlitz pages.

The fake APIs reject before changing their saved data. Local rollback cannot undo a partially completed server write. The location timers and PokéAPI requests are not canceled when selections change.

The runner compiles locally but loads pinned runtime modules from esm.sh. Warm the demos before presenting; a cold run needs internet access. The Pokémon demo also requests data from [PokéAPI](https://pokeapi.co/docs/v2#pokemon).
