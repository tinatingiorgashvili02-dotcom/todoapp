import { auth } from "./auth";

export function errorResponse(status, error) {
  return Response.json({ error }, { status });
}

// Runs the handler only for signed-in people, and passes it their user id.
export function withUser(handler) {
  return async (request, context) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return errorResponse(401, "Not signed in");
    return handler(request, { userId: session.user.id, params: await context.params });
  };
}
