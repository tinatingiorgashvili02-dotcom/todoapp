import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const status = document.getElementById("status");
const signInView = document.getElementById("sign-in-view");
const appView = document.getElementById("app-view");
const signInButton = document.getElementById("sign-in");
const signOutButton = document.getElementById("sign-out");
const userName = document.getElementById("user-name");
const userPhoto = document.getElementById("user-photo");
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

const SIGN_IN_ERRORS = {
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/unauthorized-domain": "This address isn't allowed yet. Add it to Authorized domains in Firebase.",
  "auth/operation-not-allowed": "Google sign-in isn't turned on in Firebase yet.",
};
const CANCELLED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

let auth;
let db;
let user = null;
let stopListening = null;
let todos = [];
let filter = "all";
let editingId = null;

function showStatus(message) {
  status.textContent = message;
  status.hidden = !message;
}

function todosRef() {
  return collection(db, "users", user.uid, "todos");
}

function todoRef(id) {
  return doc(todosRef(), id);
}

// Firestore updates the list right away through onSnapshot, and undoes the
// change if the server rejects it, so only failures need handling here.
async function save(write) {
  try {
    await write;
    showStatus("");
  } catch (error) {
    console.error(error);
    showStatus("That change couldn't be saved. Please try again.");
  }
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
  render();
  const title = value.trim();
  const todo = todos.find((t) => t.id === id);
  if (title && todo && title !== todo.title) {
    save(updateDoc(todoRef(id), { title }));
  }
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
    save(updateDoc(todoRef(todo.id), { done: !todo.done }));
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
      save(deleteDoc(todoRef(todo.id)));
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

function handleUserChange(nextUser) {
  stopListening?.();
  stopListening = null;
  user = nextUser;
  todos = [];
  filter = "all";
  editingId = null;
  input.value = "";
  list.replaceChildren();

  signInView.hidden = Boolean(user);
  appView.hidden = true;
  if (!user) {
    showStatus("");
    return;
  }

  userName.textContent = user.displayName || user.email;
  userPhoto.hidden = !user.photoURL;
  if (user.photoURL) userPhoto.src = user.photoURL;

  showStatus("Loading your tasks…");
  stopListening = onSnapshot(
    query(todosRef(), orderBy("createdAt", "desc")),
    (snapshot) => {
      todos = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
      if (appView.hidden) {
        appView.hidden = false;
        showStatus("");
      }
      // Don't interrupt typing; finishing the edit renders the latest list.
      if (!editingId) render();
    },
    (error) => {
      console.error(error);
      appView.hidden = false;
      render();
      showStatus("Your tasks couldn't be loaded. Reload the page to try again.");
    },
  );
}

// Asks our server for permission first. It allows 5 attempts a minute, then
// blocks for 15 minutes.
async function checkSignInLimit() {
  const response = await fetch("/api/auth/attempt", { method: "POST" });
  if (response.ok) return;
  if (response.status === 429) {
    const { retryAfter } = await response.json();
    const minutes = Math.ceil(retryAfter / 60);
    throw Object.assign(new Error("Too many sign-in attempts"), {
      userMessage: `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
    });
  }
  throw new Error(`Sign-in check failed: ${response.status}`);
}

signInButton.addEventListener("click", async () => {
  signInButton.disabled = true;
  showStatus("");
  try {
    await checkSignInLimit();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (!CANCELLED.includes(error.code)) {
      console.error(error);
      showStatus(error.userMessage ?? SIGN_IN_ERRORS[error.code] ?? "Sign-in didn't work. Please try again.");
    }
  } finally {
    signInButton.disabled = false;
  }
});

signOutButton.addEventListener("click", () => signOut(auth));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  input.value = "";
  if (filter === "done") filter = "all";
  save(addDoc(todosRef(), { title, done: false, createdAt: Date.now() }));
});

filterButtons.forEach((el) => {
  el.addEventListener("click", () => {
    filter = el.dataset.filter;
    render();
  });
});

clearDone.addEventListener("click", () => {
  const finished = todos.filter((t) => t.done);
  save(Promise.all(finished.map((t) => deleteDoc(todoRef(t.id)))));
});

if (Object.values(firebaseConfig).every(Boolean)) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  onAuthStateChanged(auth, handleUserChange);
} else {
  showStatus("Firebase isn't set up yet. Follow the steps in README.md, then reload.");
}
