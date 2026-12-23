const MAX_TITLE_LENGTH = 200;

function parseTitle(value) {
  if (typeof value !== "string") return null;
  const title = value.trim();
  return title && title.length <= MAX_TITLE_LENGTH ? title : null;
}

// Both return null when the input isn't valid.
export function parseNewTodo(body) {
  const title = parseTitle(body?.title);
  return title && { title };
}

export function parseTodoChanges(body) {
  const changes = {};
  if (body?.title !== undefined) {
    changes.title = parseTitle(body.title);
    if (!changes.title) return null;
  }
  if (body?.done !== undefined) {
    if (typeof body.done !== "boolean") return null;
    changes.done = body.done;
  }
  return Object.keys(changes).length ? changes : null;
}
