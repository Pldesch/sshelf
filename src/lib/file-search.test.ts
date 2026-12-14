import { describe, expect, it } from "vitest"
import {
  matchNames,
  matchPathPrefix,
  mergeSearchResults,
  workspacePathFromQuery,
} from "./file-search"
import type { SearchResult } from "./file-search"

const ROOT = "/home/ubuntu"

const paths = (results: Array<SearchResult>) => results.map((r) => r.path)

describe("workspacePathFromQuery", () => {
  it("strips the workspace root from a copied path", () => {
    expect(workspacePathFromQuery("/home/ubuntu/docs/Plan A.md", ROOT)).toBe(
      "docs/Plan A.md"
    )
  })

  it("tolerates whitespace, quotes, and a trailing slash", () => {
    expect(workspacePathFromQuery("  '/home/ubuntu/docs/' ", ROOT)).toBe("docs")
    expect(workspacePathFromQuery('"/home/ubuntu/a.md"', ROOT)).toBe("a.md")
  })

  it("accepts a root configured with a trailing slash", () => {
    expect(workspacePathFromQuery("/home/ubuntu//a.md", "/home/ubuntu/")).toBe(
      "a.md"
    )
  })

  it("ignores anything that is not a path inside the workspace", () => {
    expect(workspacePathFromQuery("plan", ROOT)).toBeNull()
    expect(workspacePathFromQuery("docs/plan.md", ROOT)).toBeNull()
    expect(workspacePathFromQuery("/etc/passwd", ROOT)).toBeNull()
    expect(workspacePathFromQuery("/home/ubuntu2/a.md", ROOT)).toBeNull()
    expect(workspacePathFromQuery("/home/ubuntu/", ROOT)).toBeNull()
    expect(workspacePathFromQuery("/home/ubuntu/../x", ROOT)).toBeNull()
    expect(workspacePathFromQuery("/home/ubuntu/a.md", "")).toBeNull()
  })
})

describe("matchNames", () => {
  it("ranks exact names, then prefixes, then substrings", () => {
    const index = ["my-plan.md", "plan.md", "a/b/c/plan/", "x.md"]
    const results = matchNames(index, "Plan")
    expect(paths(results)).toEqual(["a/b/c/plan", "plan.md", "my-plan.md"])
    expect(results[0].type).toBe("dir")
  })

  it("does not match on parent folders unless the query has a slash", () => {
    const index = ["docs/", "docs/plan.md", "old/docs/plan.md"]
    expect(paths(matchNames(index, "docs"))).toEqual(["docs"])
    expect(paths(matchNames(index, "docs/plan.md"))).toEqual([
      "docs/plan.md",
      "old/docs/plan.md",
    ])
  })

  it("caps the number of results", () => {
    const index = Array.from({ length: 80 }, (_, i) => `note-${i}.md`)
    expect(matchNames(index, "note")).toHaveLength(50)
    expect(matchNames(index, "note", Infinity)).toHaveLength(80)
  })

  it("returns nothing for a blank query", () => {
    expect(matchNames(["a.md"], "  ")).toEqual([])
  })
})

describe("matchPathPrefix", () => {
  it("puts the exact entry first and never matches mid-path", () => {
    const index = ["old/docs/a.md", "docs/a.md.bak", "docs/a.md"]
    expect(paths(matchPathPrefix(index, "docs/a.md"))).toEqual([
      "docs/a.md",
      "docs/a.md.bak",
    ])
  })
})

describe("mergeSearchResults", () => {
  it("lists content matches after names, without repeating a file", () => {
    const name: SearchResult = {
      path: "plan.md",
      type: "file",
      matchedBy: "name",
    }
    const content = (path: string): SearchResult => ({
      path,
      type: "file",
      matchedBy: "content",
      snippet: "the plan",
    })
    const merged = mergeSearchResults(
      [name],
      [content("plan.md"), content("a/notes.md")]
    )
    expect(merged).toEqual([name, content("a/notes.md")])
  })
})
