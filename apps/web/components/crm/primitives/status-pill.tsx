import type { ComponentType, HTMLAttributes, ReactNode } from "react"

import { cn } from "@/lib/utils"

export type StatusPillTone =
  | "neutral"
  | "brand"
  | "info"
  | "success"
  | "warn"
  | "danger"
  | "violet"

export type StatusPillVariant = "soft" | "outline" | "solid" | "ghost"

export type StatusPillSize = "xs" | "sm"

type StatusPillProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusPillTone
  variant?: StatusPillVariant
  size?: StatusPillSize
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>
  /** Renderiza um dot circular antes do label (independente de `icon`). */
  dot?: boolean
  children?: ReactNode
}

/**
 * E12.2 — tons legíveis no canvas ivory via `--crm-pill-*`.
 * Soft/outline usam fundo pastel + texto escuro (não sky-300/emerald-300).
 */
const TONE_STYLES: Record<
  StatusPillTone,
  { soft: string; outline: string; solid: string; ghost: string; dot: string }
> = {
  neutral: {
    soft: "bg-[var(--crm-pill-neutral-bg)] text-[var(--crm-pill-neutral-fg)] ring-[color-mix(in_srgb,var(--crm-pill-neutral-fg)_16%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-neutral-fg)_28%,transparent)] text-[var(--crm-pill-neutral-fg)]",
    solid:
      "bg-[var(--commercial-ink)] text-[var(--avila-paper)] ring-[color-mix(in_srgb,var(--commercial-ink)_20%,transparent)]",
    ghost: "text-[var(--crm-pill-neutral-fg)]",
    dot: "bg-[var(--crm-pill-neutral-fg)]",
  },
  brand: {
    soft: "bg-[var(--crm-pill-brand-bg)] text-[var(--crm-pill-brand-fg)] ring-[color-mix(in_srgb,var(--crm-pill-brand-fg)_20%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-brand-fg)_30%,transparent)] text-[var(--crm-pill-brand-fg)]",
    solid:
      "bg-[var(--avila-action-primary)] text-[var(--avila-action-primary-foreground)] ring-[color-mix(in_srgb,var(--avila-action-primary)_35%,transparent)]",
    ghost: "text-[var(--crm-pill-brand-fg)]",
    dot: "bg-[var(--crm-pill-brand-fg)]",
  },
  info: {
    soft: "bg-[var(--crm-pill-info-bg)] text-[var(--crm-pill-info-fg)] ring-[color-mix(in_srgb,var(--crm-pill-info-fg)_18%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-info-fg)_30%,transparent)] text-[var(--crm-pill-info-fg)]",
    solid:
      "bg-[var(--avila-action-info)] text-[var(--avila-action-info-foreground)] ring-[color-mix(in_srgb,var(--avila-action-info)_35%,transparent)]",
    ghost: "text-[var(--crm-pill-info-fg)]",
    dot: "bg-[var(--crm-pill-info-fg)]",
  },
  success: {
    soft: "bg-[var(--crm-pill-success-bg)] text-[var(--crm-pill-success-fg)] ring-[color-mix(in_srgb,var(--crm-pill-success-fg)_18%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-success-fg)_30%,transparent)] text-[var(--crm-pill-success-fg)]",
    solid:
      "bg-[var(--avila-action-success)] text-[var(--avila-action-success-foreground)] ring-[color-mix(in_srgb,var(--avila-action-success)_35%,transparent)]",
    ghost: "text-[var(--crm-pill-success-fg)]",
    dot: "bg-[var(--crm-pill-success-fg)]",
  },
  warn: {
    soft: "bg-[var(--crm-pill-warn-bg)] text-[var(--crm-pill-warn-fg)] ring-[color-mix(in_srgb,var(--crm-pill-warn-fg)_18%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-warn-fg)_30%,transparent)] text-[var(--crm-pill-warn-fg)]",
    solid:
      "bg-[var(--avila-action-warning)] text-[var(--avila-action-warning-foreground)] ring-[color-mix(in_srgb,var(--avila-action-warning)_35%,transparent)]",
    ghost: "text-[var(--crm-pill-warn-fg)]",
    dot: "bg-[var(--crm-pill-warn-fg)]",
  },
  danger: {
    soft: "bg-[var(--crm-pill-danger-bg)] text-[var(--crm-pill-danger-fg)] ring-[color-mix(in_srgb,var(--crm-pill-danger-fg)_18%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-danger-fg)_30%,transparent)] text-[var(--crm-pill-danger-fg)]",
    solid:
      "bg-[var(--avila-action-danger)] text-[var(--avila-action-danger-foreground)] ring-[color-mix(in_srgb,var(--avila-action-danger)_35%,transparent)]",
    ghost: "text-[var(--crm-pill-danger-fg)]",
    dot: "bg-[var(--crm-pill-danger-fg)]",
  },
  violet: {
    soft: "bg-[var(--crm-pill-violet-bg)] text-[var(--crm-pill-violet-fg)] ring-[color-mix(in_srgb,var(--crm-pill-violet-fg)_18%,transparent)]",
    outline:
      "border-[color-mix(in_srgb,var(--crm-pill-violet-fg)_30%,transparent)] text-[var(--crm-pill-violet-fg)]",
    solid:
      "bg-[var(--crm-pill-violet-fg)] text-[var(--avila-paper)] ring-[color-mix(in_srgb,var(--crm-pill-violet-fg)_35%,transparent)]",
    ghost: "text-[var(--crm-pill-violet-fg)]",
    dot: "bg-[var(--crm-pill-violet-fg)]",
  },
}

const SIZE_STYLES: Record<
  StatusPillSize,
  { wrap: string; icon: string; dot: string }
> = {
  xs: {
    wrap: "h-5 px-1.5 text-[10px] font-medium",
    icon: "size-3",
    dot: "size-1.5",
  },
  sm: {
    wrap: "h-6 px-2 text-[11px] font-medium",
    icon: "size-3 -ml-0.5",
    dot: "size-1.5",
  },
}

const VARIANT_BASE: Record<StatusPillVariant, string> = {
  soft: "ring-1",
  outline: "border bg-transparent",
  solid: "ring-1",
  ghost: "bg-transparent",
}

/**
 * Pill semântico unificado do CRM v2.
 *
 * Substitui o uso disperso de Badge/badge customizado para lifecycle,
 * status de questionário, due labels e severity de follow-up. Cores são
 * semânticas (info/success/warn/danger/violet/brand) — nunca decorativas.
 */
export function StatusPill({
  tone = "neutral",
  variant = "soft",
  size = "xs",
  icon: Icon,
  dot,
  className,
  children,
  ...rest
}: StatusPillProps) {
  const toneStyles = TONE_STYLES[tone]
  const sizeStyles = SIZE_STYLES[size]
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md leading-none whitespace-nowrap",
        VARIANT_BASE[variant],
        toneStyles[variant],
        sizeStyles.wrap,
        className,
      )}
      {...rest}
    >
      {dot ? (
        <span
          aria-hidden
          className={cn("rounded-full", sizeStyles.dot, toneStyles.dot)}
        />
      ) : null}
      {Icon ? <Icon className={sizeStyles.icon} strokeWidth={1.75} /> : null}
      {children}
    </span>
  )
}

/** Classes de tom soft — útil para testes e consumidores sem JSX. */
export function statusPillToneClass(
  tone: StatusPillTone,
  variant: StatusPillVariant = "soft",
) {
  return TONE_STYLES[tone][variant]
}
