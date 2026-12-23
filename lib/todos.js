import { ObjectId } from "mongodb";
import { db } from "./db";

const todos = db.collection("todos");

// Every query includes userId, so people can only reach their own tasks.
function ownTodo(userId, id) {
  return { _id: new ObjectId(id), userId };
}

function toJson({ _id, title, done, createdAt }) {
  return { id: _id.toString(), title, done, createdAt: createdAt.getTime() };
}

export async function listTodos(userId) {
  await (globalThis.todosIndex ??= todos.createIndex({ userId: 1, createdAt: -1 }));
  const found = await todos.find({ userId }).sort({ createdAt: -1 }).toArray();
  return found.map(toJson);
}

export async function addTodo(userId, { title }) {
  const todo = { userId, title, done: false, createdAt: new Date() };
  const { insertedId } = await todos.insertOne(todo);
  return toJson({ ...todo, _id: insertedId });
}

export async function updateTodo(userId, id, changes) {
  if (!ObjectId.isValid(id)) return false;
  const { matchedCount } = await todos.updateOne(ownTodo(userId, id), { $set: changes });
  return matchedCount === 1;
}

export async function deleteTodo(userId, id) {
  if (!ObjectId.isValid(id)) return false;
  const { deletedCount } = await todos.deleteOne(ownTodo(userId, id));
  return deletedCount === 1;
}

export async function deleteDoneTodos(userId) {
  await todos.deleteMany({ userId, done: true });
}
