// Random ids from getRandomValues (never crypto.randomUUID: AGENTS.md rule, older phones lack it).
export const newId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
