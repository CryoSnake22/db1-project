"use client";

import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionState } from "@/types/hotel";

export const initialActionState: ActionState = {
  status: "idle",
};

export function FormMessage({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  return (
    <p
      className={
        state.status === "success"
          ? "text-sm text-emerald-700"
          : "text-sm text-destructive"
      }
    >
      {state.message}
    </p>
  );
}

export function FieldError({
  state,
  field,
}: {
  state: ActionState;
  field: string;
}) {
  const messages = state.errors?.[field];

  if (!messages?.length) {
    return null;
  }

  return <p className="text-xs text-destructive">{messages[0]}</p>;
}

export function EntityDialog({
  title,
  description,
  triggerLabel,
  triggerIcon,
  children,
}: {
  title: string;
  description: string;
  triggerLabel: string;
  triggerIcon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {triggerIcon}
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function DeleteButton({
  action,
  name,
  value,
}: {
  action: (formData: FormData) => Promise<void>;
  name: string;
  value: number;
}) {
  return (
    <form action={action}>
      <input type="hidden" name={name} value={value} />
      <Button type="submit" variant="ghost" size="sm">
        <Trash2 className="size-4" />
        Delete
      </Button>
    </form>
  );
}
