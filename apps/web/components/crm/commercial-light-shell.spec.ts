import { describe, expect, it } from "vitest"

import {
  commercialLightSurfaceStyle,
  commercialPageClass,
  commercialPanelClass,
  commercialTableWrapClass,
} from "./commercial-light-shell"

describe("commercial light shell tokens (E12.2)", () => {
  it("avoids hardcoded HEX in page/panel/table classes", () => {
    for (const value of [
      commercialPageClass,
      commercialPanelClass,
      commercialTableWrapClass,
    ]) {
      expect(value).not.toMatch(/#[0-9A-Fa-f]{3,8}/)
      expect(value).toContain("--commercial-")
    }
  })

  it("allows horizontal scroll on commercial tables (E12.6 mobile)", () => {
    expect(commercialTableWrapClass).toContain("overflow-x-auto")
  })

  it("exposes a shared light surface style with CSS variables", () => {
    expect(commercialLightSurfaceStyle.backgroundColor).toBe(
      "var(--avila-ivory)",
    )
    expect(commercialLightSurfaceStyle.color).toBe("var(--commercial-ink)")
    expect(
      commercialLightSurfaceStyle["--border" as keyof typeof commercialLightSurfaceStyle],
    ).toBe("var(--commercial-border)")
  })
})
