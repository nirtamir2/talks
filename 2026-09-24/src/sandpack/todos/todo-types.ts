import type { Todo } from "./todo-api";
export type TodoActions = {
  addTodo: (todo: Todo) => void | Promise<void>;
  removeTodo: (id: string) => void | Promise<void>;
  toggleTodo: (id: string, completed: boolean) => void | Promise<void>;
};
