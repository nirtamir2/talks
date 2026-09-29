// Based on Ryan Carniato's Todo API. In-memory storage works in the sandboxed
// preview; added latency and rejection make optimistic behavior visible.
export type Todo = { id: string; title: string; completed: boolean };

export const initialTodos: Todo[] = [
  { id: "1", title: "Learn signals", completed: true },
  { id: "2", title: "Try optimistic updates", completed: false },
];
let saved = initialTodos.map(todo => ({ ...todo }));
const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

async function save(change: () => void) {
  const reject = api.rejectNextSave;
  api.rejectNextSave = false;
  await delay(1000);
  if (reject) throw new Error("Save failed. Your change was rolled back.");
  change();
}

export const api = {
  rejectNextSave: false,
  async getTodos() {
    await delay(300);
    return saved.map(todo => ({ ...todo }));
  },
  addTodo(todo: Todo) {
    return save(() => { saved.push({ ...todo }); });
  },
  removeTodo(id: string) {
    return save(() => { saved = saved.filter(todo => todo.id !== id); });
  },
  toggleTodo(id: string, completed: boolean) {
    return save(() => { saved.find(todo => todo.id === id)!.completed = completed; });
  },
};
