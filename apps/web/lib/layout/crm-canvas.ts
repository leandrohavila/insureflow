/**
 * Rotas cujo miolo do dashboard usa a superfície clara do CRM.
 * A navegação lateral é independente e vale para todo o shell.
 */
const CRM_CANVAS_EXCLUSIONS = ["/crm/follow-ups"] as const

/** Módulos comerciais top-level (fora de `/crm/*`) com canvas claro. */
const COMMERCIAL_CANVAS_PREFIXES = [
  "/cotacoes",
  "/propostas",
  "/apolices",
  "/renovacoes",
] as const

function matchesPrefix(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`)
}

export function isCrmCanvasPath(pathname: string) {
  const path = (pathname.split("?")[0] ?? pathname).replace(/\/+$/, "") || "/"

  if (path === "/") return true

  if (
    matchesPrefix(path, "/leads") ||
    matchesPrefix(path, "/clientes") ||
    matchesPrefix(path, "/questionarios") ||
    COMMERCIAL_CANVAS_PREFIXES.some((prefix) => matchesPrefix(path, prefix))
  ) {
    return true
  }

  if (path !== "/crm" && !path.startsWith("/crm/")) return false

  return !CRM_CANVAS_EXCLUSIONS.some((prefix) => matchesPrefix(path, prefix))
}
