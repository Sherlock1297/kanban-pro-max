"use client";

import { type ReactNode, createContext, use, useMemo, useState } from "react";

import { Dialog, DialogContent } from "@/shared/ui";

import { type CreateEventDefaults, CreateEventForm } from "../ui/create-event-form";

type CreateEventContextValue = {
  /** Opens the "New event" dialog, optionally with a preset day, time or project. */
  openCreateEvent: (defaults?: CreateEventDefaults) => void;
};

const CreateEventContext = createContext<CreateEventContextValue | null>(null);

/** One "New event" dialog for the whole app: the + menu, the calendar and project pages. */
export function CreateEventProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; defaults: CreateEventDefaults }>({
    open: false,
    defaults: {},
  });

  const value = useMemo<CreateEventContextValue>(
    () => ({ openCreateEvent: (defaults = {}) => setState({ open: true, defaults }) }),
    [],
  );

  return (
    <CreateEventContext value={value}>
      {children}
      <Dialog open={state.open} onOpenChange={(open) => setState((prev) => ({ ...prev, open }))}>
        <DialogContent
          aria-describedby={undefined}
          // The form focuses the title field itself once its option lists are ready.
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="top-1/2 max-h-[calc(100dvh-1.5rem)] w-[min(620px,calc(100vw-1.5rem))] -translate-y-1/2 overflow-y-auto p-4 sm:p-5"
        >
          {/* Mounted only while open: every opening starts with a fresh form. */}
          <CreateEventForm
            defaults={state.defaults}
            onCreated={() => setState((prev) => ({ ...prev, open: false }))}
          />
        </DialogContent>
      </Dialog>
    </CreateEventContext>
  );
}

export function useCreateEvent() {
  const context = use(CreateEventContext);
  if (!context) throw new Error("useCreateEvent must be used inside <CreateEventProvider>");
  return context;
}
