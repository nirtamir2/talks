import { For, Show, createSignal } from "solid-js";
import { api, type Todo } from "./todo-api";
import type { TodoActions } from "./todo-types";

export function TodoView(props: { todos: Todo[]; actions: TodoActions }) {
  const [draft, setDraft] = createSignal("");
  const [error, setError] = createSignal("");
  const [reject, setReject] = createSignal(false);

  async function run(operation: () => void | Promise<void>) {
    api.rejectNextSave = reject();
    setReject(false);
    setError("");
    try {
      await operation();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  return (
    <main class="todos-demo">
      <h1>todos</h1>
      <form onSubmit={event => {
        event.preventDefault();
        const title = draft().trim();
        if (!title) return;
        void run(async () => {
          await props.actions.addTodo({ id: crypto.randomUUID(), title, completed: false });
          setDraft("");
        });
      }}>
        <input aria-label="New todo" placeholder="What needs doing?" value={draft()}
          onInput={event => setDraft(event.currentTarget.value)} />
        <button disabled={!draft().trim()}>Add</button>
      </form>
      <ul class="todo-list">
        <For each={props.todos}>{todo => (
          <li class={{ completed: todo.completed }}>
            <label>
              <input type="checkbox" checked={todo.completed}
                onChange={event => {
                  const completed = event.currentTarget.checked;
                  void run(() => props.actions.toggleTodo(todo.id, completed));
                }} />
              <span>{todo.title}</span>
            </label>
            <button class="remove-todo" aria-label={`Remove ${todo.title}`}
              onClick={() => void run(() => props.actions.removeTodo(todo.id))}>×</button>
          </li>
        )}</For>
      </ul>
      <label class="failure-control">
        <input type="checkbox" checked={reject()}
          onChange={event => setReject(event.currentTarget.checked)} />
        Reject next save
      </label>
      <Show when={error()}><p class="todo-error" role="alert">{error()}</p></Show>
    </main>
  );
}
