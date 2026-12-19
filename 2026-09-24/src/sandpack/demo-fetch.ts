// Demo infrastructure: cache requests and keep loading visible on stage.
// Set to 0 to disable the artificial minimum delay.
const DELAY_MS = 900;
const cache = new Map<string, Promise<unknown>>();

export async function fetchJson<T>(url: string): Promise<T> {
  let request = cache.get(url);
  if (!request) {
    request = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return response.json();
      })
      .catch((error) => {
        cache.delete(url);
        throw error;
      });
    cache.set(url, request);
  }
  const [data] = await Promise.all([
    request,
    new Promise((resolve) => setTimeout(resolve, DELAY_MS)),
  ]);
  return data as T;
}
