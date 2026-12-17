/**
 * E12.2 — presets de tamanho para Dialog e Sheet.
 * Use a prop `size` nos primitivos; evite `sm:max-w-*` ad-hoc.
 */
export type OverlaySize = "sm" | "md" | "lg"

export const dialogSizeClass: Record<OverlaySize, string> = {
  sm: "sm:max-w-[var(--if-layout-modal-sm)]",
  md: "sm:max-w-[var(--if-layout-modal-md)]",
  lg: "sm:max-w-[var(--if-layout-modal-lg)]",
}

export const sheetSizeClass: Record<OverlaySize, string> = {
  sm: "data-[side=left]:sm:max-w-[var(--if-layout-sheet-sm)] data-[side=right]:sm:max-w-[var(--if-layout-sheet-sm)]",
  md: "data-[side=left]:sm:max-w-[var(--if-layout-sheet-md)] data-[side=right]:sm:max-w-[var(--if-layout-sheet-md)]",
  lg: "data-[side=left]:sm:max-w-[var(--if-layout-sheet-lg)] data-[side=right]:sm:max-w-[var(--if-layout-sheet-lg)]",
}

export const DEFAULT_DIALOG_SIZE: OverlaySize = "sm"
export const DEFAULT_SHEET_SIZE: OverlaySize = "sm"
