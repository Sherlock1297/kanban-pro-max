"use client";

import { useCallback } from "react";

import { useUrlState } from "@/shared/lib";

/** Query parameter of the person shown in the profile drawer: `/team?person=<id>`. */
export const OPEN_PERSON_PARAM = "person";

export function useOpenPerson() {
  const [searchParams, setSearchParams] = useUrlState();

  const openPerson = useCallback(
    (userId: string) => setSearchParams({ [OPEN_PERSON_PARAM]: userId }),
    [setSearchParams],
  );
  const closePerson = useCallback(
    () => setSearchParams({ [OPEN_PERSON_PARAM]: null }),
    [setSearchParams],
  );

  return { openPersonId: searchParams.get(OPEN_PERSON_PARAM), openPerson, closePerson };
}
