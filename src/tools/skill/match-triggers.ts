export function matchesTriggers(triggers: string[], userMessage: string): boolean {
  if (!triggers.length || !userMessage) return false
  const lower = userMessage.toLowerCase()
  return triggers.some(trigger => lower.includes(trigger.toLowerCase()))
}
