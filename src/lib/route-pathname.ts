// Builds a pathname from the rendered route tree (useSelectedLayoutSegments).
// Server HTML and hydration share the same tree, so this matches on both sides
// even when the address bar differs (static _not-found.html, same-document history moves).
// No React/Next imports so tests can load it directly.

// Value Next uses for the root not-found tree (UNDERSCORE_NOT_FOUND_ROUTE).
const NOT_FOUND_SEGMENT = "/_not-found";

// Returned for the not-found tree. Matches no page-specific branch.
export const NOT_FOUND_ROUTE_PATHNAME = "/_not-found";

const PAGE_SEGMENT_KEY = "__PAGE__";
const DEFAULT_SEGMENT_KEY = "__DEFAULT__";

const isGroupSegment = (segment: string) =>
  segment.startsWith("(") && segment.endsWith(")");

export function segmentsToPathname(
  segments: readonly string[] | null | undefined
): string {
  if (!segments) return "/";

  const parts: string[] = [];
  for (const segment of segments) {
    if (segment === NOT_FOUND_SEGMENT || segment === "_not-found") {
      return NOT_FOUND_ROUTE_PATHNAME;
    }
    if (segment.startsWith(PAGE_SEGMENT_KEY)) break;
    if (!segment || segment === DEFAULT_SEGMENT_KEY || isGroupSegment(segment)) {
      continue;
    }
    parts.push(segment);
  }

  return `/${parts.join("/")}`;
}
