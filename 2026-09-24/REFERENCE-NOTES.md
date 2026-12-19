# Sources and preparation notes

The spoken script is in [slides.md](./src/slides.md). These details are for preparation, not additional slides.

## Examples supplied for this talk

- Ryan Carniato, [Solid2 Todos Optimistic Data](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Fapi.ts): inspect `src/todos.ts` for `createOptimisticStore(() => api.getTodos(), [])`, generator actions, and refresh. The talk adapts this store and its add/remove/toggle API, adds a local first step, replaces localStorage with sandbox-compatible in-memory storage, and adds delayed success/failure.
- Ryan Carniato, [Solid2 States](https://stackblitz.com/edit/github-evfywxxk-vgqaqsdm?file=src%2Fmain.tsx): dependent async memos, selections derived from the first result, and `isPending(cities)`. The adaptation adds controlled dropdown values and labels, and moves mock requests into a separate file.
- Both source projects pin Solid `2.0.0-beta.16`. These adaptations use the talk's `2.0.0-rc.2` and were checked against its installed `CHEATSHEET.md` and declarations.

## Counter and reactivity

- [React render and commit](https://react.dev/learn/render-and-commit), [state as a snapshot](https://react.dev/learn/state-as-a-snapshot).
- Rerendering is not recreating the browser DOM. React Compiler and memoization can skip work; the counter is a mechanism demonstration, not a performance benchmark.
- Preparation only: a manual DOM binding illustrates what a binding does, rather than reproducing exact compiler output. It keeps a fixed “Count ” text node and updates a separate number text node. RC.2 compiled JSX may replace that dynamic text node rather than mutating its data, while preserving the elements and fixed label. The retained update-path diagram is a Vue-rendered teaching diagram.
- The counter keeps its signal per component instance. If asked, moving a signal to module scope can demonstrate state outside a component. Module scope shares the signal across instances; it is not a recommendation for request-specific state in SSR.
- Solid tracks reads in JSX and computations. Component setup does not rerun on signal writes. Reads after an arbitrary await do not automatically retain dependency tracking. RC.2 setters queue updates until a flush.

## Async data

- [PokéAPI Pokémon endpoint](https://pokeapi.co/docs/v2#pokemon): the demo fetches Pikachu (25) and Eevee (133), keeping the response name, first type, and `sprites.front_default` image URL. The helper caches requests per preview and adds a 900 ms minimum delay for teaching; it does not silently substitute local data on failures. This live demo needs network access.

- [React fetching with effects](https://react.dev/reference/react/useEffect#fetching-data-with-effects): the opening snippet explicitly labels itself incomplete and recommends a framework loader or query library. It shows an initial loading message but omits race cleanup and error handling. An id change leaves the previous Pokémon in state until a response replaces it.
- [React use](https://react.dev/reference/react/use), [Suspense](https://react.dev/reference/react/Suspense), [useTransition](https://react.dev/reference/react/useTransition).
- `use` reads a promise; a framework, Server Component, or cache must supply a stable source. `useMemo` is not a durable cache for an initially suspended render. React `cache` is a Server Component API.
- Preparation only: a React transition can preserve revealed content while the next promise is pending, assuming the Suspense boundary retains its identity. Frameworks can provide this wiring.
- Preparation only: the same Pokémon picker can use TanStack Query v5 `useQuery` with `["pokemon", id]`, initial loading/error guards, and `isFetching` feedback. [`placeholderData: keepPreviousData`](https://tanstack.com/query/v5/docs/framework/react/guides/paginated-queries) retains the previous result while the new key loads. It assumes a stable `QueryClient` and `QueryClientProvider` at the app root; this pattern does not use Suspense.
- [TanStack Query overview](https://tanstack.com/query/latest/docs/framework/react/overview). Async memos do not replace keyed caching, retries, invalidation, or cache lifetime policies.
- The code transition turns the React effect and response state into a Solid async memo. The live Pokémon demo is a single async example with `fetchPokemon`, `Loading`, and `isPending`. Pikachu/Eevee buttons are the only selection controls. Request caching, pacing, and types live in hidden support files so the API tab focuses on the endpoint and response mapping.
- Keep `isPending(pokemon)` under the Loading boundary owning the unresolved read. It describes a pending change, not a universal network-request count.
- In the dropdown example, changing state changes the cities computation. The function form of `createSignal` supplies an editable value that resets when its tracked source changes. This introduces that API through a concrete use case without restoring the removed editable-field detour.

## Optimistic updates

- [React useOptimistic](https://react.dev/reference/react/useOptimistic), [useTransition](https://react.dev/reference/react/useTransition).
- React also has temporary optimistic state that falls back to the base state when an action ends. The comparison concerns how the source, edits, and refresh fit together.
- The Solid store derives from the API. Actions temporarily update it, yield the write, then refresh the source. On rejection, the temporary change is removed; the view handles the returned rejection.
- A local optimistic rollback cannot undo a server-side partial write. The mock API rejects before mutating its saved list.

## Counter binding sketch (preparation only)

The live counter stops after demonstrating one setup log and a changing number. If someone asks how the binding works, this sketch creates the elements once and tracks the getter in a render effect. It is teaching code, not the literal JSX compiler output.

```tsx
const [count, setCount] = createSignal(0);

function Counter() {
  const button = document.createElement("button");
  const text = document.createTextNode("");
  button.append("Count ", text);
  button.onclick = () => setCount((c) => c + 1);
  createRenderEffect(
    () => count(),
    (value) => {
      text.data = String(value);
    },
  );
  return button;
}
```

This module-scoped signal shares state across instances. Keep request-specific SSR state scoped to its request.

## Further reading

- [Innovations of Solid 2](https://www.brenelz.com/posts/innovations-of-solid-2/)
- [SolidJS, It's the Little Things](https://www.brenelz.com/posts/solidjs-its-the-little-things/)
- [SolidJS 2 for React Developers](https://morello.dev/blog/solidjs-2-react-developers-first-look)
- [The Big Reveal](https://www.solidjs.com/blog/solid-2-0-rc-the-big-reveal)
- [Fetch High, Block Low](https://www.solidjs.com/blog/async-solid-fetch-high-block-low)
- [Write Sync, Run Async](https://www.solidjs.com/blog/async-solid-write-sync-run-async)
- [One Graph, Two Machines](https://www.solidjs.com/blog/async-solid-one-graph-two-machines)
- [Solid 2 docs](https://v2.solidjs.com)
