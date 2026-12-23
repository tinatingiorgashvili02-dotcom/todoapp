const STORAGE_KEY = "todos";

const form = document.getElementById("add-form");
const input = document.getElementById("new-todo");
const list = document.getElementById("list");
const count = document.getElementById("count");
const empty = document.getElementById("empty");
const clearDone = document.getElementById("clear-done");
const filterButtons = document.querySelectorAll("[data-filter]");

const EMPTY_MESSAGES = {
  all: "No tasks yet. Add your first one above.",
  active: "Nothing left to do.",
  done: "No finished tasks yet.",
};

let todos = load();
let filter = "all";
let editingId = null;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function update(nextTodos) {
  todos = nextTodos;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.warn("Could not save tasks:", error);
  }
  render();
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function button(label, className, ariaLabel, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.className = className;
  el.setAttribute("aria-label", ariaLabel);
  el.addEventListener("click", onClick);
  return el;
}

function startEditing(id) {
  editingId = id;
  render();
  const field = list.querySelector(".edit");
  field.focus();
  field.select();
}

function finishEditing(id, value) {
  // Removing the field on render fires blur again, so only handle it once.
  if (editingId !== id) return;
  editingId = null;
  const title = value.trim();
  update(title ? todos.map((t) => (t.id === id ? { ...t, title } : t)) : todos);
}

function renderEditField(todo) {
  const field = document.createElement("input");
  field.className = "edit";
  field.value = todo.title;
  field.maxLength = 200;
  field.setAttribute("aria-label", "Edit task");
  field.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter") finishEditing(todo.id, field.value);
    if (event.key === "Escape") finishEditing(todo.id, todo.title);
  });
  field.addEventListener("blur", () => finishEditing(todo.id, field.value));
  return field;
}

function renderTodo(todo) {
  const item = document.createElement("li");
  item.classList.toggle("done", todo.done);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.done;
  checkbox.setAttribute("aria-label", `Mark "${todo.title}" as done`);
  checkbox.addEventListener("change", () => {
    update(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)));
  });
  item.append(checkbox);

  if (todo.id === editingId) {
    item.append(renderEditField(todo));
    return item;
  }

  const title = document.createElement("span");
  title.className = "title";
  title.textContent = todo.title;
  title.addEventListener("dblclick", () => startEditing(todo.id));

  item.append(
    title,
    button("Edit", "icon-button", `Edit "${todo.title}"`, () => startEditing(todo.id)),
    button("Delete", "icon-button delete", `Delete "${todo.title}"`, () => {
      update(todos.filter((t) => t.id !== todo.id));
    }),
  );
  return item;
}

function render() {
  const visible = todos.filter((t) => filter === "all" || t.done === (filter === "done"));
  const remaining = todos.filter((t) => !t.done).length;

  list.replaceChildren(...visible.map(renderTodo));
  count.textContent = todos.length ? `${remaining} left` : "";
  empty.textContent = EMPTY_MESSAGES[filter];
  empty.hidden = visible.length > 0;
  clearDone.hidden = remaining === todos.length;
  filterButtons.forEach((el) => {
    el.setAttribute("aria-pressed", String(el.dataset.filter === filter));
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  input.value = "";
  if (filter === "done") filter = "all";
  update([{ id: createId(), title, done: false }, ...todos]);
});

filterButtons.forEach((el) => {
  el.addEventListener("click", () => {
    filter = el.dataset.filter;
    render();
  });
});

clearDone.addEventListener("click", () => update(todos.filter((t) => !t.done)));

render();
