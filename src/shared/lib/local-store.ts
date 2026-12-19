"use client";

import { useSyncExternalStore } from "react";
import type { z } from "zod";

type LocalStoreOptions<T> = {
  key: string;
  schema: z.ZodType<T>;
  /** Used on the server, before hydration and whenever the stored value is missing or invalid. */
  fallback: T;
};

export type LocalStore<T> = {
  get: () => T;
  set: (update: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
  /** The current value; the fallback during SSR, the stored value right after hydration. */
  useValue: () => T;
};

/**
 * A value kept in localStorage and validated with a zod schema. Every open tab sees the
 * same value: the `storage` event keeps them in step. Falls back to memory when storage
 * is unavailable (e.g. blocked by the browser).
 */
export function createLocalStore<T>({
  key,
  schema,
  fallback,
}: LocalStoreOptions<T>): LocalStore<T> {
  let memoryValue: string | null = null;
  let cachedRaw: string | null | undefined;
  let cachedValue = fallback;
  const listeners = new Set<() => void>();

  const readRaw = () => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryValue;
    }
  };

  const parse = (raw: string | null): T => {
    if (!raw) return fallback;
    try {
      const result = schema.safeParse(JSON.parse(raw));
      return result.success ? result.data : fallback;
    } catch {
      return fallback;
    }
  };

  /** The same object until the stored value changes (required by useSyncExternalStore). */
  const get = () => {
    const raw = readRaw();
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedValue = parse(raw);
    }
    return cachedValue;
  };

  const set: LocalStore<T>["set"] = (update) => {
    const next = typeof update === "function" ? (update as (current: T) => T)(get()) : update;
    const raw = JSON.stringify(next);
    memoryValue = raw;
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      // Keep the in-memory value.
    }
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  const getServerSnapshot = () => fallback;

  return {
    get,
    set,
    subscribe,
    useValue: () => useSyncExternalStore(subscribe, get, getServerSnapshot),
  };
}
