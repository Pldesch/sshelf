/**
 * Matching and ranking for file search. Names are matched against an index of
 * every searchable path, held in memory so the quick-open palette can answer
 * each keystroke without a trip to the server.
 */

/** Every searchable path relative to the workspace root; folders end in "/". */
export type SearchIndex = Array<string>

export interface SearchResult {
  path: string
  type: "dir" | "file"
  matchedBy: "name" | "content"
  /** For content matches: the matching line, trimmed to context around the hit. */
  snippet?: string
}

/** Enough rows to scroll through; past this, typing more is quicker. */
const PALETTE_RESULT_LIMIT = 50

/**
 * The workspace-relative path when `query` is an absolute path inside the
 * workspace — what "Copy path" puts on the clipboard — or null otherwise.
 * Tolerates the quotes and trailing slash that paths pick up on the way.
 */
export function workspacePathFromQuery(
  query: string,
  root: string
): string | null {
  const text = query.trim().replace(/^(["'`])(.*)\1$/, "$2")
  const prefix = `${root.replace(/\/+$/, "")}/`
  if (!root || !text.startsWith(prefix)) return null
  const path = text.slice(prefix.length).replace(/^\/+|\/+$/g, "")
  return path && !path.split("/").includes("..") ? path : null
}

/**
 * Entries whose name contains `query`, best match first. A query containing a
 * slash is matched against the whole path instead, so "docs/plan" works too.
 */
export function matchNames(
  index: SearchIndex,
  query: string,
  limit = PALETTE_RESULT_LIMIT
): Array<SearchResult> {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const byPath = needle.includes("/")

  const matches: Array<{ result: SearchResult; rank: number }> = []
  for (const entry of index) {
    const result = resultFromEntry(entry)
    const path = result.path.toLowerCase()
    const subject = byPath
      ? entry.toLowerCase()
      : path.slice(path.lastIndexOf("/") + 1)
    if (!subject.includes(needle)) continue
    // An exact name beats a prefix beats a loose substring, so the page whose
    // name was typed lands at the top.
    const rank =
      subject === needle || path === needle
        ? 0
        : subject.startsWith(needle)
          ? 1
          : 2
    matches.push({ result, rank })
  }
  return matches
    .sort((a, b) => a.rank - b.rank || comparePaths(a.result, b.result))
    .slice(0, limit)
    .map((match) => match.result)
}

/** Entries at or below `path`, which is anchored at the root: the exact entry
 * comes first, then whatever its path is the beginning of. */
export function matchPathPrefix(
  index: SearchIndex,
  path: string,
  limit = PALETTE_RESULT_LIMIT
): Array<SearchResult> {
  return index
    .filter((entry) => entry.startsWith(path))
    .map(resultFromEntry)
    .sort(comparePaths)
    .slice(0, limit)
}

/** Name matches first, then content matches for files not already listed. */
export function mergeSearchResults(
  names: Array<SearchResult>,
  contents: Array<SearchResult>
): Array<SearchResult> {
  const listed = new Set(names.map((result) => result.path))
  return [
    ...names,
    ...contents.filter((result) => !listed.has(result.path)).sort(comparePaths),
  ]
}

function resultFromEntry(entry: string): SearchResult {
  const isDir = entry.endsWith("/")
  return {
    path: isDir ? entry.slice(0, -1) : entry,
    type: isDir ? "dir" : "file",
    matchedBy: "name",
  }
}

/** Shorter paths usually mean shallower, more relevant "pages". */
function comparePaths(a: SearchResult, b: SearchResult): number {
  return a.path.length - b.path.length || a.path.localeCompare(b.path)
}
