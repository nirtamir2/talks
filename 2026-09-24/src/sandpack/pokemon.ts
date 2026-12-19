import type { Pokemon } from "./pokemon-types";

// The first step uses local data; images still load from the sprite URLs.
export const pokemonById: Record<number, Pokemon> = {
  25: {
    id: 25,
    name: "pikachu",
    type: "electric",
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
  },
  133: {
    id: 133,
    name: "eevee",
    type: "normal",
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/133.png",
  },
};
