import type { LoadedSkill } from "../../features/opencode-skill-loader/types"
import { matchesTriggers } from "./match-triggers"

export interface SkillFilter {
  updateFromMessage: (skills: LoadedSkill[], userMessage: string) => boolean
  filterVisible: (skills: LoadedSkill[]) => LoadedSkill[]
}

export function createSkillFilter(): SkillFilter {
  const activated = new Set<string>()

  function updateFromMessage(skills: LoadedSkill[], userMessage: string): boolean {
    let anyNew = false
    for (const skill of skills) {
      if (skill.triggers?.length && !activated.has(skill.name)) {
        if (matchesTriggers(skill.triggers, userMessage)) {
          activated.add(skill.name)
          anyNew = true
        }
      }
    }
    return anyNew
  }

  function filterVisible(skills: LoadedSkill[]): LoadedSkill[] {
    return skills.filter(skill => {
      if (!skill.triggers?.length) return true
      if (skill.autoLoad) return true
      return activated.has(skill.name)
    })
  }

  return { updateFromMessage, filterVisible }
}
