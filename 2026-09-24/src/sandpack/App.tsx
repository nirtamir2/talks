import { Loading, createMemo, createSignal, isPending } from "solid-js";
import { fetchPokemon } from "./api";

export default function App() {
  const [id, setId] = createSignal(25);
  const pokemon = createMemo(() => fetchPokemon(id()));

  return (
    <main class="pokemon-demo">
      <button onClick={() => setId(25)}>Pikachu</button>
      <button onClick={() => setId(133)}>Eevee</button>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setId(Number(new FormData(event.currentTarget).get("id")));
        }}
      >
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
