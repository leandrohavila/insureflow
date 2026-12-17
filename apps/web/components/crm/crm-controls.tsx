import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Filtros compartilhados do CRM: 36px, pill, 8px entre itens,
 * navy quando selecionado e borda comercial quando não.
 * Agenda, Leads e Pipeline usam o mesmo controle.
 * O padding usa `!` porque o reset `* { padding: 0 }` de globals.css
 * fica fora de camada e venceria o utilitário.
 */
/** Campo de filtro claro: 36px, borda e texto da paleta Ávila (tokens E12.2). */
export const crmFilterFieldClass =
  "h-9! rounded-lg border-[var(--commercial-border)]! bg-[var(--commercial-card)]! px-3! text-sm! text-[var(--commercial-ink)]! shadow-none placeholder:text-[var(--commercial-muted)] dark:bg-[var(--commercial-card)]!"

export function crmFilterChipClass(pressed: boolean) {
  return cn(
    "inline-flex h-9 min-h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5! text-[0.8125rem] leading-none font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[var(--avila-navy-900)]/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
    pressed
      ? "border-[var(--avila-navy-900)] bg-[var(--avila-navy-900)] text-[var(--avila-action-primary-foreground)]"
      : "border-[var(--commercial-border)] bg-[var(--commercial-card)] text-[var(--commercial-ink)] hover:border-[var(--commercial-accent)] hover:bg-[var(--commercial-hover)]",
  )
}

export function CrmFilterGroup({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex min-w-0 max-w-full flex-wrap items-center gap-[var(--if-layout-button-gap)]",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Card branco dos filtros: borda comercial, padding de 12px (igual a Leads). */
export const crmFilterCardClass =
  "rounded-xl border border-[var(--commercial-border)] bg-[var(--commercial-card)] p-3! text-[var(--commercial-ink)] shadow-[var(--commercial-shadow)] [&_label>span]:text-[var(--commercial-muted)]"

/**
 * Padding do `StatCard` light/compact. O `p-*` interno do card não tem `!`
 * e o reset global o zera, então o padding precisa ser reforçado aqui.
 */
export const crmStatCardClass = "px-4! py-3!"

export type CrmBadgeTone = "neutral" | "info" | "success" | "warn" | "danger"

const crmBadgeTones: Record<CrmBadgeTone, string> = {
  neutral: "bg-[var(--crm-pill-neutral-bg)] text-[var(--crm-pill-neutral-fg)]",
  info: "bg-[var(--crm-pill-info-bg)] text-[var(--crm-pill-info-fg)]",
  success: "bg-[var(--crm-pill-success-bg)] text-[var(--crm-pill-success-fg)]",
  warn: "bg-[var(--crm-pill-warn-bg)] text-[var(--crm-pill-warn-fg)]",
  danger: "bg-[var(--crm-pill-danger-bg)] text-[var(--crm-pill-danger-fg)]",
}

/** Badge de status com as mesmas cores dos badges da Agenda. */
export function crmBadgeClass(tone: CrmBadgeTone) {
  return cn(
    "inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5! text-xs leading-none font-semibold",
    crmBadgeTones[tone],
  )
}

export function CrmBadge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: CrmBadgeTone }) {
  return <span className={cn(crmBadgeClass(tone), className)} {...props} />
}

export function CrmFilterChip({
  pressed,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { pressed: boolean }) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(crmFilterChipClass(pressed), className)}
      {...props}
    />
  )
}
