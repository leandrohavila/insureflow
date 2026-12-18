import { describe, expect, it } from "vitest"

import {
  formatLastInteraction,
  formatLastInteractionBesideLabel,
  formatLastInteractionShort,
} from "./last-interaction"

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
}

describe("formatLastInteraction", () => {
  it("mantém o rótulo uma vez quando há data", () => {
    expect(formatLastInteraction(hoursAgo(1))).toBe("Última interação hoje")
    expect(formatLastInteraction(hoursAgo(30))).toBe("Última interação ontem")
    expect(formatLastInteraction(hoursAgo(12 * 24 + 2))).toBe(
      "Última interação há 12 dias",
    )
  })

  it("preserva o estado sem data", () => {
    expect(formatLastInteraction(null)).toBe("Sem interação registrada")
    expect(formatLastInteraction(undefined)).toBe("Sem interação registrada")
    expect(formatLastInteraction("não-é-data")).toBe("Sem interação registrada")
  })
})

describe("formatLastInteractionBesideLabel", () => {
  it("não repete o rótulo ao lado de um campo já nomeado", () => {
    expect(formatLastInteractionBesideLabel(hoursAgo(1))).toBe("Hoje")
    expect(formatLastInteractionBesideLabel(hoursAgo(30))).toBe("Ontem")
    expect(formatLastInteractionBesideLabel(hoursAgo(12 * 24 + 2))).toBe(
      "Há 12 dias",
    )
    for (const value of [
      formatLastInteractionBesideLabel(hoursAgo(1)),
      formatLastInteractionBesideLabel(hoursAgo(12 * 24 + 2)),
    ]) {
      expect(value.toLowerCase().startsWith("última interação")).toBe(false)
    }
  })

  it("preserva o estado sem data", () => {
    expect(formatLastInteractionBesideLabel(null)).toBe("Sem interação registrada")
  })
})

describe("formatLastInteractionShort", () => {
  it("continua derivando o rótulo completo", () => {
    expect(formatLastInteractionShort(null)).toBe("—")
    expect(formatLastInteractionShort(hoursAgo(3 * 24 + 2))).toBe("3d")
  })
})
