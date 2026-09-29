// Adapted from Ryan Carniato’s Solid2 Todos Optimistic Data.
import { createOptimisticStore, action, refresh } from "solid-js";

import { api, type Todo } from "./todo-api";
export type { Todo } from "./todo-api";

export function createTodos() {
  const [todos, setTodos] = createOptimisticStore(() => api.getTodos(), []);
  const addTodo = action(function* (todo: Todo) {
    setTodos((t) => {
      t.push(todo);
    });
    yield api.addTodo(todo);
    refresh(todos);
  });
  const removeTodo = action(function* (id: string) {
    setTodos((t) => t.filter((todo) => todo.id !== id));
    yield api.removeTodo(id);
    refresh(todos);
  });
  const toggleTodo = action(function* (id: string, completed: boolean) {
    setTodos((t) => {
      const index = t.findIndex((t) => t.id === id);
      t[index].completed = completed;
    });
    yield api.toggleTodo(id, completed);
    refresh(todos);
  });
  return [todos, { addTodo, removeTodo, toggleTodo }] as const;
}
