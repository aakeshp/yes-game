// Game codes only ever contain A-Z and 0-9. Codes copied from chat or email can pick up spaces or invisible
// characters, which look right on screen but never match, so strip everything else before using a code.
export function normalizeGameCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
