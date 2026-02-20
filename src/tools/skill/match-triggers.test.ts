import { describe, it, expect } from "bun:test"
import { matchesTriggers } from "./match-triggers"

describe("matchesTriggers", () => {
  it("returns false for empty triggers", () => {
    expect(matchesTriggers([], "hello world")).toBe(false)
  })

  it("returns false for empty message", () => {
    expect(matchesTriggers(["foo"], "")).toBe(false)
  })

  it("matches case-insensitively", () => {
    expect(matchesTriggers(["inmoquant"], "Review INMOQUANT accounts")).toBe(true)
  })

  it("matches partial words", () => {
    expect(matchesTriggers(["xo"], "check xo backups")).toBe(true)
  })

  it("returns false when no trigger matches", () => {
    expect(matchesTriggers(["inmoquant", "noelia"], "check my email")).toBe(false)
  })

  it("matches when any trigger in list matches", () => {
    expect(matchesTriggers(["foo", "bar", "inmoquant"], "review inmoquant rent")).toBe(true)
  })

  it("matches trigger that appears mid-word", () => {
    expect(matchesTriggers(["rent"], "checking rental payments")).toBe(true)
  })
})
