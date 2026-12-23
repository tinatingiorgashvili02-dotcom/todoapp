import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export function useTodos(userId) {
  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    return onSnapshot(
      query(collection(db, "users", userId, "todos"), orderBy("createdAt", "desc")),
      (snapshot) => {
        setTodos(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
        setIsLoading(false);
      },
      (error) => {
        console.error(error);
        setIsLoading(false);
        setError("Your tasks couldn't be loaded. Reload the page to try again.");
      },
    );
  }, [userId]);

  const todosRef = () => collection(db, "users", userId, "todos");
  const todoRef = (id) => doc(todosRef(), id);

  // Firestore updates the list right away through onSnapshot, and undoes the
  // change if the server rejects it, so only failures need handling here.
  async function save(write) {
    try {
      await write;
      setError("");
    } catch (error) {
      console.error(error);
      setError("That change couldn't be saved. Please try again.");
    }
  }

  return {
    todos,
    isLoading,
    error,
    add: (title) => save(addDoc(todosRef(), { title, done: false, createdAt: Date.now() })),
    update: (id, changes) => save(updateDoc(todoRef(id), changes)),
    remove: (id) => save(deleteDoc(todoRef(id))),
    clearDone: () =>
      save(Promise.all(todos.filter((t) => t.done).map((t) => deleteDoc(todoRef(t.id))))),
  };
}
