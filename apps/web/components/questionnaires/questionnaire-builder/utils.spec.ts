import { describe, expect, it } from "vitest"

import type { QuestionnaireField } from "@/lib/data-access/modules/questionnaires"

import type { SectionGroup } from "./types"
import {
  buildFlatFieldOrder,
  moveFieldBetweenGroups,
  reorderSectionGroups,
  resolveCanvasDragEnd,
} from "./utils"

function field(
  id: string,
  section: string,
  order: number,
): QuestionnaireField {
  return {
    id,
    templateId: "tpl-1",
    key: id,
    label: id,
    type: "text",
    required: false,
    order,
    options: null,
    settings: { section },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  } as QuestionnaireField
}

function groups(): SectionGroup[] {
  return [
    {
      section: "Dados pessoais",
      fields: [
        field("f1", "Dados pessoais", 0),
        field("f2", "Dados pessoais", 10),
      ],
    },
    {
      section: "Veículo",
      fields: [field("f3", "Veículo", 20)],
    },
  ]
}

describe("reorderSectionGroups", () => {
  it("moves a section before another", () => {
    const next = reorderSectionGroups(groups(), "Veículo", "Dados pessoais")
    expect(next.map((group) => group.section)).toEqual([
      "Veículo",
      "Dados pessoais",
    ])
  })

  it("returns the same reference when indexes are invalid", () => {
    const current = groups()
    expect(reorderSectionGroups(current, "X", "Y")).toBe(current)
  })
})

describe("moveFieldBetweenGroups", () => {
  it("reorders fields inside the same section", () => {
    const next = moveFieldBetweenGroups(
      groups(),
      "f1",
      "Dados pessoais",
      "f2",
    )
    expect(next[0]?.fields.map((item) => item.id)).toEqual(["f2", "f1"])
  })

  it("moves a field into another section", () => {
    const next = moveFieldBetweenGroups(groups(), "f1", "Veículo")
    expect(next[0]?.fields.map((item) => item.id)).toEqual(["f2"])
    expect(next[1]?.fields.map((item) => item.id)).toEqual(["f3", "f1"])
  })
})

describe("resolveCanvasDragEnd", () => {
  it("resolves section drag ids", () => {
    const result = resolveCanvasDragEnd(
      groups(),
      "section:Veículo",
      "section:Dados pessoais",
    )
    expect(result?.kind).toBe("sections")
    expect(result?.groups.map((group) => group.section)).toEqual([
      "Veículo",
      "Dados pessoais",
    ])
  })

  it("resolves field drag onto another field", () => {
    const result = resolveCanvasDragEnd(groups(), "field:f1", "field:f2")
    expect(result?.kind).toBe("fields")
    expect(buildFlatFieldOrder(result!.groups)).toEqual(["f2", "f1", "f3"])
  })

  it("resolves field drag onto a section drop target", () => {
    const result = resolveCanvasDragEnd(
      groups(),
      "field:f1",
      "section:Veículo",
    )
    expect(result?.kind).toBe("fields")
    expect(buildFlatFieldOrder(result!.groups)).toEqual(["f2", "f3", "f1"])
  })

  it("returns null when active and over are the same", () => {
    expect(
      resolveCanvasDragEnd(groups(), "field:f1", "field:f1"),
    ).toBeNull()
  })
})
