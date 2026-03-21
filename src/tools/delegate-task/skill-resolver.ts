import type { GitMasterConfig, BrowserAutomationProvider } from "../../config/schema"
import { resolveMultipleSkillsAsync } from "../../features/opencode-skill-loader/skill-content"
import { discoverSkills, discoverPoolSkills } from "../../features/opencode-skill-loader"
import { extractSkillTemplate } from "../../features/opencode-skill-loader/skill-content"

export async function resolveSkillContent(
  skills: string[],
  options: { gitMasterConfig?: GitMasterConfig; browserProvider?: BrowserAutomationProvider, disabledSkills?: Set<string>, directory?: string }
): Promise<{ content: string | undefined; contents: string[]; error: string | null }> {
  if (skills.length === 0) {
    return { content: undefined, contents: [], error: null }
  }

  const { resolved, notFound } = await resolveMultipleSkillsAsync(skills, options)

  // Fallback: check .claude/skills-pool/ for skills not found in scanned paths
  if (notFound.length > 0) {
    const poolSkills = await discoverPoolSkills(options?.directory)
    const poolMap = new Map(poolSkills.map(s => [s.name, s]))
    const stillNotFound: string[] = []

    for (const name of notFound) {
      const poolSkill = poolMap.get(name)
      if (poolSkill) {
        const template = await extractSkillTemplate(poolSkill)
        resolved.set(name, template)
      } else {
        stillNotFound.push(name)
      }
    }

    if (stillNotFound.length > 0) {
      const allSkills = await discoverSkills({ includeClaudeCodePaths: true, directory: options?.directory })
      const available = [
        ...allSkills.map(s => s.name),
        ...poolSkills.map(s => `${s.name} (pool)`),
      ].join(", ")
      return { content: undefined, contents: [], error: `Skills not found: ${stillNotFound.join(", ")}. Available: ${available}` }
    }
  }

  const contents = Array.from(resolved.values())
  return { content: contents.join("\n\n"), contents, error: null }
}
