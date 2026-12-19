import { createSignal, createMemo, isPending, For, Loading } from "solid-js";
import { getStates, getCities } from "./api";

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
