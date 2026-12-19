/** Color tones shared by projects, priorities, statuses and avatars. */
export const TONES = ["blue", "purple", "pink", "green", "orange", "teal", "red", "gray"] as const;
export type Tone = (typeof TONES)[number];

// Full class names (not template strings) so Tailwind can detect them.
export const toneDot: Record<Tone, string> = {
  blue: "bg-blue",
  purple: "bg-purple",
  pink: "bg-pink",
  green: "bg-green",
  orange: "bg-orange",
  teal: "bg-teal",
  red: "bg-red",
  gray: "bg-gray",
};

export const toneSoft: Record<Tone, string> = {
  blue: "bg-blue-soft text-blue-ink",
  purple: "bg-purple-soft text-purple-ink",
  pink: "bg-pink-soft text-pink-ink",
  green: "bg-green-soft text-green-ink",
  orange: "bg-orange-soft text-orange-ink",
  teal: "bg-teal-soft text-teal-ink",
  red: "bg-red-soft text-red-ink",
  gray: "bg-gray-soft text-gray-ink",
};

export const toneText: Record<Tone, string> = {
  blue: "text-blue",
  purple: "text-purple",
  pink: "text-pink",
  green: "text-green",
  orange: "text-orange",
  teal: "text-teal",
  red: "text-red",
  gray: "text-gray",
};
