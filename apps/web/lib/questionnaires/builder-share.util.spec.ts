import { describe, expect, it } from "vitest"

import {
  buildQuestionnairePublicUrl,
  buildQuestionnaireWhatsAppHref,
  canSharePublishedTemplate,
  describeAnonymousShareLimitation,
} from "./builder-share.util"

describe("canSharePublishedTemplate", () => {
  it("allows only active templates", () => {
    expect(canSharePublishedTemplate({ id: "t", status: "active", name: "A" })).toBe(
      true,
    )
    expect(canSharePublishedTemplate({ id: "t", status: "draft", name: "A" })).toBe(
      false,
    )
    expect(canSharePublishedTemplate(null)).toBe(false)
  })
})

describe("buildQuestionnairePublicUrl / WhatsApp", () => {
  it("builds absolute public url", () => {
    expect(buildQuestionnairePublicUrl("tok", "http://localhost:3000")).toBe(
      "http://localhost:3000/questionario/tok",
    )
  })

  it("prepares WhatsApp share with optional phone", () => {
    const withPhone = buildQuestionnaireWhatsAppHref({
      url: "http://localhost:3000/questionario/abc",
      phone: "34991924025",
      templateName: "Auto",
    })
    expect(withPhone).toContain("https://wa.me/5534991924025?text=")
    expect(decodeURIComponent(withPhone)).toContain("Auto")
    expect(decodeURIComponent(withPhone)).toContain("/questionario/abc")

    const withoutPhone = buildQuestionnaireWhatsAppHref({
      url: "http://localhost:3000/questionario/abc",
    })
    expect(withoutPhone.startsWith("https://wa.me/?text=")).toBe(true)
  })
})

describe("anonymous share limitation", () => {
  it("documents public capture creating or matching Lead on submit", () => {
    expect(describeAnonymousShareLimitation()).toMatch(/cria ou identifica o Lead/i)
  })

  it("marks lead capture on public complete as implemented", async () => {
    const { LEAD_AFTER_PUBLIC_COMPLETE_STATUS } = await import(
      "./builder-share.util"
    )
    expect(LEAD_AFTER_PUBLIC_COMPLETE_STATUS).toBe("implemented_on_complete")
  })
})
