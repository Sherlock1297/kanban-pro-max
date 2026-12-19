"use client";

import { type ReactNode, createContext, use, useMemo, useState } from "react";

import { Dialog, DialogContent } from "@/shared/ui";

import { type CreateTaskDefaults, CreateTaskForm } from "../ui/create-task-form";

type CreateTaskContextValue = {
  /** Opens the "New task" dialog, optionally with a preset project or status. */
  openCreateTask: (defaults?: CreateTaskDefaults) => void;
};

const CreateTaskContext = createContext<CreateTaskContextValue | null>(null);

/** One "New task" dialog for the whole app: the + menu, ⌘K, the page button and board columns. */
export function CreateTaskProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; defaults: CreateTaskDefaults }>({
    open: false,
    defaults: {},
  });

  const value = useMemo<CreateTaskContextValue>(
    () => ({ openCreateTask: (defaults = {}) => setState({ open: true, defaults }) }),
    [],
  );

  return (
    <CreateTaskContext value={value}>
      {children}
      <Dialog open={state.open} onOpenChange={(open) => setState((prev) => ({ ...prev, open }))}>
        <DialogContent
          aria-describedby={undefined}
          // The form focuses the title field itself once its option lists are ready.
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="top-1/2 max-h-[calc(100dvh-1.5rem)] w-[min(580px,calc(100vw-1.5rem))] -translate-y-1/2 overflow-y-auto p-4 sm:p-5"
        >
          {/* Mounted only while open: every opening starts with a fresh form. */}
          <CreateTaskForm
            defaults={state.defaults}
            onCreated={() => setState((prev) => ({ ...prev, open: false }))}
          />
        </DialogContent>
      </Dialog>
    </CreateTaskContext>
  );
}

export function useCreateTask() {
  const context = use(CreateTaskContext);
  if (!context) throw new Error("useCreateTask must be used inside <CreateTaskProvider>");
  return context;
}
