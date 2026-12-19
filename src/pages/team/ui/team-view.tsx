"use client";

import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo } from "react";

import { PersonDrawer } from "@/widgets/person-drawer";
import { TaskDrawer } from "@/widgets/task-drawer";
import { InviteButton } from "@/features/team-invite";
import { getWorkload, taskQueries } from "@/entities/task";
import { TEAMS, type Team, isAvailable, useOpenPerson, userQueries } from "@/entities/user";
import { useUrlState } from "@/shared/lib";
import { PageHeader, SegmentedControl, StatTile } from "@/shared/ui";

import { MemberCard } from "./member-card";

const FILTERS = ["all", ...TEAMS] as const;
type TeamFilter = (typeof FILTERS)[number];
const isTeam = (value: string | null): value is Team => TEAMS.some((team) => team === value);

export function TeamView() {
  const t = useTranslations("Team");
  const tTeam = useTranslations("User.team");
  const format = useFormatter();
  const [searchParams, setSearchParams] = useUrlState();
  const { openPerson } = useOpenPerson();

  const teamParam = searchParams.get("team");
  const filter: TeamFilter = isTeam(teamParam) ? teamParam : "all";

  const { data: users = [] } = useQuery(userQueries.list());
  const { data: me } = useQuery(userQueries.me());
  const { data: tasks = [] } = useQuery(taskQueries.list());
  const workloadOf = useMemo(() => getWorkload(tasks), [tasks]);

  const teams = new Set(users.map((user) => user.team)).size;
  const available = users.filter(isAvailable).length;
  const inFocus = users.filter((user) => user.status === "in_focus").length;
  const averageLoad = users.length
    ? users.reduce(
        (sum, user) =>
          sum + (user.capacityHours ? workloadOf(user.id).hours / user.capacityHours : 0),
        0,
      ) / users.length
    : 0;
  // Me first, then everyone else in the order of the directory.
  const visible = users
    .filter((user) => filter === "all" || user.team === filter)
    .sort((a, b) => Number(b.id === me?.id) - Number(a.id === me?.id));

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle", { people: users.length, teams })} />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
        <div className="grid grid-cols-3 gap-3 xl:flex-1">
          <StatTile
            label={t("stats.online")}
            value={
              <>
                {available}
                <span className="text-base font-medium text-fg-muted"> / {users.length}</span>
              </>
            }
          />
          <StatTile label={t("stats.inFocus")} value={inFocus} />
          <StatTile
            label={t("stats.averageLoad")}
            value={format.number(averageLoad, { style: "percent", maximumFractionDigits: 0 })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 xl:gap-4">
          <SegmentedControl
            aria-label={t("filter")}
            value={filter}
            onValueChange={(next) => setSearchParams({ team: next === "all" ? null : next })}
            options={FILTERS.map((value) => ({
              value,
              label: value === "all" ? t("all") : tTeam(value),
            }))}
          />
          <InviteButton />
        </div>
      </div>

      {me && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((user) => (
            <li key={user.id} className="flex flex-col *:flex-1">
              <MemberCard
                user={user}
                me={me}
                workload={workloadOf(user.id)}
                onOpenProfile={openPerson}
              />
            </li>
          ))}
        </ul>
      )}

      <PersonDrawer />
      <TaskDrawer />
    </>
  );
}
