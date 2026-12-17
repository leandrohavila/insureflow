import { describe, expect, it } from "vitest"

import {
  buildRestoreConfirmCopy,
  buildRestoreSuccessCopy,
  canRestorePublishedVersion,
  isCurrentPublishedVersion,
  publisherLabel,
  resolveVersionsMenuState,
  summarizeVersionDefinition,
} from "./versions-menu.util"

describe("resolveVersionsMenuState", () => {
  it("handles missing template, loading, error and empty", () => {
    expect(
      resolveVersionsMenuState({
        templateId: null,
        isLoading: false,
        isError: false,
        versions: undefined,
      }),
    ).toEqual({ kind: "no-template" })

    expect(
      resolveVersionsMenuState({
        templateId: "t1",
        isLoading: true,
        isError: false,
        versions: undefined,
      }),
    ).toEqual({ kind: "loading" })

    expect(
      resolveVersionsMenuState({
        templateId: "t1",
        isLoading: false,
        isError: true,
        versions: undefined,
      }),
    ).toEqual({ kind: "error" })

    expect(
      resolveVersionsMenuState({
        templateId: "t1",
        isLoading: false,
        isError: false,
        versions: [],
      }),
    ).toEqual({ kind: "empty" })
  })

  it("returns ready with published versions", () => {
    const versions = [
      {
        id: "v1",
        templateId: "t1",
        versionNumber: 2,
        publishedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    ]
    expect(
      resolveVersionsMenuState({
        templateId: "t1",
        isLoading: false,
        isError: false,
        versions,
      }),
    ).toEqual({ kind: "ready", versions })
  })
})

describe("isCurrentPublishedVersion / canRestorePublishedVersion", () => {
  it("marks only the matching template version as current", () => {
    expect(isCurrentPublishedVersion(3, 3)).toBe(true)
    expect(isCurrentPublishedVersion(2, 3)).toBe(false)
    expect(canRestorePublishedVersion(2, 3)).toBe(true)
    expect(canRestorePublishedVersion(3, 3)).toBe(false)
    expect(canRestorePublishedVersion(1, undefined)).toBe(false)
  })
})

describe("publisherLabel", () => {
  it("prefers publishedBy name when available", () => {
    expect(
      publisherLabel({
        publishedBy: { id: "u1", name: "Ana Silva" },
        publishedById: "u1",
      }),
    ).toBe("Ana Silva")
    expect(publisherLabel({ publishedById: "u2" })).toMatch(/usuário/i)
    expect(publisherLabel({})).toMatch(/não registrado/i)
  })
})

describe("summarizeVersionDefinition", () => {
  it("groups fields by section with settings for read-only preview", () => {
    const summary = summarizeVersionDefinition({
      schemaVersion: 1,
      branch: "auto",
      rules: [{ id: "r1" }],
      sections: [
        { key: "dados", title: "Dados pessoais" },
        { key: "veiculo", title: "Veículo" },
      ],
      fields: [
        {
          key: "name",
          label: "Nome",
          type: "TEXT",
          required: true,
          order: 0,
          sectionKey: "dados",
          placeholder: "Seu nome",
          helpText: "Completo",
          options: null,
          settings: { section: "dados", mask: "none" },
        },
        {
          key: "plate",
          label: "Placa",
          type: "TEXT",
          required: false,
          order: 1,
          sectionKey: "veiculo",
          settings: { section: "veiculo" },
        },
        {
          key: "notes",
          label: "Obs",
          type: "TEXTAREA",
          required: false,
          order: 2,
          settings: {},
        },
      ],
    })

    expect(summary.fieldCount).toBe(3)
    expect(summary.sectionCount).toBe(2)
    expect(summary.branch).toBe("auto")
    expect(summary.rulesCount).toBe(1)
    expect(summary.sections[0]?.title).toBe("Dados pessoais")
    expect(summary.sections[0]?.fields[0]?.settingsKeys).toEqual([
      "mask",
      "section",
    ])
    expect(summary.unsectionedFields.map((field) => field.key)).toEqual([
      "notes",
    ])
  })
})

describe("buildRestoreConfirmCopy / buildRestoreSuccessCopy", () => {
  it("explains safe restore creating a new version", () => {
    const copy = buildRestoreConfirmCopy(2)
    expect(copy.title).toMatch(/v2/)
    expect(copy.description).toMatch(/nova versão/i)
    expect(copy.description).toMatch(/intactas|preserv/i)
    expect(copy.confirmLabel).toMatch(/restaurar esta versão/i)
  })

  it("reports the published version after restore", () => {
    const copy = buildRestoreSuccessCopy({
      restoredFromVersion: 1,
      publishedVersion: 4,
    })
    expect(copy.description).toMatch(/v1/)
    expect(copy.description).toMatch(/v4/)
  })
})
