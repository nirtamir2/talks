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
<div class="mt-3 text-sm opacity-60">Examples use Solid 2.0.0-rc.2</div>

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
We return the new JSX, React compares it with the previous result, and updates the text in the DOM.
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

````

<!--
Before I click: will the setup log appear again?

[Click three times.]

The number changes. The setup log appears once per component instance.
createSignal gives us a getter and a setter. Calling count reads the current value.
The JSX binding tracks that read, so updating count can update the text without rerunning App.

Let's put those two update paths next to each other.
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

In this counter, both libraries change the same DOM text. React does not rebuild the browser DOM on every click.
This is a model comparison, not a performance benchmark.
Fine-grained updates are already part of Solid 1. The next examples show what Solid 2 adds for async values.
-->

---
layout: section
---

# Data fetching

Choose a Pokémon. Show its details.

<!--
Let's build a Pokémon picker. Pikachu is 25 and Eevee is 133.
The selected id determines which Pokémon we want, but the response arrives later.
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

In an app, I'd use a framework loader or a library like TanStack Query for caching, retries, and request management.
React's use and Suspense are another route when a framework or cache supplies stable promises.

Keep the relationship in mind: the Pokémon depends on the selected id.
What would it look like to express that directly?
Let's turn this effect into Solid's async computation.
Async memos do not replace a query cache or its policies.

Source: https://react.dev/reference/react/useEffect#fetching-data-with-effects
-->

---

# The same request in Solid

````md magic-move
```tsx
// React
const [id, setId] = useState(25);
const [pokemon, setPokemon] = useState<Pokemon | null>(null);

useEffect(() => {
  fetchPokemon(id).then(setPokemon);
}, [id]);

<button onClick={() => setId(133)}>Eevee</button>
<p>{pokemon ? pokemon.name : "Loading Pokémon…"}</p>
```

```tsx
// Solid 2
const [id, setId] = createSignal(25);
const pokemon = createMemo(() => fetchPokemon(id()));

<button onClick={() => setId(133)}>Eevee</button>
<Loading fallback={<p>Loading Pokémon…</p>}>
  <p>{pokemon().name}</p>
</Loading>
```
````

<!--
Here's the React code we just saw. We have the selected id, another state value for the response, and an effect connecting the two.
Watch what changes.

[click]

The response state, setter, and effect become one async memo.
createMemo tracks the id read. When id changes, it calls fetchPokemon again and manages the pending result.
Loading handles the first unresolved read. Inside it, we read pokemon().name directly.

The request is async from the start. We described the Pokémon as a value that depends on id.
We didn't write a then callback to copy the response into state, or a dependency array to keep that effect in sync.

Let's run it with isPending so we can also see when the next Pokémon is loading.
-->

---
class: demo-slide
---

# The Pokémon picker in Solid

````sandpack solidPokemon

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
[Restart the preview so the audience sees the initial fallback.]

The memo calls PokéAPI through fetchPokemon. Loading shows a fallback until the result arrives.
The helper adds a short delay so we can see the wait.

[Wait for Pikachu. Ask what will stay on screen, then click Eevee.]

Pikachu stays visible until Eevee arrives. isPending dims its name and shows Updating.
Solid handles this pending update without a transition around the click handler.
When Eevee arrives, the image and details change and the status says Ready.

[Click Pikachu to show the same behavior in the other direction.]
-->

---

# The first load is different

| Situation             | What is visible              | Solid 2 API          |
| --------------------- | ---------------------------- | -------------------- |
| No resolved value yet | Fallback                     | `<Loading>`          |
| Input changed         | Previous content + indicator | `isPending(pokemon)` |

<!--
Use Loading for the first result and isPending for a change to an existing result.
The first wait has no content to preserve. Later requests can keep the resolved Pokémon visible.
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

<div class="mt-8 text-xl">The selected state determines the cities. The cities supply the default selection.</div>

<!--
First we load the states and pick the first one.
Then we load the cities for that state and pick the first city.

Those are the dependencies. The user can also choose a different state or city.
So city needs to be both derived from the current cities and editable.
Let's pause on the last line. Its function argument does something a React developer might not expect.
-->

---

# A default the user can change

```tsx
const [city, setCity] = createSignal(() => cities()[0]);
```

| What happens                   | Selected city                 |
| ------------------------------ | ----------------------------- |
| California's cities arrive     | Los Angeles, the first result |
| The user selects San Francisco | San Francisco                 |
| Texas's cities arrive          | Houston, the new first result |

<div class="mt-6 text-xl">The function tracks its source. A new source value resets the selection.</div>

<!--
In React, useState(() => value) is a lazy initializer: React uses it to initialize state.
Here, the function passed to createSignal stays connected to the values it reads.

