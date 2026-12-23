import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertTitle } from "@/components/ui/alert";

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <Alert variant="destructive" className="px-4 py-3">
      <CircleAlertIcon />
      <AlertTitle>{message}</AlertTitle>
    </Alert>
  );
}
