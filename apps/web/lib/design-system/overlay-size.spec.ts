import { describe, expect, it } from "vitest"

import {
  DEFAULT_DIALOG_SIZE,
  DEFAULT_SHEET_SIZE,
  dialogSizeClass,
  sheetSizeClass,
} from "./overlay-size"

describe("overlay size presets (E12.2)", () => {
  it("exposes sm md lg dialog presets mapped to layout tokens", () => {
    expect(dialogSizeClass.sm).toContain("--if-layout-modal-sm")
    expect(dialogSizeClass.md).toContain("--if-layout-modal-md")
    expect(dialogSizeClass.lg).toContain("--if-layout-modal-lg")
    expect(DEFAULT_DIALOG_SIZE).toBe("sm")
  })

  it("exposes sm md lg sheet presets mapped to layout tokens", () => {
    expect(sheetSizeClass.sm).toContain("--if-layout-sheet-sm")
    expect(sheetSizeClass.md).toContain("--if-layout-sheet-md")
    expect(sheetSizeClass.lg).toContain("--if-layout-sheet-lg")
    expect(DEFAULT_SHEET_SIZE).toBe("sm")
  })
})
