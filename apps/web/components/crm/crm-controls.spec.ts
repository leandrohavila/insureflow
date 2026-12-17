import { describe, expect, it } from "vitest"

import {
  crmBadgeClass,
  crmFilterCardClass,
  crmFilterChipClass,
  crmStatCardClass,
} from "./crm-controls"

describe("crm cards and badges", () => {
  it("keeps the filter card at 12px padding with commercial border token", () => {
    expect(crmFilterCardClass).toContain("p-3!")
    expect(crmFilterCardClass).toContain("border-[var(--commercial-border)]")
    expect(crmFilterCardClass).toContain("bg-[var(--commercial-card)]")
  })

  it("reinforces stat card padding against the global reset", () => {
    expect(crmStatCardClass).toContain("px-4!")
    expect(crmStatCardClass).toContain("py-3!")
  })

  it("keeps badge padding important and maps tones to pill tokens", () => {
    expect(crmBadgeClass("danger")).toContain("px-2.5!")
    expect(crmBadgeClass("danger")).toContain("text-[var(--crm-pill-danger-fg)]")
    expect(crmBadgeClass("success")).toContain(
      "text-[var(--crm-pill-success-fg)]",
    )
  })
})

describe("crm filter chip", () => {
  it("uses the agenda height and the navy selected state via tokens", () => {
    expect(crmFilterChipClass(true)).toContain("h-9")
    expect(crmFilterChipClass(true)).toContain("gap-2")
    expect(crmFilterChipClass(true)).toContain("px-3.5!")
    expect(crmFilterChipClass(true)).toContain("shrink-0")
    expect(crmFilterChipClass(true)).toContain("bg-[var(--avila-navy-900)]")
    expect(crmFilterChipClass(false)).toContain("bg-[var(--commercial-card)]")
    expect(crmFilterChipClass(false)).toContain(
      "border-[var(--commercial-border)]",
    )
  })
})
