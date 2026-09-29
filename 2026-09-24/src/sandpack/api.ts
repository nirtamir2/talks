import { fetchJson } from "./demo-fetch";
import type { Pokemon, PokemonResponse } from "./pokemon-types";

export async function fetchPokemon(id: number): Promise<Pokemon> {
  const data = await fetchJson<PokemonResponse>(
    `https://pokeapi.co/api/v2/pokemon/${id}/`,
  );
  return {
    id: data.id,
    name: data.name,
    type: data.types[0].type.name,
    image: data.sprites.front_default,
  };
}
