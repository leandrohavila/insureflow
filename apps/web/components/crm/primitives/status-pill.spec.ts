import { describe, expect, it } from "vitest"

import { statusPillToneClass } from "./status-pill"

describe("StatusPill light-canvas tones (E12.2)", () => {
  it("uses crm-pill tokens instead of sky-300 / emerald-300", () => {
    const soft = statusPillToneClass("info", "soft")
    expect(soft).toContain("--crm-pill-info-bg")
    expect(soft).toContain("--crm-pill-info-fg")
    expect(soft).not.toContain("sky-300")
    expect(statusPillToneClass("success", "soft")).not.toContain("emerald-300")
  })

  it("maps danger and warn soft variants to readable pill tokens", () => {
    expect(statusPillToneClass("danger", "soft")).toContain(
      "--crm-pill-danger-fg",
    )
    expect(statusPillToneClass("warn", "soft")).toContain("--crm-pill-warn-fg")
  })

  it("keeps solid brand on avila action primary", () => {
    expect(statusPillToneClass("brand", "solid")).toContain(
      "--avila-action-primary",
    )
  })
})
