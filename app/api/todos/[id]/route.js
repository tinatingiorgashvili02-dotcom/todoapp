import { errorResponse, withUser } from "@/lib/api";
import { parseTodoChanges } from "@/lib/todo-input";
import { deleteTodo, updateTodo } from "@/lib/todos";

export const PATCH = withUser(async (request, { userId, params }) => {
  const changes = parseTodoChanges(await request.json().catch(() => null));
  if (!changes) return errorResponse(400, "Invalid task");
  const isUpdated = await updateTodo(userId, params.id, changes);
  return isUpdated ? new Response(null, { status: 204 }) : errorResponse(404, "Task not found");
});

export const DELETE = withUser(async (request, { userId, params }) => {
  const isDeleted = await deleteTodo(userId, params.id);
  return isDeleted ? new Response(null, { status: 204 }) : errorResponse(404, "Task not found");
});
