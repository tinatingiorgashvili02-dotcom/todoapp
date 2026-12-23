import { useCallback, useEffect, useState } from "react";

async function request(path, method = "GET", body) {
  const response = await fetch(`/api/todos${path}`, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method} /api/todos${path} failed: ${response.status}`);
  return response.status === 204 ? null : response.json();
}

export function useTodos() {
  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setTodos(await request(""));
    } catch (error) {
      console.error(error);
      setError("Your tasks couldn't be loaded. Reload the page to try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Loading again on focus picks up changes made on other devices.
  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  function showSaveError(error) {
    console.error(error);
    setError("That change couldn't be saved. Please try again.");
  }

  // Shows the change right away, and goes back to the saved list if it fails.
  async function change(applyTo, send) {
    setTodos(applyTo);
    try {
      await send();
      setError("");
    } catch (error) {
      await load();
      showSaveError(error);
    }
  }

  async function add(title) {
    try {
      const todo = await request("", "POST", { title });
      setTodos((current) =>
        [todo, ...current.filter((t) => t.id !== todo.id)].sort((a, b) => b.createdAt - a.createdAt),
      );
      setError("");
      return true;
    } catch (error) {
      showSaveError(error);
      return false;
    }
  }

  return {
    todos,
    isLoading,
    error,
    add,
    update: (id, changes) =>
      change(
        (current) => current.map((t) => (t.id === id ? { ...t, ...changes } : t)),
        () => request(`/${id}`, "PATCH", changes),
      ),
    remove: (id) =>
      change(
        (current) => current.filter((t) => t.id !== id),
        () => request(`/${id}`, "DELETE"),
      ),
    clearDone: () =>
      change(
        (current) => current.filter((t) => !t.done),
        () => request("?done=true", "DELETE"),
      ),
  };
}
