import { Loading } from "solid-js";
import { TodoView } from "./TodoView";
import { createTodos } from "./model";

export default function App() {
  const [todos, actions] = createTodos();
  return (
    <Loading fallback={<main>Loading todos…</main>}>
      <TodoView todos={todos} actions={actions} />
    </Loading>
  );
}