California arrives and supplies Los Angeles. Calling setCity lets the user choose San Francisco.
That edit lasts until the tracked source changes.
When the new cities arrive, the default runs again and selects Houston.
We didn't add an effect to clear the old selection.

Before we run it: if I've selected San Francisco and switch to Texas, which city should be selected after loading?
[Pause for an answer. Then go to the demo.]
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

Before changing state, remind the audience of their prediction.

[Choose Texas.]

Now the city dropdown is disabled while the new cities load.
When they arrive, Houston is selected automatically.

[Select Austin, then switch back to California.]

The same relationship holds: the new list supplies Los Angeles again.
The setter allowed an edit, and the source change supplied a new default.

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
Then we need to put it back and tell the user.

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
  const initial = initialTodos.map(t => ({ ...t }));
  const [todos, setTodos] = createStore(initial);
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
  const [todos, setTodos] = createOptimisticStore(
    () => api.getTodos(), []
  );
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

[Switch to step 2. Keep model.ts at the top so the add action is visible.]
[Add a todo named "Try Solid 2".]

Now the data comes from a server. We changed the store to createOptimisticStore, and wrapped the edits in actions.
The list still changes immediately, even though the server takes a second.

[Check Reject next save, then toggle a todo.]

This save fails. The checkbox changes, then goes back.
The same thing happens if we try to add or remove a todo and the server rejects it.

Keep the walkthrough on the add action. The full toggle and remove implementations are here for exploration.
Let's isolate the add action on the next slide so everyone can read it.
-->

---

# An edit while the save is pending

```tsx {all|1|4-6|7|8|all}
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
[click] The store has a source: the server's list.
[click] The setter immediately shows a temporary edit.
[click] Yield waits for the server to save it.
[click] Refresh reads the confirmed list from that source.
[click] Now look at the whole action.

The generator keeps the action context while we wait, which is why this example uses yield.
If the save rejects, execution never reaches refresh. The temporary edit goes away when the action settles, and the view reports the error.

React has useOptimistic too. The interesting part here is how the source, setter, and refresh fit together.
Let's look at what the user sees in both outcomes.
-->

---

# What survives the save?

<script setup>
import OptimisticTimeline from "./components/OptimisticTimeline.vue";
</script>

<OptimisticTimeline />

<!--
Start with the confirmed server list. We add Try Solid 2.
During the request, the UI combines that list with the temporary addition.

If the save succeeds, refresh brings back a confirmed list that includes Try Solid 2.
The temporary change goes away, but the row remains because the server now has it.

If the save fails, the server list is unchanged. The temporary addition goes away, so the row disappears.
The view catches the rejection and tells the user. Our fake server rejects before changing its saved data.

This is the same reason a rejected checkbox edit goes back to its previous state.
We didn't write an inverse mutation for each operation.
-->

---

# Why I find this interesting

<div class="mt-6 text-3xl leading-snug">Solid 2 lets dependent calculations stay simple when their inputs become async.</div>

<div class="mt-8 text-xl leading-relaxed">
The Pokémon comes from a request. Its heading reads the value.<br>
The cities change. The selection gets a new default.<br>
The save fails. The temporary edit goes away.
</div>

<!--
This is what I find interesting about Solid 2.
React gave us a useful way to describe UI with components and JSX. Solid keeps that familiar surface.
The difference we've explored is how values and updates connect underneath it.

My favorite part of Solid 2 is that dependent calculations can stay simple as their inputs become async.
We saw it in a heading, in an editable city selection, and in a list with a pending save.

There are still application decisions: caching policy, error messages, and what should remain visible.
But more of the coordination follows the relationships we've already written down.
-->

---

# Try it with one more derived value

<div class="mt-5 text-xl leading-relaxed">Extend the Pokémon picker: derive a label from its name and type.<br>Then try a failed request and add an error state.</div>

<div class="mt-7 text-2xl">

[Talk code and pinned demos](https://github.com/nirtamir2/talks/tree/main/2026-09-24)

</div>

<div class="mt-6 text-base leading-relaxed">

Original examples by Ryan Carniato: [state and city dropdowns](https://stackblitz.com/edit/github-evfywxxk-vgqaqsdm?file=src%2Fmain.tsx) and [optimistic todos](https://stackblitz.com/edit/github-evfywxxk-vb8boxsf?file=src%2Ftodos.ts)

[Solid 2 docs](https://v2.solidjs.com) · Examples in this talk use 2.0.0-rc.2

</div>

<!--
The talk repo has the exact versions and the slower requests we used on stage.
Try adding a label derived from the Pokémon's name and type. Keep the request in its original memo.
Then change a button to request an invalid Pokémon id and use Errored to give the failed request a useful message.

The two original examples are Ryan Carniato's. They are linked here and in the repo.
The original StackBlitz projects use beta.16. The talk's adaptations are pinned to RC.2.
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
