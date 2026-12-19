"use client";

import { type ReactNode, createContext, use, useMemo, useState } from "react";

import { useRouter } from "@/shared/i18n";
import { Dialog, DialogContent } from "@/shared/ui";

import { CreateProjectForm } from "../ui/create-project-form";

type CreateProjectContextValue = { openCreateProject: () => void };

const CreateProjectContext = createContext<CreateProjectContextValue | null>(null);

/** One "New project" dialog for the whole app: the + menu and the Projects page. */
export function CreateProjectProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const value = useMemo(() => ({ openCreateProject: () => setOpen(true) }), []);

  return (
    <CreateProjectContext value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-describedby={undefined}
          // The form focuses the name field itself once its option lists are ready.
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="top-1/2 max-h-[calc(100dvh-1.5rem)] w-[min(580px,calc(100vw-1.5rem))] -translate-y-1/2 overflow-y-auto p-4 sm:p-5"
        >
          <CreateProjectForm
            onCreated={(project) => {
              setOpen(false);
              router.push(`/projects/${encodeURIComponent(project.id)}`);
            }}
          />
        </DialogContent>
      </Dialog>
    </CreateProjectContext>
  );
}

export function useCreateProject() {
  const context = use(CreateProjectContext);
  if (!context) throw new Error("useCreateProject must be used inside <CreateProjectProvider>");
  return context;
}
