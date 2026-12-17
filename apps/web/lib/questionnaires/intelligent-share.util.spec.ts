import { describe, expect, it } from "vitest"

import type { QuestionnaireTemplate } from "@/lib/data-access/modules/questionnaires"

import {
  filterShareableTemplates,
  formatPublishedVersionLabel,
  resolveLatestPublishedVersionNumber,
  shareDialogLeadModes,
  templateProductLabel,
  toShareableTemplateOption,
} from "./intelligent-share.util"

function template(
  partial: Partial<QuestionnaireTemplate> & Pick<QuestionnaireTemplate, "id" | "name" | "status">,
): QuestionnaireTemplate {
  return {
    tenantId: "t1",
    version: 1,
    settings: {},
    fields: [],
    submissionsCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  }
}

describe("templateProductLabel", () => {
  it("maps branch settings to product labels", () => {
    expect(
      templateProductLabel(template({ id: "1", name: "A", status: "active", settings: { branch: "auto" } })),
    ).toBe("Automóvel")
    expect(
      templateProductLabel(
        template({
          id: "2",
          name: "B",
          status: "active",
          settings: { wizardBranch: "residencial" },
        }),
      ),
    ).toBe("Residencial")
    expect(
      templateProductLabel(template({ id: "3", name: "C", status: "active", settings: {} })),
    ).toBe("Personalizado")
  })
})

describe("filterShareableTemplates", () => {
  it("keeps only active templates sorted by name", () => {
    const options = filterShareableTemplates([
      template({ id: "b", name: "Beta", status: "active", version: 2 }),
      template({ id: "a", name: "Alpha", status: "draft", version: 1 }),
      template({
        id: "c",
        name: "Carro",
        status: "active",
        version: 4,
        settings: { branch: "auto" },
      }),
    ])
    expect(options.map((item) => item.id)).toEqual(["b", "c"])
    expect(options[0]?.name).toBe("Beta")
    expect(options[1]?.productLabel).toBe("Automóvel")
    expect(options[1]?.version).toBe(4)
  })
})

describe("published version helpers", () => {
  it("formats and resolves latest published version", () => {
    expect(formatPublishedVersionLabel({ versionNumber: 4 })).toBe(
      "Versão publicada v4",
    )
    expect(formatPublishedVersionLabel({})).toMatch(/indisponível/i)
    expect(
      resolveLatestPublishedVersionNumber(
        [{ versionNumber: 1 }, { versionNumber: 3 }],
        2,
      ),
    ).toBe(3)
    expect(resolveLatestPublishedVersionNumber([], 2)).toBe(2)
  })
})

describe("shareDialogLeadModes", () => {
  it("locks lead modes for Leads context", () => {
    expect(shareDialogLeadModes("leads")).toEqual(["locked-lead"])
    expect(shareDialogLeadModes("builder")).toEqual([
      "existing-lead",
      "create-lead",
      "anonymous",
    ])
  })
})

describe("toShareableTemplateOption", () => {
  it("projects list fields for the selector", () => {
    const option = toShareableTemplateOption(
      template({
        id: "x",
        name: "TESTE",
        status: "active",
        version: 4,
        settings: { branch: "empresarial" },
      }),
    )
    expect(option).toMatchObject({
      id: "x",
      name: "TESTE",
      productLabel: "Empresarial",
      version: 4,
      status: "active",
    })
  })
})
