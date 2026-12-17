import { describe, expect, it } from "vitest"

import {
  isPublishDisabled,
  publishDisabledReason,
} from "./builder-publish.util"

describe("isPublishDisabled", () => {
  it("disables when there is no template", () => {
    expect(isPublishDisabled(null)).toBe(true)
    expect(isPublishDisabled(undefined)).toBe(true)
  })

  it("disables when the template is already active", () => {
    expect(isPublishDisabled({ status: "active" })).toBe(true)
  })

  it("enables for draft and archived templates", () => {
    expect(isPublishDisabled({ status: "draft" })).toBe(false)
    expect(isPublishDisabled({ status: "archived" })).toBe(false)
  })
})

describe("publishDisabledReason", () => {
  it("explains the active-template rule without changing business meaning", () => {
    expect(publishDisabledReason({ status: "active" })).toMatch(/já está ativo/i)
    expect(publishDisabledReason(null)).toMatch(/selecione/i)
  })

  it("mentions Salvar when an active template has pending edits", () => {
    expect(
      publishDisabledReason({ status: "active" }, { dirty: true }),
    ).toMatch(/salve as alterações/i)
  })

  it("keeps draft publish path available", () => {
    expect(publishDisabledReason({ status: "draft" })).toMatch(/status Ativo/i)
  })
})
