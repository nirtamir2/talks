export type Pokemon = { id: number; name: string; type: string; image: string };

export type PokemonResponse = {
  id: number;
  name: string;
  types: { type: { name: string } }[];
  sprites: { front_default: string };
};
