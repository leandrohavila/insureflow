export type AgendaColumnId = "overdue" | "today" | "upcoming" | "future"

export const AGENDA_COLUMNS: { id: AgendaColumnId; label: string; hint: string }[] = [
  { id: "overdue", label: "Atrasadas", hint: "Antes de hoje" },
  { id: "today", label: "Hoje", hint: "Vencem hoje" },
  { id: "upcoming", label: "Próximos dias", hint: "Próximos 7 dias" },
  { id: "future", label: "Futuras", hint: "Após 7 dias" },
]

export const AGENDA_BOARD_LIMIT = 200

export function startOfLocalDay(date: Date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

/** Coluna pelo vencimento no fuso local de quem vê a tela. O status não entra na conta. */
export function agendaColumn(at: Date, now: Date): AgendaColumnId {
  const startToday = startOfLocalDay(now)
  const startTomorrow = new Date(startToday)
  startTomorrow.setDate(startTomorrow.getDate() + 1)
  const endOfSeventhDay = new Date(startToday)
  endOfSeventhDay.setDate(endOfSeventhDay.getDate() + 7)
  endOfSeventhDay.setHours(23, 59, 59, 999)

  if (at < startToday) return "overdue"
  if (at < startTomorrow) return "today"
  if (at <= endOfSeventhDay) return "upcoming"
  return "future"
}

export function groupAgendaByDeadline<T extends { at: string }>(items: T[], now: Date) {
  const columns: Record<AgendaColumnId, T[]> = {
    overdue: [],
    today: [],
    upcoming: [],
    future: [],
  }
  for (const item of items) {
    const at = new Date(item.at)
    if (Number.isNaN(at.getTime())) continue
    columns[agendaColumn(at, now)].push(item)
  }
  for (const list of Object.values(columns)) {
    list.sort((a, b) => a.at.localeCompare(b.at))
  }
  return columns
}

export function matchesDueRange(at: Date, from: string, to: string) {
  const day = startOfLocalDay(at).getTime()
  if (from) {
    const start = new Date(`${from}T00:00:00`)
    if (Number.isNaN(start.getTime()) || day < startOfLocalDay(start).getTime()) return false
  }
  if (to) {
    const end = new Date(`${to}T00:00:00`)
    if (Number.isNaN(end.getTime()) || day > startOfLocalDay(end).getTime()) return false
  }
  return true
}
