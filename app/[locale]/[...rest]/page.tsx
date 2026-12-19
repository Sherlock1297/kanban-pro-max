import { notFound } from "next/navigation";

// Unknown paths inside a locale render the localized `not-found.tsx`.
export default function CatchAllPage() {
  notFound();
}
