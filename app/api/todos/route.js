import { errorResponse, withUser } from "@/lib/api";
import { parseNewTodo } from "@/lib/todo-input";
import { addTodo, deleteDoneTodos, listTodos } from "@/lib/todos";

export const GET = withUser(async (request, { userId }) => {
  return Response.json(await listTodos(userId));
});

export const POST = withUser(async (request, { userId }) => {
  const input = parseNewTodo(await request.json().catch(() => null));
  if (!input) return errorResponse(400, "Invalid task");
  return Response.json(await addTodo(userId, input), { status: 201 });
});

// Only clears finished tasks, and only when asked to with ?done=true.
export const DELETE = withUser(async (request, { userId }) => {
  if (new URL(request.url).searchParams.get("done") !== "true") {
    return errorResponse(400, "Expected ?done=true");
  }
  await deleteDoneTodos(userId);
  return new Response(null, { status: 204 });
});
