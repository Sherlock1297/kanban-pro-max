/**
 * Generates `mock/db.json` for the json-server mock upstream.
 * Dates are relative to "now" so the demo data never goes stale.
 *
 *   bun mock/seed.ts               # (re)generate
 *   bun mock/seed.ts --if-missing  # only when db.json does not exist yet
 *
 * `mock/server.ts` imports `writeSeed` for "Settings → Reset demo data".
 */
import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { addDays, toIsoDate, zonedTimeToInstant } from "../src/shared/lib/date";

export const DB_PATH = join(import.meta.dirname, "db.json");

/** The whole demo workspace, relative to `now`. */
export function createSeed(now = new Date()) {
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000).toISOString();
  const day = (offset: number) => {
    const d = new Date(now);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  const users = [
    {
      id: "lin",
      name: "Lin Zhao",
      role: "Product Lead",
      team: "product",
      city: "London",
      timeZone: "Europe/London",
      status: "online",
      capacityHours: 32,
    },
    {
      id: "nia",
      name: "Nia Okoro",
      role: "Design Lead",
      team: "design",
      city: "Lagos",
      timeZone: "Africa/Lagos",
      status: "in_focus",
      capacityHours: 32,
    },
    {
      id: "elise",
      name: "Elise Marchand",
      role: "Product Designer",
      team: "design",
      city: "Lyon",
      timeZone: "Europe/Paris",
      status: "online",
      capacityHours: 36,
    },
    {
      id: "kwame",
      name: "Kwame Asante",
      role: "iOS Engineer",
      team: "engineering",
      city: "Accra",
      timeZone: "Africa/Accra",
      status: "in_meeting",
      capacityHours: 36,
    },
    {
      id: "peter",
      name: "Peter Lund",
      role: "Engineering Manager",
      team: "engineering",
      city: "Copenhagen",
      timeZone: "Europe/Copenhagen",
      status: "online",
      capacityHours: 28,
    },
    {
      id: "freya",
      name: "Freya Nilsen",
      role: "Brand Designer",
      team: "design",
      city: "Bergen",
      timeZone: "Europe/Oslo",
      status: "away",
      capacityHours: 32,
    },
    {
      id: "omar",
      name: "Omar Saleh",
      role: "Backend Engineer",
      team: "engineering",
      city: "Amman",
      timeZone: "Asia/Amman",
      status: "in_focus",
      capacityHours: 36,
    },
    {
      id: "haruto",
      name: "Haruto Sato",
      role: "Frontend Engineer",
      team: "engineering",
      city: "Tokyo",
      timeZone: "Asia/Tokyo",
      status: "online",
      capacityHours: 36,
    },
    {
      id: "ines",
      name: "Inés Duarte",
      role: "Marketing Lead",
      team: "marketing",
      city: "Lisbon",
      timeZone: "Europe/Lisbon",
      status: "in_meeting",
      capacityHours: 32,
    },
    {
      id: "vikram",
      name: "Vikram Nair",
      role: "Data Analyst",
      team: "product",
      city: "Bengaluru",
      timeZone: "Asia/Kolkata",
      status: "online",
      capacityHours: 32,
    },
    {
      id: "camila",
      name: "Camila Ortiz",
      role: "Content Strategist",
      team: "marketing",
      city: "Mexico City",
      timeZone: "America/Mexico_City",
      status: "away",
      capacityHours: 28,
    },
    {
      id: "malik",
      name: "Malik Johnson",
      role: "QA Engineer",
      team: "engineering",
      city: "Atlanta",
      timeZone: "America/New_York",
      status: "away",
      capacityHours: 36,
    },
  ].map((user) => ({ ...user, email: `${user.id}@pane.app` }));

  const projectList = [
    {
      id: "tide",
      name: "Tide mobile app",
      description:
        "The 3.0 rebuild of the Tide app: new home, offline sync and a calmer onboarding.",
      status: "in_progress",
      color: "blue",
      icon: "smartphone",
      pinned: true,
      leadId: "lin",
      memberIds: ["lin", "kwame", "haruto", "omar", "malik", "elise"],
      startDate: day(-45),
      dueDate: day(40),
    },
    {
      id: "orbit",
      name: "Orbit 2.0 launch",
      description:
        "Everything the public sees on launch day: site, film, press kit and the waitlist email.",
      status: "in_progress",
      color: "purple",
      icon: "rocket",
      pinned: true,
      leadId: "ines",
      memberIds: ["ines", "camila", "freya", "vikram", "lin"],
      startDate: day(-30),
      dueDate: day(12),
    },
    {
      id: "facet",
      name: "Facet design system",
      description: "One set of tokens, components and docs for every Pane surface, light and dark.",
      status: "in_progress",
      color: "pink",
      icon: "layout-grid",
      pinned: false,
      leadId: "nia",
      memberIds: ["nia", "elise", "haruto", "freya"],
      startDate: day(-60),
      dueDate: day(60),
    },
    {
      id: "sprout",
      name: "Sprout onboarding",
      description: "A first-week path that gets new teams to their first finished project.",
      status: "in_review",
      color: "green",
      icon: "leaf",
      pinned: false,
      leadId: "lin",
      memberIds: ["lin", "elise", "camila", "omar"],
      startDate: day(-40),
      dueDate: day(5),
    },
    {
      id: "q4-brand",
      name: "Q4 brand campaign",
      description:
        "Out-of-home and social for the winter season, built around “work you can see through”.",
      status: "planning",
      color: "orange",
      icon: "flame",
      pinned: false,
      leadId: "ines",
      memberIds: ["ines", "freya", "camila", "nia"],
      startDate: day(-5),
      dueDate: day(68),
    },
    {
      id: "northstar",
      name: "Northstar analytics",
      description: "One trusted metric per team and a weekly digest everyone actually opens.",
      status: "shipped",
      color: "teal",
      icon: "chart-column",
      pinned: false,
      leadId: "vikram",
      memberIds: ["vikram", "omar", "peter"],
      startDate: day(-70),
      dueDate: day(-12),
    },
  ];

  /** Milestones per project: [title, days from today, reached]. */
  const milestones: Record<string, [string, number, boolean][]> = {
    tide: [
      ["Design freeze", -24, true],
      ["Offline sync in beta", 6, false],
      ["Release candidate", 15, false],
    ],
    orbit: [
      ["Messaging locked", -14, true],
      ["Launch film final cut", 4, false],
      ["Press embargo lifts", 12, false],
    ],
    facet: [
      ["Token set v1", -6, true],
      ["Docs site live", 18, false],
    ],
    sprout: [
      ["Pilot teams picked", -8, true],
      ["Read-out to leadership", 5, false],
    ],
    "q4-brand": [
      ["Creative brief", 10, false],
      ["Campaign live", 60, false],
    ],
    northstar: [
      ["Metric definitions", -40, true],
      ["Weekly digest live", -12, true],
    ],
  };

  const projects = projectList.map((project) => ({
    ...project,
    milestones: (milestones[project.id] ?? []).map(([title, offset, done], i) => ({
      id: `${project.id}-m${i + 1}`,
      title,
      date: day(offset),
      done,
    })),
  }));

  const notifications = [
    {
      id: "n1",
      kind: "mention",
      actorId: "nia",
      subject: "Glass material tokens",
      read: false,
      createdAt: minutesAgo(25),
    },
    {
      id: "n2",
      kind: "review_request",
      actorId: "kwame",
      subject: "Accessibility audit: Dynamic Type",
      read: false,
      createdAt: minutesAgo(60),
    },
    {
      id: "n3",
      kind: "ready",
      actorId: "ines",
      subject: "Orbit launch film cut",
      read: false,
      createdAt: minutesAgo(180),
    },
    {
      id: "n4",
      kind: "event_moved",
      actorId: "peter",
      subject: "1:1",
      read: true,
      createdAt: minutesAgo(60 * 24),
    },
  ];

  /** "Now" moved back by whole days, keeping the time of day. */
  const daysAgo = (days: number, hour = 15) => {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - days);
    if (days > 0) d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  type SeedTask = {
    title: string;
    projectId: string;
    assigneeId: string;
    priority: "low" | "medium" | "high" | "urgent";
    /** Due date in days from today. */
    due: number;
    estimate: number;
    /** Subtasks; a leading "+" marks a finished one. */
    subtasks?: string[];
    /** Done tasks only: completed this many days ago. */
    completed?: number;
  };

  const open: Record<"todo" | "in_progress" | "in_review", SeedTask[]> = {
    todo: [
      {
        title: "Moodboard round one",
        projectId: "q4-brand",
        assigneeId: "camila",
        priority: "medium",
        due: 52,
        estimate: 8,
      },
      {
        title: "Media plan budget",
        projectId: "q4-brand",
        assigneeId: "ines",
        priority: "medium",
        due: 28,
        estimate: 4,
      },
      {
        title: "Agency shortlist",
        projectId: "q4-brand",
        assigneeId: "freya",
        priority: "medium",
        due: 47,
        estimate: 6,
        subtasks: ["+Collect portfolios", "Score against the brief", "Book intro calls"],
      },
      {
        title: "Campaign line options",
        projectId: "q4-brand",
        assigneeId: "camila",
        priority: "high",
        due: 33,
        estimate: 5,
      },
      {
        title: "Photography call sheet",
        projectId: "q4-brand",
        assigneeId: "freya",
        priority: "urgent",
        due: 3,
        estimate: 3,
      },
      {
        title: "Approve Orbit press kit",
        projectId: "orbit",
        assigneeId: "lin",
        priority: "urgent",
        due: 0,
        estimate: 1,
      },
      {
        title: "Reply to Facet token questions",
        projectId: "facet",
        assigneeId: "lin",
        priority: "medium",
        due: 0,
        estimate: 1,
      },
      {
        title: "Plan next sprint goals",
        projectId: "tide",
        assigneeId: "lin",
        priority: "medium",
        due: 0,
        estimate: 2,
      },
      {
        title: "Image cache eviction",
        projectId: "tide",
        assigneeId: "kwame",
        priority: "high",
        due: 0,
        estimate: 5,
      },
      {
        title: "Pull-to-refresh spring",
        projectId: "tide",
        assigneeId: "haruto",
        priority: "high",
        due: 0,
        estimate: 3,
      },
      {
        title: "Founder blog post",
        projectId: "orbit",
        assigneeId: "lin",
        priority: "high",
        due: 3,
        estimate: 4,
      },
      {
        title: "Launch-day run of show",
        projectId: "orbit",
        assigneeId: "ines",
        priority: "high",
        due: 5,
        estimate: 3,
      },
      {
        title: "Menu + context menu",
        projectId: "facet",
        assigneeId: "elise",
        priority: "medium",
        due: 23,
        estimate: 6,
      },
      {
        title: "Avatar stack",
        projectId: "facet",
        assigneeId: "haruto",
        priority: "low",
        due: 24,
        estimate: 2,
      },
    ],
    in_progress: [
      {
        title: "Creative brief draft",
        projectId: "q4-brand",
        assigneeId: "ines",
        priority: "medium",
        due: 22,
        estimate: 6,
        subtasks: ["+Audience insight", "+Key message", "Mandatories"],
      },
      {
        title: "Day-3 nudge email",
        projectId: "sprout",
        assigneeId: "camila",
        priority: "urgent",
        due: 2,
        estimate: 2,
      },
      {
        title: "Partner quotes sign-off",
        projectId: "orbit",
        assigneeId: "ines",
        priority: "high",
        due: 1,
        estimate: 2,
      },
      {
        title: "Motion guidelines page",
        projectId: "facet",
        assigneeId: "nia",
        priority: "medium",
        due: 6,
        estimate: 5,
      },
      {
        title: "Crash on cold launch in iOS 18",
        projectId: "tide",
        assigneeId: "kwame",
        priority: "medium",
        due: 4,
        estimate: 6,
        subtasks: ["+Reproduce on a device", "+Symbolicate the crash log", "Ship a hotfix build"],
      },
      {
        title: "Review Tide release checklist",
        projectId: "tide",
        assigneeId: "lin",
        priority: "high",
        due: 0,
        estimate: 2,
      },
      {
        title: "Write Sprout read-out summary",
        projectId: "sprout",
        assigneeId: "lin",
        priority: "high",
        due: 0,
        estimate: 3,
      },
      {
        title: "Waitlist email copy",
        projectId: "orbit",
        assigneeId: "camila",
        priority: "medium",
        due: 4,
        estimate: 3,
      },
      {
        title: "Token naming audit",
        projectId: "facet",
        assigneeId: "elise",
        priority: "medium",
        due: 8,
        estimate: 4,
      },
      {
        title: "Offline sync conflict UI",
        projectId: "tide",
        assigneeId: "haruto",
        priority: "medium",
        due: 11,
        estimate: 8,
      },
    ],
    in_review: [
      {
        title: "Invite flow friction log",
        projectId: "sprout",
        assigneeId: "lin",
        priority: "urgent",
        due: 0,
        estimate: 3,
      },
      {
        title: "Pricing page FAQ",
        projectId: "orbit",
        assigneeId: "camila",
        priority: "medium",
        due: 7,
        estimate: 2,
      },
      {
        title: "Product Hunt assets",
        projectId: "orbit",
        assigneeId: "freya",
        priority: "high",
        due: 2,
        estimate: 4,
        subtasks: ["+Gallery images", "+Maker comment", "Teaser video"],
      },
      {
        title: "Read-out deck",
        projectId: "sprout",
        assigneeId: "vikram",
        priority: "high",
        due: 0,
        estimate: 4,
        subtasks: ["+Activation chart", "+Interview quotes", "Next steps slide"],
      },
      {
        title: "Date picker",
        projectId: "facet",
        assigneeId: "haruto",
        priority: "medium",
        due: 9,
        estimate: 6,
      },
      {
        title: "Accessibility audit: Dynamic Type",
        projectId: "tide",
        assigneeId: "kwame",
        priority: "medium",
        due: 5,
        estimate: 5,
      },
      {
        title: "Glass material tokens",
        projectId: "facet",
        assigneeId: "nia",
        priority: "medium",
        due: 6,
        estimate: 4,
      },
      {
        title: "Orbit launch film cut",
        projectId: "orbit",
        assigneeId: "ines",
        priority: "high",
        due: 1,
        estimate: 3,
      },
    ],
  };

  const done: SeedTask[] = [
    {
      title: "Share sprint notes",
      projectId: "facet",
      assigneeId: "lin",
      priority: "medium",
      due: 0,
      estimate: 1,
      completed: 0,
    },
    {
      title: "Answer Kwame on the sync edge case",
      projectId: "tide",
      assigneeId: "lin",
      priority: "medium",
      due: 0,
      estimate: 1,
      completed: 0,
    },
    {
      title: "Haptics pass on the tab bar",
      projectId: "tide",
      assigneeId: "haruto",
      priority: "low",
      due: -1,
      estimate: 2,
      completed: 1,
    },
    {
      title: "Onboarding checklist copy",
      projectId: "sprout",
      assigneeId: "camila",
      priority: "medium",
      due: -1,
      estimate: 3,
      completed: 1,
    },
    {
      title: "Weekly digest template",
      projectId: "northstar",
      assigneeId: "vikram",
      priority: "medium",
      due: -1,
      estimate: 4,
      completed: 1,
    },
    {
      title: "Color contrast fixes",
      projectId: "facet",
      assigneeId: "elise",
      priority: "high",
      due: -1,
      estimate: 3,
      completed: 1,
    },
    {
      title: "Press list for launch",
      projectId: "orbit",
      assigneeId: "ines",
      priority: "medium",
      due: -1,
      estimate: 2,
      completed: 1,
    },
    {
      title: "Login rate limiting",
      projectId: "tide",
      assigneeId: "omar",
      priority: "high",
      due: -2,
      estimate: 5,
      completed: 2,
    },
    {
      title: "Activation funnel dashboard",
      projectId: "northstar",
      assigneeId: "vikram",
      priority: "medium",
      due: -2,
      estimate: 6,
      completed: 2,
    },
    {
      title: "Icon set v2",
      projectId: "facet",
      assigneeId: "freya",
      priority: "medium",
      due: -2,
      estimate: 8,
      completed: 2,
    },
    {
      title: "Teaser cut storyboard",
      projectId: "orbit",
      assigneeId: "freya",
      priority: "high",
      due: -2,
      estimate: 4,
      completed: 2,
    },
    {
      title: "Welcome email sequence",
      projectId: "sprout",
      assigneeId: "camila",
      priority: "medium",
      due: -2,
      estimate: 3,
      completed: 2,
    },
    {
      title: "Push notification settings",
      projectId: "tide",
      assigneeId: "kwame",
      priority: "medium",
      due: -3,
      estimate: 4,
      completed: 3,
    },
    {
      title: "Button states spec",
      projectId: "facet",
      assigneeId: "nia",
      priority: "medium",
      due: -3,
      estimate: 3,
      completed: 3,
    },
    {
      title: "Metric definitions doc",
      projectId: "northstar",
      assigneeId: "peter",
      priority: "low",
      due: -3,
      estimate: 2,
      completed: 3,
    },
    {
      title: "Out-of-home sizes list",
      projectId: "q4-brand",
      assigneeId: "freya",
      priority: "low",
      due: -3,
      estimate: 1,
      completed: 3,
    },
    {
      title: "Pricing page layout",
      projectId: "orbit",
      assigneeId: "elise",
      priority: "high",
      due: -3,
      estimate: 5,
      completed: 3,
    },
    {
      title: "Sync retry backoff",
      projectId: "tide",
      assigneeId: "omar",
      priority: "high",
      due: -3,
      estimate: 4,
      completed: 3,
    },
    {
      title: "Team invite modal",
      projectId: "sprout",
      assigneeId: "haruto",
      priority: "medium",
      due: -4,
      estimate: 4,
      completed: 4,
    },
    {
      title: "Beta tester survey",
      projectId: "tide",
      assigneeId: "malik",
      priority: "low",
      due: -4,
      estimate: 2,
      completed: 4,
    },
    {
      title: "Release notes 2.9",
      projectId: "tide",
      assigneeId: "malik",
      priority: "medium",
      due: -4,
      estimate: 1,
      completed: 4,
    },
    {
      title: "Spacing scale tokens",
      projectId: "facet",
      assigneeId: "nia",
      priority: "medium",
      due: -4,
      estimate: 3,
      completed: 4,
    },
    {
      title: "Customer quotes roundup",
      projectId: "orbit",
      assigneeId: "camila",
      priority: "medium",
      due: -4,
      estimate: 2,
      completed: 4,
    },
    {
      title: "Regression test pass",
      projectId: "tide",
      assigneeId: "malik",
      priority: "high",
      due: -4,
      estimate: 6,
      completed: 4,
    },
    {
      title: "Alerting for metric drops",
      projectId: "northstar",
      assigneeId: "omar",
      priority: "medium",
      due: -4,
      estimate: 5,
      completed: 4,
    },
    {
      title: "Build offline queue for edits",
      projectId: "tide",
      assigneeId: "omar",
      priority: "high",
      due: -9,
      estimate: 8,
      completed: 9,
      subtasks: ["+Queue storage", "+Replay on reconnect", "+Conflict markers"],
    },
    {
      title: "Profile screen empty states",
      projectId: "tide",
      assigneeId: "elise",
      priority: "medium",
      due: -10,
      estimate: 3,
      completed: 10,
      subtasks: ["+No photo", "+No activity", "+Offline"],
    },
    {
      title: "Data warehouse migration",
      projectId: "northstar",
      assigneeId: "omar",
      priority: "high",
      due: -11,
      estimate: 12,
      completed: 11,
    },
    {
      title: "Campaign kickoff deck",
      projectId: "q4-brand",
      assigneeId: "ines",
      priority: "medium",
      due: -12,
      estimate: 3,
      completed: 12,
    },
    {
      title: "Typography scale",
      projectId: "facet",
      assigneeId: "nia",
      priority: "medium",
      due: -13,
      estimate: 4,
      completed: 13,
    },
  ];

  const slug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const completedAt = (task: SeedTask, index: number) =>
    daysAgo(task.completed ?? 0, 9 + (index % 8));

  /**
   * Open tasks are listed newest first, so the board keeps the order above.
   * Done tasks are sorted by completion, so their creation is spread over the project's life
   * (the burn-up chart then grows like real work).
   */
  const createdAt = (task: SeedTask, index: number) => {
    if (task.completed === undefined) return minutesAgo(60 * 24 * 14 + index * 90);
    const project = projectList.find((item) => item.id === task.projectId);
    const start = Date.parse(project?.startDate ?? completedAt(task, index));
    const end = Date.parse(completedAt(task, index));
    const share = ((index * 37) % 80) / 100; // 0…0.79, deterministic
    return new Date(start + (end - start) * share).toISOString();
  };

  const toTask = (task: SeedTask, status: string, index: number) => {
    const id = slug(task.title);
    return {
      id,
      title: task.title,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      status,
      priority: task.priority,
      dueDate: day(task.due),
      estimateHours: task.estimate,
      subtasks: (task.subtasks ?? []).map((title, i) => ({
        id: `${id}-${i + 1}`,
        title: title.replace(/^\+/, ""),
        done: title.startsWith("+"),
      })),
      createdAt: createdAt(task, index),
      completedAt: task.completed === undefined ? null : completedAt(task, index),
    };
  };

  const tasks = [
    ...open.todo.map((task, i) => toTask(task, "todo", i)),
    ...open.in_progress.map((task, i) => toTask(task, "in_progress", i)),
    ...open.in_review.map((task, i) => toTask(task, "in_review", i)),
    ...done.map((task, i) => toTask(task, "done", i)),
  ];

  const comments = [
    ["moodboard-round-one", "ines", "Can we pair on this tomorrow?", 60 * 24],
    ["photography-call-sheet", "freya", "Studio is booked for Monday, 9:00.", 60 * 5],
    ["day-3-nudge-email", "camila", "Draft is in the doc, subject line still open.", 60 * 3],
    ["pricing-page-faq", "vikram", "Added the two questions from support.", 60 * 26],
  ].map(([taskId, authorId, text, ago], i) => ({
    id: `c${i + 1}`,
    taskId,
    authorId,
    text,
    createdAt: minutesAgo(ago as number),
  }));

  // Events are wall-clock times in the app time zone (Bun loads APP_TIME_ZONE from .env).
  const timeZone = process.env.APP_TIME_ZONE || "UTC";
  const localToday = toIsoDate(now, timeZone);

  type SeedEvent = {
    title: string;
    kind: "meeting" | "review" | "team" | "focus";
    /** Days from today. */
    day: number;
    /** Local start time, "HH:mm". */
    at: string;
    minutes: number;
    location?: string;
    /** Video call link (placeholder). */
    video?: boolean;
    projectId?: string;
    attendeeIds: string[];
  };

  const seedEvents: SeedEvent[] = [
    // Earlier this month
    {
      title: "Kickoff: Q4 campaign",
      kind: "meeting",
      day: -16,
      at: "10:00",
      minutes: 60,
      location: "Studio A",
      projectId: "q4-brand",
      attendeeIds: ["ines", "freya", "camila", "lin"],
    },
    {
      title: "Metrics review",
      kind: "review",
      day: -10,
      at: "15:00",
      minutes: 45,
      video: true,
      projectId: "northstar",
      attendeeIds: ["vikram", "peter", "lin"],
    },
    // This week
    {
      title: "Design critique",
      kind: "review",
      day: -3,
      at: "10:00",
      minutes: 60,
      location: "Studio A",
      projectId: "facet",
      attendeeIds: ["nia", "elise", "haruto", "lin"],
    },
    {
      title: "Customer call: Halvard",
      kind: "meeting",
      day: -2,
      at: "14:00",
      minutes: 45,
      video: true,
      projectId: "sprout",
      attendeeIds: ["camila", "lin"],
    },
    {
      title: "Retro",
      kind: "team",
      day: -1,
      at: "16:00",
      minutes: 45,
      location: "Huddle room",
      attendeeIds: ["peter", "kwame", "haruto", "omar", "lin"],
    },
    // Today
    {
      title: "Stand-up",
      kind: "meeting",
      day: 0,
      at: "09:30",
      minutes: 15,
      location: "Huddle room",
      attendeeIds: ["lin", "kwame", "haruto", "omar", "malik"],
    },
    {
      title: "Tide sync review",
      kind: "review",
      day: 0,
      at: "11:00",
      minutes: 45,
      video: true,
      projectId: "tide",
      attendeeIds: ["lin", "kwame", "haruto", "elise"],
    },
    {
      title: "Lunch & learn: glass materials",
      kind: "team",
      day: 0,
      at: "12:30",
      minutes: 60,
      location: "Kitchen",
      attendeeIds: ["lin", "nia", "elise", "freya", "camila"],
    },
    { title: "Deep work", kind: "focus", day: 0, at: "14:00", minutes: 90, attendeeIds: ["lin"] },
    {
      title: "Orbit launch film cut",
      kind: "review",
      day: 0,
      at: "16:00",
      minutes: 30,
      location: "Studio B",
      projectId: "orbit",
      attendeeIds: ["lin", "ines", "freya", "camila"],
    },
    // Coming up
    {
      title: "Stand-up",
      kind: "meeting",
      day: 3,
      at: "09:30",
      minutes: 15,
      location: "Huddle room",
      attendeeIds: ["lin", "kwame", "haruto", "omar", "malik"],
    },
    {
      title: "Design critique",
      kind: "review",
      day: 3,
      at: "10:00",
      minutes: 60,
      location: "Studio A",
      projectId: "facet",
      attendeeIds: ["nia", "elise", "haruto", "lin"],
    },
    {
      title: "1:1 Peter",
      kind: "meeting",
      day: 3,
      at: "15:00",
      minutes: 30,
      video: true,
      attendeeIds: ["peter", "lin"],
    },
    {
      title: "Stand-up",
      kind: "meeting",
      day: 4,
      at: "09:30",
      minutes: 15,
      location: "Huddle room",
      attendeeIds: ["lin", "kwame", "haruto", "omar", "malik"],
    },
    {
      title: "Offline sync demo",
      kind: "review",
      day: 4,
      at: "11:00",
      minutes: 45,
      video: true,
      projectId: "tide",
      attendeeIds: ["lin", "kwame", "omar"],
    },
    { title: "Deep work", kind: "focus", day: 4, at: "14:00", minutes: 120, attendeeIds: ["lin"] },
    {
      title: "Brand brief kickoff",
      kind: "meeting",
      day: 5,
      at: "10:00",
      minutes: 60,
      location: "Studio A",
      projectId: "q4-brand",
      attendeeIds: ["ines", "freya", "camila", "lin"],
    },
    {
      title: "Team lunch",
      kind: "team",
      day: 5,
      at: "12:30",
      minutes: 90,
      location: "Canteen",
      attendeeIds: ["lin", "nia", "elise", "kwame", "peter", "ines"],
    },
    {
      title: "Stand-up",
      kind: "meeting",
      day: 6,
      at: "09:30",
      minutes: 15,
      location: "Huddle room",
      attendeeIds: ["lin", "kwame", "haruto", "omar", "malik"],
    },
    {
      title: "Launch film final",
      kind: "review",
      day: 6,
      at: "15:00",
      minutes: 60,
      location: "Studio B",
      projectId: "orbit",
      attendeeIds: ["lin", "ines", "freya"],
    },
    {
      title: "Sprout read-out",
      kind: "review",
      day: 7,
      at: "11:00",
      minutes: 45,
      video: true,
      projectId: "sprout",
      attendeeIds: ["camila", "peter", "lin"],
    },
    {
      title: "Quarterly planning",
      kind: "meeting",
      day: 11,
      at: "10:00",
      minutes: 120,
      location: "Studio A",
      attendeeIds: ["lin", "peter", "nia", "ines", "vikram"],
    },
    {
      title: "Hiring panel",
      kind: "meeting",
      day: 12,
      at: "14:00",
      minutes: 60,
      video: true,
      attendeeIds: ["lin", "peter", "haruto"],
    },
    {
      title: "Pairing: sync engine",
      kind: "meeting",
      day: 3,
      at: "16:30",
      minutes: 45,
      video: true,
      projectId: "tide",
      attendeeIds: ["kwame", "haruto", "lin"],
    },
    {
      title: "Offline sync in beta",
      kind: "review",
      day: 10,
      at: "11:00",
      minutes: 30,
      video: true,
      projectId: "tide",
      attendeeIds: ["lin", "kwame", "haruto", "omar", "malik"],
    },
    {
      title: "Offsite",
      kind: "team",
      day: 14,
      at: "09:00",
      minutes: 480,
      location: "Lakeside lodge",
      attendeeIds: ["lin", "peter", "nia", "elise", "ines", "kwame", "freya", "vikram"],
    },
    {
      title: "Press embargo lifts",
      kind: "review",
      day: 18,
      at: "08:00",
      minutes: 30,
      video: true,
      projectId: "orbit",
      attendeeIds: ["ines"],
    },
    {
      title: "TestFlight 500",
      kind: "review",
      day: 21,
      at: "10:00",
      minutes: 30,
      video: true,
      projectId: "tide",
      attendeeIds: ["lin", "kwame", "omar"],
    },
  ];

  const events = seedEvents
    .map((event) => {
      const date = addDays(localToday, event.day);
      const id = `${slug(event.title)}-${date}`;
      return {
        id,
        title: event.title,
        kind: event.kind,
        startsAt: zonedTimeToInstant(date, event.at, timeZone),
        durationMinutes: event.minutes,
        location: event.location ?? null,
        url: event.video ? `https://meet.example.com/${id}` : null,
        projectId: event.projectId ?? null,
        attendeeIds: event.attendeeIds,
      };
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  /** Deterministic 0…1 noise, so every seed produces the same history. */
  const noise = (key: string) => {
    let hash = 2166136261;
    for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return ((hash >>> 0) % 10_000) / 10_000;
  };

  const SESSION_LENGTHS = [25, 25, 40, 50];
  const SESSION_STARTS = ["09:30", "11:15", "14:00", "16:00"];

  // The team's focus history on weekdays over the last ~200 days (Insights → Focus).
  const teamFocusSessions = users.flatMap((user) =>
    Array.from({ length: 200 }, (_, index) => addDays(localToday, -(index + 1))).flatMap((date) => {
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
      if (weekday === 0 || weekday === 6) return [];
      const count = Math.floor(noise(`${user.id}:${date}`) * 3); // 0–2 sessions a day
      return Array.from({ length: count }, (_, n) => ({
        id: `f-${user.id}-${date}-${n + 1}`,
        userId: user.id,
        taskId: null,
        startedAt: zonedTimeToInstant(date, SESSION_STARTS[n * 2], timeZone),
        minutes:
          SESSION_LENGTHS[Math.floor(noise(`${user.id}:${date}:${n}`) * SESSION_LENGTHS.length)],
      }));
    }),
  );

  // Lin's two sessions earlier today (1.1 h in total), then the team's history.
  const focusSessions = [
    {
      id: "f1",
      userId: "lin",
      taskId: "plan-next-sprint-goals",
      startedAt: minutesAgo(160),
      minutes: 40,
    },
    { id: "f2", userId: "lin", taskId: null, startedAt: minutesAgo(70), minutes: 25 },
    ...teamFocusSessions,
  ].sort((a, b) => a.startedAt.localeCompare(b.startedAt));

  const db = {
    // Stand-in for authentication: the mock upstream "knows" who is signed in.
    session: { userId: "lin" },
    users,
    projects,
    tasks,
    comments,
    notifications,
    events,
    focusSessions,
    invites: [],
    notificationSettings: users.map((user) => ({
      id: user.id,
      mentions: true,
      dueDates: true,
      meetings: true,
      dailyDigest: false,
      focusFinished: true,
    })),
    // Lets the mock server tell when json-server has picked up a fresh seed.
    meta: { seededAt: now.toISOString() },
  };

  return db;
}

export function writeSeed(path = DB_PATH) {
  const db = createSeed();
  writeFileSync(path, `${JSON.stringify(db, null, 2)}\n`);
  return db;
}

// Run as a script (`bun mock/seed.ts`), not imported by the mock server.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!(process.argv.includes("--if-missing") && existsSync(DB_PATH))) {
    writeSeed();
    console.log(`Seeded ${DB_PATH}`);
  }
}
