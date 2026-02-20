import { describe, it, expect } from "bun:test"
import { createSkillFilter } from "./filter-skills"
import type { LoadedSkill } from "../../features/opencode-skill-loader/types"

function makeSkill(name: string, opts: { triggers?: string[]; autoLoad?: boolean } = {}): LoadedSkill {
  return {
    name,
    definition: { name, description: `Skill ${name}`, template: "" },
    scope: "opencode-project",
    triggers: opts.triggers,
    autoLoad: opts.autoLoad,
  }
}

describe("createSkillFilter - filterVisible", () => {
  it("shows skills with no triggers (backward compat)", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("plain"), makeSkill("also-plain")]
    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["plain", "also-plain"])
  })

  it("hides triggered skills when no message matched", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("plain"), makeSkill("triggered", { triggers: ["inmoquant"] })]
    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["plain"])
  })

  it("shows autoLoad skill even when not triggered", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("always-on", { triggers: ["foo"], autoLoad: true })]
    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["always-on"])
  })
})

describe("createSkillFilter - updateFromMessage + filterVisible", () => {
  it("activates triggered skill when message matches", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("plain"), makeSkill("inmoquant-review", { triggers: ["inmoquant"] })]

    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["plain"])

    filter.updateFromMessage(skills, "Review INMOQUANT rent payments")
    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["plain", "inmoquant-review"])
  })

  it("returns true from updateFromMessage when new skill activates", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("triggered", { triggers: ["trigger"] })]
    expect(filter.updateFromMessage(skills, "use trigger now")).toBe(true)
  })

  it("returns false from updateFromMessage when no new activations", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("triggered", { triggers: ["inmoquant"] })]
    expect(filter.updateFromMessage(skills, "unrelated message")).toBe(false)
  })

  it("once activated, skill stays visible for subsequent calls", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("triggered", { triggers: ["keyword"] })]

    filter.updateFromMessage(skills, "use keyword here")
    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["triggered"])

    filter.updateFromMessage(skills, "unrelated follow-up message")
    expect(filter.filterVisible(skills).map(s => s.name)).toEqual(["triggered"])
  })

  it("does not double-count activations for same skill", () => {
    const filter = createSkillFilter()
    const skills = [makeSkill("triggered", { triggers: ["kw"] })]

    const first = filter.updateFromMessage(skills, "use kw now")
    const second = filter.updateFromMessage(skills, "kw again")

    expect(first).toBe(true)
    expect(second).toBe(false)
  })
})
