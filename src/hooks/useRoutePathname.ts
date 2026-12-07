"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import { segmentsToPathname } from "@/lib/route-pathname";

// Pathname of the rendered route tree, not the address bar.
// Use for render output to avoid hydration mismatches.
export default function useRoutePathname(): string {
  const segments = useSelectedLayoutSegments();
  return segmentsToPathname(segments);
}
