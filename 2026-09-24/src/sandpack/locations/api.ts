// Adapted from Ryan Carniato’s Solid2 States example. See REFERENCE-NOTES.md.
const stateCities: Record<string, string[]> = {
  Utah: ['Salt Lake City', 'Provo', 'West Valley City'],
  California: ['Los Angeles', 'San Francisco', 'San Diego'],
  Texas: ['Houston', 'Dallas', 'Austin'],
  Florida: ['Miami', 'Orlando', 'Tampa'],
  'New York': ['New York City', 'Buffalo', 'Rochester'],
};

export async function getCities(state: string) {
  await new Promise((res) => setTimeout(res, 900));
  return stateCities[state] ?? [];
}

export async function getStates() {
  await new Promise((res) => setTimeout(res, 900));
  return ['California', 'Florida', 'New York', 'Texas', 'Utah'];
}

