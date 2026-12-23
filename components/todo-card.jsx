import { useState } from "react";
import { ListTodoIcon, LogOutIcon, PlusIcon } from "lucide-react";
import { ErrorAlert } from "@/components/error-alert";
import { TodoItem } from "@/components/todo-item";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { ItemGroup } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTodos } from "@/hooks/use-todos";

const FILTERS = [
  { value: "all", label: "All", empty: "No tasks yet. Add your first one above." },
  { value: "active", label: "Active", empty: "Nothing left to do." },
  { value: "done", label: "Done", empty: "No finished tasks yet." },
];

function TodoList({ todos, emptyMessage, onUpdate, onRemove }) {
  if (!todos.length) {
    return (
      <Empty className="py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-12">
            <ListTodoIcon className="size-6" />
          </EmptyMedia>
          <EmptyTitle className="text-base">{emptyMessage}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ItemGroup className="gap-3">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onUpdate={onUpdate} onRemove={onRemove} />
      ))}
    </ItemGroup>
  );
}

export function TodoCard({ user, onSignOut }) {
  const { todos, isLoading, error, add, update, remove, clearDone } = useTodos();
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");

  const name = user.name || user.email;
  const remaining = todos.filter((t) => !t.done).length;

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setTitle("");
    if (filter === "done") setFilter("all");
    const isAdded = await add(trimmed);
    if (!isAdded) setTitle((current) => current || trimmed);
  }

  return (
    <Card className="w-full [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(8)]">
      <CardHeader className="gap-2">
        <CardTitle role="heading" aria-level={1} className="text-4xl font-semibold tracking-tight">
          Todo
        </CardTitle>
        <CardDescription className="text-base" aria-live="polite">
          {isLoading ? "Loading your tasks…" : `${remaining} left`}
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          <Avatar size="lg" title={name}>
            <AvatarImage src={user.image ?? undefined} alt={name} referrerPolicy="no-referrer" />
            <AvatarFallback>{name?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <Button variant="ghost" size="lg" className="px-3" onClick={onSignOut}>
            <LogOutIcon />
            <span className="sr-only sm:not-sr-only">Sign out</span>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <ErrorAlert message={error} />

        <form className="flex gap-2 sm:gap-3" onSubmit={handleSubmit}>
          <Input
            className="h-12 px-4 md:text-base"
            placeholder="What needs doing?"
            aria-label="New task"
            maxLength={200}
            autoComplete="off"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <Button type="submit" className="h-12 px-4 text-base sm:px-5">
            <PlusIcon className="size-5" />
            <span className="sr-only sm:not-sr-only">Add</span>
          </Button>
        </form>

        {isLoading ? (
          <Spinner className="mx-auto my-12 size-8" />
        ) : (
          <Tabs value={filter} onValueChange={setFilter} className="gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TabsList className="group-data-horizontal/tabs:h-11">
                {FILTERS.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value} className="px-4 text-base">
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {remaining < todos.length && (
                <Button variant="ghost" size="lg" className="px-3" onClick={clearDone}>
                  Clear done
                </Button>
              )}
            </div>
            {FILTERS.map(({ value, empty }) => (
              <TabsContent key={value} value={value}>
                <TodoList
                  todos={todos.filter((t) => value === "all" || t.done === (value === "done"))}
                  emptyMessage={empty}
                  onUpdate={update}
                  onRemove={remove}
                />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
