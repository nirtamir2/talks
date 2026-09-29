---
highlighter: shiki
css: unocss
colorSchema: dark
transition: fade-out
mdc: true
layout: center
glowSeed: 4
lang: en-US
title: "Introduction to SolidJS 2"
info: "For React developers: JSX, fine-grained reactivity, async derivation, and
  optimistic writes. Solid 2.0.0-rc.2."
addons:
  - slidev-addon-sandpack
---

# Introduction to SolidJS 2

<div class="mt-8 text-xl">Nir Tamir</div>

<!--
Today I want to introduce you to Solid, and then show you what's new in Solid 2.
-->

---
layout: intro
glowSeed: 15
glowOpacity: 0.3
class: pl-25
---

# Nir Tamir

- Senior Frontend developer
- Loves open source and tooling
- <mdi-web /> [nirtamir.com](https://nirtamir.com)
- <mdi-twitter /> [@NirTamir](https://twitter.com/NirTamir)

<!--
My name is Nir Tamir.
I've been doing frontend for over a decade.
I love open source and trying different tools.
You can find more about me at nirtamir.com.
-->

---
layout: section
---

# React is great

<!--
React is one of the most popular UI libraries. And for a reason. We write components in JSX, and handle state and effects. It makes our UI declarative and easy to develop.
-->

---

# Solid

<v-clicks>

- Components
- JSX
- Reactive state

</v-clicks>

<!--
Solid has similar concepts:

[click]
We write components.
[click]
We use JSX.
[click]
And we have state that updates the UI.

That should all sound familiar.
The difference starts with what happens when that state changes.
Let's look at the smallest example.
-->

---
class: demo-slide
---

# A counter in React

````sandpack react19

```tsx [App.tsx]
import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  console.log("Counter render");

  return (
    <main>
      <button onClick={() => setCount(c => c + 1)}>
        Count {count}
      </button>
    </main>
  );
}
```

````

<!--
Let's start with a counter.
We have some state, a button, and an event handler. 

I've also added a console.log inside the component.
What do you expect to happen when I click?

[Click a few times.]

Every click updates the state, and React calls our component again.
We return the new JSX, React compares it with the previous result of the virtual DOM, and updates the text in the DOM.
Keep an eye on that log. We're going to use exactly the same example in Solid.
-->

---

# The same counter in Solid

````md magic-move
```tsx
// React
function Counter() {
  const [count, setCount] = useState(0);
  console.log("render");
  return <button onClick={() => setCount((c) => c + 1)}>Count {count}</button>;
}
```

```tsx
// Solid
function Counter() {
  const [count, setCount] = createSignal(0);
  console.log("setup");
  return (
    <button onClick={() => setCount((c) => c + 1)}>Count {count()}</button>
  );
}
```
````

<!--
Let's convert it.

[click]

useState becomes createSignal.
And count is now a function.
That's almost the whole change.
-->

---
class: demo-slide
---

# Why does the button still update?

````sandpack solid2

```tsx [App.tsx]
import { createSignal } from "solid-js";

export default function App() {
  // Created once for this component instance.
  const [count, setCount] = createSignal(0);
  console.log("Counter setup");

  // count() reads the current value.
  return (
    <main>
      <button onClick={() => setCount(c => c + 1)}>
        Count {count()}
      </button>
    </main>
  );
}
```

<!-- sandpack:step -->

```tsx [App.tsx]
import { createSignal } from "solid-js";

// Same signal, now shared at module scope.
const [count, setCount] = createSignal(0);

export default function App() {
  console.log("Counter setup");
  return (
    <main>
      <button onClick={() => setCount(c => c + 1)}>
        Count {count()}
      </button>
    </main>
  );
}
```

<!-- sandpack:step -->

```tsx [App.tsx]
import { createRenderEffect, createSignal } from "solid-js";

const [count, setCount] = createSignal(0);

// Runnable pseudocode for the JSX binding.
export default function App() {
  console.log("Counter setup");
  const main = document.createElement("main");
  const button = document.createElement("button");
  const text = document.createTextNode("");
  button.append("Count ", text);
  main.append(button);

  button.onclick = () => setCount(c => c + 1);

  createRenderEffect(() => count(), value => {
    text.data = String(value); // Only the number changes.
  });

  return main;
}
```

````

<!--
[Step 1: point to createSignal, then click the counter three times.]

Let's run the code. 
Now The setup log appears once.
When we click on the counter - the console.log is not called again. Updating count doesn't rerun App, so it doesn't recreate the signal either.
That is once per component instance.

[Step 2: point to the signal above App, then click again.]

I've moved the signal outside the component. The button still works.
A signal doesn't need to live in a component. Here, every instance would share this count.

[Step 3: point to the DOM creation, then the render effect.]

Here's a runnable sketch of what the JSX does, not the exact compiler output.
We create the elements and text nodes once (solidjs JSX creates templates for the static DOM nodes), then connect the number's text node to count.

[Click again.]

The tracked read runs again and writes the new number into that text node.
The JSX compiler makes this connection for us.
-->

---

# What happens when we click?

<NoRerender />

<!--
Here's the same idea visually.

React calls our component to find out what the UI should look like now.
It compares that result with the previous one. That's where the virtual DOM comes in.
Then it updates the actual DOM.

Solid already knows which part of the page reads count.
When count changes, it updates that part.
-->

---

# The DOM stays in place

<DomTemplateTree />

<!--
This is the DOM tree for our counter. The grey branches are the elements and the fixed label.

[Click Increment twice.]

Only the number lights up. The main element, button, and “Count” text stay in place.
This is fine-grained reactivity: the update follows the tracked read to the part that uses it.
-->

---
layout: section
---

# Data fetching

<!--
Now let's see some examples:
-->

---

# A Pokémon request in an effect

```tsx
const [id, setId] = useState(25); // Pikachu = 25
const [pokemon, setPokemon] = useState<Pokemon | null>(null);

useEffect(() => {
  fetchPokemon(id).then(setPokemon);
}, [id]);

// Pokémon picker UI
<button onClick={() => setId(133)}>Eevee</button>
<p>{pokemon ? pokemon.name : "Loading Pokémon…"}</p>
```

A minimal example with missing cleanup. Prefer a framework loader or query library.

<!--
This effect fetches a Pokémon when the selected id changes and copies the response into state.
The screen says "Loading Pokémon" until the first response arrives.

This is an incomplete example, not the approach I'd recommend for an app.
If we switch Pokémon quickly, an older request can finish last and show the wrong Pokémon.
A framework loader or query library handles request management for us.

Let's replace that effect with a query.

Source: https://react.dev/reference/react/useEffect#fetching-data-with-effects
-->

---

# The Pokémon query in React

```tsx
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const [id, setId] = useState(25);
const { data: pokemon, isPending, isError, isFetching } = useQuery({
  queryKey: ["pokemon", id],
  queryFn: () => fetchPokemon(id),
  placeholderData: keepPreviousData,
});

if (isPending) return <p>Loading Pokémon…</p>;
if (isError) return <p>Could not load Pokémon.</p>;

<button onClick={() => setId(133)}>Eevee</button>
<h1>{pokemon.name}</h1>
<p>{isFetching ? "Updating…" : "Ready"}</p>
```

<!--
Here is the same Pokémon request with TanStack Query v5.
useState comes from React, and fetchPokemon is the same PokéAPI helper we'll use in Solid.
At the app root, create a stable QueryClient and pass it to QueryClientProvider.
The snippet shows the picker component's hooks, early returns, and returned JSX.

The query key includes the selected id, so each Pokémon has its own cache entry.
Changing the id selects that query; we don't copy its response into separate state.
isPending covers the initial wait, and isError handles a failed query.
After Pikachu loads, keepPreviousData keeps it visible while Eevee loads.
isFetching drives the Updating indicator, including background refetches.

This useQuery example handles its states directly. It doesn't need use or Suspense.
Next, let's look at React's promise-reading API as another way to handle async UI.

Sources: https://tanstack.com/query/v5/docs/framework/react/guides/queries
https://tanstack.com/query/v5/docs/framework/react/guides/paginated-queries
https://tanstack.com/query/v5/docs/framework/react/reference/QueryClientProvider
-->

---

# Can we just use use()?

```tsx
// New promise on each render: this is not a stable data source.
const pokemon = use(fetchPokemon(id));
```

```tsx
// A loader, Server Component, or cache supplies a stable promise.
function PokemonView({ promise }) {
  const pokemon = use(promise);
  return <h1>{pokemon.name}</h1>;
}
```

<!--
What about use? React can read promises now.

It can. But the first version creates a new promise every time the component renders.
The second version gets a stable promise from somewhere else.
That might be a framework or a cache.

We just saw how TanStack Query manages requests and caching through useQuery.
Here, use and Suspense handle reading a stable promise and waiting for it.
This is a separate pattern; useQuery doesn't supply the promise in this snippet.

There's one more part of the experience to think about.
-->

---

# What do we show while we wait?

<div class="pokemon-wait-layout">
<div>

```tsx
// readPokemon caches a promise for each id.
const [id, setId] = useState(25);
const [pending, startTransition] = useTransition();

<button onClick={() =>
  startTransition(() => setId(133))
}>Eevee</button>
<p>{pending ? "Updating…" : "Ready"}</p>
<Suspense fallback={<p>Loading Pokémon…</p>}>
  <PokemonView promise={readPokemon(id)} />
</Suspense>
```

</div>
<div class="pokemon-wait-states">
<div><small>First visit</small><strong>Loading Pokémon…</strong></div>
<div><small>Pikachu loaded, then we click Eevee</small><strong>Pikachu</strong><span>Updating…</span></div>
<div><small>Eevee's response arrives</small><strong>Eevee</strong><span>Ready</span></div>
</div>
</div>

<!--
On the first visit, Suspense shows Loading Pokémon because we have no Pokémon yet.

Now assume Pikachu has loaded. We click Eevee.
startTransition lets React keep Pikachu visible while Eevee's request is pending.
The status says Updating. When Eevee arrives, React shows Eevee’s details and the status returns to Ready.

readPokemon represents a cache or loader. PokemonView is the component from the previous slide that reads its promise with use.
The Suspense boundary stays mounted throughout the update.

Let's build the same screen in Solid, starting with data we already have.

Sources: https://react.dev/reference/react/Suspense and https://react.dev/reference/react/useTransition
-->

---
layout: section
---

# A Pokémon from the selected id

<!--
Before adding a request, let's put the Pokémon in a local object.
The selected id tells us which Pokémon to show.
-->

---

# A local value becomes async

````md magic-move
```tsx
const [id, setId] = createSignal(25);
const pokemon = createMemo(() => pokemonById[id()]);

<h1>{pokemon().name}</h1>;
```

```tsx
const [id, setId] = createSignal(25);
// GET https://pokeapi.co/api/v2/pokemon/{id}
const pokemon = createMemo(() => fetchPokemon(id()));

<Loading fallback={<p>Loading Pokémon…</p>}>
  <h1>{pokemon().name}</h1>
</Loading>;
```

```tsx
const [id, setId] = createSignal(25);
// GET https://pokeapi.co/api/v2/pokemon/{id}
const pokemon = createMemo(() => fetchPokemon(id()));

<Loading fallback={<p>Loading Pokémon…</p>}>
  <p role="status">{isPending(pokemon) ? "Updating…" : "Ready"}</p>
  <h1>{pokemon().name}</h1>
</Loading>;
```
````

<!--
createMemo calculates a value and tracks the signals it reads.
Here, changing id selects another Pokémon from our local pokemonById object.

[click]

Now the calculation returns a promise from fetchPokemon.
We still read pokemon().name. Loading shows the fallback until the first result is ready.

[click]

isPending(pokemon) adds feedback when the selected id changes and the next result is pending.
The previous Pokémon stays visible while the status says Updating.
Let's try all three steps.
-->

---
class: demo-slide
---

# The Pokémon picker in Solid

````sandpack solidPokemon

```tsx [App.tsx]
import { createMemo, createSignal } from "solid-js";
import { pokemonById } from "./pokemon";

export default function App() {
  const [id, setId] = createSignal(25);
  const pokemon = createMemo(() => pokemonById[id()]);

  return (
    <main class="pokemon-demo">
      <button onClick={() => setId(25)}>Pikachu</button>
      <button onClick={() => setId(133)}>Eevee</button>
      <img src={pokemon().image} alt={pokemon().name} />
      <h1>{pokemon().name}</h1>
      <p>{pokemon().type}</p>
    </main>
  );
}
```

<!-- sandpack:step -->

```tsx [App.tsx]
import { createMemo, createSignal, Loading } from "solid-js";
import { fetchPokemon } from "./api";

export default function App() {
  const [id, setId] = createSignal(25);
  const pokemon = createMemo(() => fetchPokemon(id()));

  return (
    <main class="pokemon-demo">
      <button onClick={() => setId(25)}>Pikachu</button>
      <button onClick={() => setId(133)}>Eevee</button>
      <form onSubmit={(event) => {
        event.preventDefault();
        setId(Number(new FormData(event.currentTarget).get("id")));
      }}>
        <input type="number" name="id" value="25" aria-label="Pokémon ID" />
        <button type="submit">Fetch</button>
      </form>
      <Loading fallback={<p>Loading Pokémon…</p>}>
        <img src={pokemon().image} alt={pokemon().name} />
        <h1>{pokemon().name}</h1>
        <p>{pokemon().type}</p>
      </Loading>
    </main>
  );
}
```

<!-- sandpack:step -->

```tsx [App.tsx]
import { createMemo, createSignal, isPending, Loading } from "solid-js";
import { fetchPokemon } from "./api";

export default function App() {
  const [id, setId] = createSignal(25);
  const pokemon = createMemo(() => fetchPokemon(id()));

  return (
    <main class="pokemon-demo">
      <button onClick={() => setId(25)}>Pikachu</button>
      <button onClick={() => setId(133)}>Eevee</button>
      <form onSubmit={(event) => {
        event.preventDefault();
        setId(Number(new FormData(event.currentTarget).get("id")));
      }}>
        <input type="number" name="id" value="25" aria-label="Pokémon ID" />
        <button type="submit">Fetch</button>
      </form>
      <Loading fallback={<p>Loading Pokémon…</p>}>
        <p class="pending" role="status">
          {isPending(pokemon) ? "Updating…" : "Ready"}
        </p>
        <img src={pokemon().image} alt={pokemon().name} />
        <h1 class={{ stale: isPending(pokemon) }}>{pokemon().name}</h1>
        <p>{pokemon().type}</p>
      </Loading>
    </main>
  );
}
```


````

<!--
[Step 1: click Eevee, then Pikachu.]

The first step uses local Pokémon data and sprite URLs.
The image reads pokemon().image, just as the heading reads pokemon().name.

[Step 2: watch the fallback as the preview restarts.]

We changed the memo to call PokéAPI through fetchPokemon and wrapped the details in Loading.
The helper adds a short delay so we can see the wait.
The buttons and the reads of pokemon are the same. The form also accepts a Pokémon ID.
Typing leaves the selected id unchanged; submitting calls setId and starts the request.

[Wait for Pikachu, then click Eevee.]

Pikachu stays visible until Eevee arrives. Solid handles this pending update without a transition around the click handler.

[Step 3: wait for Pikachu, then click Eevee.]

isPending adds feedback: Pikachu's name dims and the status says Updating.
When Eevee arrives, the image and details change and the status says Ready.
Try typing 1 and submitting: the same memo fetches Bulbasaur.
-->

---

# The first load is different

| Situation             | What is visible              | Solid 2 API          |
| --------------------- | ---------------------------- | -------------------- |
| No resolved value yet | Fallback                     | `<Loading>`          |
| Input changed         | Previous content + indicator | `isPending(pokemon)` |

<!--
Use Loading for the first result and isPending for a change to an existing result.
That gives our Pokémon picker both states we saw in React.
Now let's use the Pokémon in another calculation.
-->

---

# Now use that value somewhere else

```tsx
const pokemon = createMemo(() => fetchPokemon(id()));
const heading = createMemo(() => pokemon().name.toUpperCase());

<Loading fallback={<p>Loading Pokémon…</p>}>
  <h1>{heading()}</h1>
</Loading>;
```

<!--
Now I want the Pokémon's name in uppercase.

The second memo just reads the Pokémon and calculates a heading.
There's no await and no extra loading check.
Solid carries the wait through that calculation. Loading handles it where we show the result.

Let's use that idea for something practical: two dropdowns where the second depends on the first.
-->

---

# Choose a state. Then a city.

```tsx
const states = createMemo(getStates);
const [state, setState] = createSignal(() => states()[0]);

const cities = createMemo(() => getCities(state()));
const [city, setCity] = createSignal(() => cities()[0]);
```

<!--
First we load the states and pick the first one.
Then we load the cities for that state and pick the first city.

The user can choose a different state or city.
When the state changes, we fetch its cities and the selected city resets to the first result.

The function passed to createSignal gives us a default that follows its source, while still allowing the user to edit the selection.
No separate effect to reset the city.

Let's see it.
-->

---
class: demo-slide
---

# Two dropdowns, one dependency

````sandpack solidLocations

```tsx [App.tsx]
import { createSignal, createMemo, isPending, For, Loading } from "solid-js";
import { getStates, getCities } from "./location-api";

export default function App() {
  const states = createMemo(getStates);
  const [state, setState] = createSignal(() => states()[0]);
  const cities = createMemo(() => getCities(state()));
  const [city, setCity] = createSignal(() => cities()[0]);

  return (
    <main>
      <Loading fallback={<p>Loading locations…</p>}>
        <label>State
          <select value={state()} onChange={e => setState(e.currentTarget.value)}>
            <For each={states()}>{name => <option>{name}</option>}</For>
          </select>
        </label>
        <label>City
          <select value={city()} disabled={isPending(cities)}
            onChange={e => setCity(e.currentTarget.value)}>
            <For each={cities()}>{name => <option>{name}</option>}</For>
          </select>
        </label>
        <p role="status">{isPending(cities) ? "Loading cities…" : "Ready"}</p>
        <p>Selection: {city()}, {state()}</p>
      </Loading>
    </main>
  );
}
```

````

<!--
[Wait for California. Select San Francisco.]

We can change the city ourselves.

[Choose Texas.]

Now the city dropdown is disabled while the new cities load.
When they arrive, Houston is selected automatically.

We described where each value comes from, and the updates follow those relationships.
This is adapted from Ryan Carniato's States example. The original is linked in the resources.
-->

---
layout: section
---

# Let's save something

<!--
So far we've been reading data.
Let's change some.

When I check a todo, I want the checkbox to change immediately.
I don't want to wait for the server just to see a checkmark.

But what if the save fails?
Then we need to put it back and tell the pokemon.

Let's build that, starting with a list that only lives in the browser.
-->

---

# A list of todos

```tsx
const [todos, setTodos] = createStore(initialTodos);

setTodos((list) => {
  list[0].completed = true;
});

<For each={todos}>
  {(todo) => (
    <label>
      <input type="checkbox" checked={todo.completed} />
      {todo.title}
    </label>
  )}
</For>;
```

<!--
For the list, we'll use a store.
It lets us work with objects and arrays, and Solid tracks the properties we read.

Here we change completed inside the setter.
The checkbox reads that property, so it updates.

That's the local edit. Keep it in mind, because we're about to use the same edit while saving to a server.
-->

---
class: demo-slide
---

# From a local list to a server

````sandpack solidTodos

```tsx [model.ts]
import { createStore } from "solid-js";
import { initialTodos, type Todo } from "./todo-api";

export function createTodos() {
  const [todos, setTodos] = createStore(initialTodos.map(t => ({ ...t })));
  const addTodo = (todo: Todo) => setTodos(t => { t.push(todo); });
  const removeTodo = (id: string) => setTodos(t => t.filter(todo => todo.id !== id));
  const toggleTodo = (id: string, completed: boolean) => setTodos(t => {
    t.find(todo => todo.id === id)!.completed = completed;
  });
  return [todos, { addTodo, removeTodo, toggleTodo }] as const;
}
```

<!-- sandpack:step -->

```tsx [model.ts]
import { createOptimisticStore, action, refresh } from "solid-js";

import { api, type Todo } from "./todo-api";
export type { Todo } from "./todo-api";

export function createTodos() {
  const [todos, setTodos] = createOptimisticStore(() => api.getTodos(), []);
  const addTodo = action(function* (todo: Todo) {
    setTodos((t) => {
      t.push(todo);
    });
    yield api.addTodo(todo);
    refresh(todos);
  });
  const removeTodo = action(function* (id: string) {
    setTodos((t) => t.filter((todo) => todo.id !== id));
    yield api.removeTodo(id);
    refresh(todos);
  });
  const toggleTodo = action(function* (id: string, completed: boolean) {
    setTodos((t) => {
      const index = t.findIndex((t) => t.id === id);
      t[index].completed = completed;
    });
    yield api.toggleTodo(id, completed);
    refresh(todos);
  });
  return [todos, { addTodo, removeTodo, toggleTodo }] as const;
}
```

````

<!--
[Step 1: add a todo, check it, then remove it.]

This version is local. Each edit updates the list immediately.

[Switch to step 2. Add a todo.]

Now the data comes from a server. We changed the store to createOptimisticStore, and wrapped the edits in actions.
The list still changes immediately, even though the server takes a second.

[Check Reject next save, then toggle a todo.]

This save fails. The checkbox changes, then goes back.
The same thing happens if we try to add or remove a todo and the server rejects it.

Let's look at just the add action.
-->

---

# Update now. Save. Refresh.

```tsx
const [todos, setTodos] = createOptimisticStore(() => api.getTodos(), []);

const addTodo = action(function* (todo: Todo) {
  setTodos((list) => {
    list.push(todo);
  });
  yield api.addTodo(todo);
  refresh(todos);
});
```

<!--
There are three steps.

First, update the list immediately.
Then wait for the server to save it.
Finally, refresh the list from the server.

If the save fails, Solid removes the temporary change.
That's why we didn't write a second mutation to undo it.

This is the optimistic-store pattern from Ryan's example.
The generator keeps the action context while we wait, which is why it uses yield.
-->

---

# React has optimistic updates too

```tsx
// Existing React state is the authoritative value.
const [optimisticTodos, addOptimistic] = useOptimistic(todos, (list, todo) => [
  ...list,
  todo,
]);

function add(todo) {
  startTransition(async () => {
    addOptimistic(todo);
    await api.addTodo(todo);
    const confirmed = await api.getTodos();
    startTransition(() => setTodos(confirmed));
  });
}
```

<!--
We can do optimistic updates in React too.
useOptimistic gives us a temporary version of the list, and it can fall back to the original state if the action fails.

Here we're connecting that to the server call, the transition, and the confirmed state.
A framework or a query library can do some of this for us.

What I like about the Solid version is how the pieces fit together.
The store knows where its data comes from. We edit it with the same setter. Then we refresh that source.
-->

---

# Why I find this interesting

<v-clicks>

- Calculate values from other values — even async ones.
- Choose what stays on screen while waiting.
- Show an edit immediately, and recover if it fails.

</v-clicks>

<!--
We started with a counter.
Then we loaded one value, connected two dropdowns, and saved changes to a server.

In each example, we described what depends on what.
The async work didn't require us to copy results around with effects.
And the optimistic edit used the same kind of change as the local one.

That's what I wanted to show you about Solid 2.
-->

---

# Try the examples

<div class="text-xl leading-loose mt-5">

[State and city dropdowns](https://stackblitz.com/edit/github-evfywxxk-vgqaqsdm?file=src%2Fmain.tsx)

[Optimistic todo store](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Ftodos.ts)

Examples by Ryan Carniato · adapted for this talk

[Innovations of Solid 2](https://www.brenelz.com/posts/innovations-of-solid-2/) · [Solid 2 docs](https://v2.solidjs.com)

</div>

<!--
The two StackBlitz links are the examples we adapted today: Ryan's dependent dropdowns and optimistic todo store.
Start there if you want to play with the code.

The articles go deeper into the ideas behind Solid 2.
The repo for this talk has the pinned versions and the slower requests we used on stage.
-->

---
layout: center
---

# Thank you

<div class="mt-10 text-xl"><a href="https://nirtamir.com">nirtamir.com</a></div>

<!--
That's the introduction to Solid 2.

Start with a small component. Add a request. Then try an optimistic update.
You can use the examples from today as a starting point.

Thank you. Any questions?
-->
