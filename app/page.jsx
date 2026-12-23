import { TodoApp } from "@/components/todo-app";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-3 py-6 sm:px-4 sm:py-16">
      <TodoApp />
    </main>
  );
}
