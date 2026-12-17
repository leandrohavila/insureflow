import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { agendaColumn, groupAgendaByDeadline } from "./agenda-board"

const now = new Date(2026, 11, 16, 15, 0, 0)

describe("colunas da agenda por prazo", () => {
  it("separa atraso, hoje, os 7 dias seguintes e o que vem depois", () => {
    assert.equal(agendaColumn(new Date(2026, 11, 10, 9, 0, 0), now), "overdue")
    assert.equal(agendaColumn(new Date(2026, 11, 16, 0, 0, 0), now), "today")
    assert.equal(agendaColumn(new Date(2026, 11, 16, 23, 0, 0), now), "today")
    assert.equal(agendaColumn(new Date(2026, 11, 17, 8, 0, 0), now), "upcoming")
    assert.equal(agendaColumn(new Date(2026, 11, 23, 18, 0, 0), now), "upcoming")
    assert.equal(agendaColumn(new Date(2026, 11, 24, 0, 0, 0), now), "future")
  })

  it("ordena atraso pelo mais antigo e as demais pelo vencimento mais próximo", () => {
    const grouped = groupAgendaByDeadline(
      [
        { id: "late-recent", at: new Date(2026, 11, 15, 12, 0, 0).toISOString() },
        { id: "late-old", at: new Date(2026, 10, 1, 8, 0, 0).toISOString() },
        { id: "soon", at: new Date(2026, 11, 18, 9, 0, 0).toISOString() },
        { id: "later-week", at: new Date(2026, 11, 22, 9, 0, 0).toISOString() },
        { id: "far", at: new Date(2027, 0, 10, 9, 0, 0).toISOString() },
        { id: "farther", at: new Date(2027, 2, 1, 9, 0, 0).toISOString() },
      ],
      now,
    )
    assert.deepEqual(
      grouped.overdue.map((item) => item.id),
      ["late-old", "late-recent"],
    )
    assert.deepEqual(
      grouped.upcoming.map((item) => item.id),
      ["soon", "later-week"],
    )
    assert.deepEqual(
      grouped.future.map((item) => item.id),
      ["far", "farther"],
    )
  })

  it("ignora vencimento nulo ou inválido", () => {
    const grouped = groupAgendaByDeadline(
      [
        { id: "vazio", at: "" },
        { id: "invalido", at: "nao-e-data" },
        { id: "hoje", at: new Date(2026, 11, 16, 10, 0, 0).toISOString() },
      ],
      now,
    )
    const ids = Object.values(grouped)
      .flat()
      .map((item) => item.id)
    assert.deepEqual(ids, ["hoje"])
  })
})
