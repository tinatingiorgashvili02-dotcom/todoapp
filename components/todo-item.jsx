import { useRef, useState } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { cn } from "@/lib/utils";

export function TodoItem({ todo, onUpdate, onRemove }) {
  const [isEditing, setIsEditing] = useState(false);
  // Closing the field can also fire blur, so only the first finish counts.
  const isFinished = useRef(false);

  function startEditing() {
    isFinished.current = false;
    setIsEditing(true);
  }

  function finishEditing(value) {
    if (isFinished.current) return;
    isFinished.current = true;
    setIsEditing(false);
    const title = value.trim();
    if (title && title !== todo.title) onUpdate(todo.id, { title });
  }

  function handleKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") finishEditing(event.currentTarget.value);
    if (event.key === "Escape") finishEditing(todo.title);
  }

  return (
    <Item role="listitem" variant="outline" className="flex-nowrap gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4">
      <ItemMedia>
        <Checkbox
          className="size-6 [&_svg]:size-4"
          checked={todo.done}
          onCheckedChange={(done) => onUpdate(todo.id, { done: done === true })}
          aria-label={`Mark "${todo.title}" as done`}
        />
      </ItemMedia>
      <ItemContent className="min-w-0">
        {isEditing ? (
          <Input
            className="h-10 md:text-base"
            defaultValue={todo.title}
            maxLength={200}
            aria-label="Edit task"
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
            onKeyDown={handleKeyDown}
            onBlur={(event) => finishEditing(event.currentTarget.value)}
          />
        ) : (
          <ItemTitle
            className={cn(
              "line-clamp-none w-full text-base font-normal wrap-anywhere",
              todo.done && "text-muted-foreground line-through",
            )}
            onDoubleClick={startEditing}
          >
            {todo.title}
          </ItemTitle>
        )}
      </ItemContent>
      {!isEditing && (
        <ItemActions className="-mr-1 gap-0 sm:mr-0 sm:gap-1">
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label={`Edit "${todo.title}"`}
            onClick={startEditing}
          >
            <PencilIcon className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            className="hover:text-destructive"
            aria-label={`Delete "${todo.title}"`}
            onClick={() => onRemove(todo.id)}
          >
            <Trash2Icon className="size-5" />
          </Button>
        </ItemActions>
      )}
    </Item>
  );
}
