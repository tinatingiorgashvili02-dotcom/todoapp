import assert from "node:assert/strict";
import { test } from "node:test";
import { parseNewTodo, parseTodoChanges } from "../lib/todo-input.js";

test("new tasks need a title of 1 to 200 characters", () => {
  assert.deepEqual(parseNewTodo({ title: "  Milk ", userId: "someone else" }), { title: "Milk" });
  assert.deepEqual(parseNewTodo({ title: "a".repeat(200) }), { title: "a".repeat(200) });
  for (const body of [null, {}, { title: "  " }, { title: { $ne: "" } }, { title: "a".repeat(201) }]) {
    assert.equal(parseNewTodo(body), null);
  }
});

test("changes keep only a valid title and done", () => {
  assert.deepEqual(parseTodoChanges({ done: true, userId: "someone else" }), { done: true });
  assert.deepEqual(parseTodoChanges({ title: " Tea " }), { title: "Tea" });
  for (const body of [null, {}, { done: "yes" }, { title: "" }, { userId: "x" }]) {
    assert.equal(parseTodoChanges(body), null);
  }
});
