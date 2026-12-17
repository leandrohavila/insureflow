import { cn } from "@/lib/utils"

/**
 * Hierarquia visual do builder no canvas claro da Ávila.
 * Template (destaque) → Seção (card) → Campo (linha leve).
 */
export const builderPortalClass =
  "questionnaire-builder avila-crm-canvas border-[#d6cfc4] bg-[var(--avila-paper)] text-[var(--avila-navy-900)] shadow-[0_16px_40px_-24px_rgb(16_41_75/0.35)]"

export const builderSurfaces = {
  canvas: cn(
    "rounded-xl border border-[#D6CFC4] bg-white",
    "shadow-[0_1px_2px_rgb(16_41_75/0.04)]",
    "p-4! md:p-5!",
  ),
  section: cn(
    "relative overflow-hidden rounded-xl border border-[#D6CFC4] bg-white",
    "shadow-[0_1px_2px_rgb(16_41_75/0.04)]",
  ),
  sectionHeader: cn(
    "border-b border-[#D6CFC4] bg-[#FBF6EF]",
    "px-4! py-3!",
  ),
  sectionBody: cn("px-3! py-3! md:px-4!"),
  field: cn(
    "relative rounded-lg border border-transparent bg-transparent",
    "px-3! py-2.5!",
    "transition-[background-color,border-color,box-shadow] duration-200 ease-out",
    "hover:border-[#D6CFC4] hover:bg-[#FBF6EF]",
  ),
  fieldSelected: cn(
    "border-[#D6CFC4] border-l-2 border-l-[#C09048] bg-[#FBF6EF]",
  ),
  fieldDragging: "z-20 border-[#D6CFC4] bg-white opacity-40 shadow-if-lg",
  dropTarget: "ring-2 ring-[#C09048] ring-offset-2 ring-offset-white",
  dropLine:
    "pointer-events-none absolute inset-x-3 -top-[9px] z-10 h-0.5 rounded-full bg-[#C09048]",
  dragHandle: cn(
    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[#5C6578]",
    "transition-colors duration-150",
    "hover:bg-[#EBE5DC] hover:text-[#10294B]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09048]",
    "cursor-grab touch-none active:scale-95 active:cursor-grabbing",
    "disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
  ),
  sectionGap: "flex flex-col gap-4 md:gap-5",
  fieldGap: "flex flex-col gap-2.5",
  level1: cn(
    "rounded-xl border border-[#D6CFC4] bg-white",
    "shadow-[0_1px_2px_rgb(16_41_75/0.04)]",
  ),
  level2: cn("rounded-lg border border-[#D6CFC4] bg-[#FBF6EF]"),
  card: cn(
    "group rounded-xl border border-[#D6CFC4] bg-white",
    "shadow-[0_1px_2px_rgb(16_41_75/0.04)] transition-[border-color,box-shadow,background-color] duration-200",
    "hover:border-[#C09048] hover:bg-[#FBF6EF]",
  ),
  cardSelected: cn(
    "border-[#C09048] bg-[#FBF6EF] ring-1 ring-[#C09048]/40",
    "shadow-[0_1px_2px_rgb(16_41_75/0.05)]",
  ),
} as const
