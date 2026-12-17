"use client"

import type { ReactNode } from "react"
import {
  Briefcase,
  CalendarClock,
  ClipboardList,
  ExternalLink,
  Pencil,
  Phone,
  Share2,
  Trash2,
} from "lucide-react"
import { hasPermission, type Permission } from "@repo/auth"

import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import type { Lead } from "@/lib/data-access/modules/leads"
import { isLeadConverted } from "@/lib/leads/lead-owner"
import {
  leadTelHref,
} from "@/lib/leads/lead-operational-signals"
import { cn } from "@/lib/utils"

export type LeadActionMenuHandlers = {
  session: Parameters<typeof hasPermission>[0]
  convertPending?: boolean
  deletePending?: boolean
  onSchedule: (lead: Lead) => void
  onConvert: (lead: Lead) => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
  onQuestionnaire: (lead: Lead) => void
  onShareQuestionnaire: (lead: Lead) => void
  onOpenDeal: (dealId: string) => void
}

type MenuAction = {
  key: string
  label: string
  icon: ReactNode
  group: "commercial" | "questionnaire" | "account"
  permission?: Permission
  hidden?: boolean
  disabled?: boolean
  destructive?: boolean
  onSelect: () => void
}

export function buildLeadActionMenuItems(
  lead: Lead,
  handlers: LeadActionMenuHandlers,
): MenuAction[] {
  const tel = leadTelHref(lead.phone)
  const items: MenuAction[] = [
    {
      key: "call",
      label: "Ligar",
      icon: <Phone className="size-3.5 shrink-0" />,
      group: "commercial",
      disabled: !tel,
      onSelect: () => {
        if (tel) window.open(tel, "_self")
      },
    },
    {
      key: "schedule",
      label: "Agendar",
      icon: <CalendarClock className="size-3.5 shrink-0" />,
      group: "commercial",
      onSelect: () => handlers.onSchedule(lead),
    },
    {
      key: "open-deal",
      label: "Abrir negócio",
      icon: <ExternalLink className="size-3.5 shrink-0" />,
      group: "commercial",
      permission: "crm:view",
      disabled: !lead.dealId,
      onSelect: () => {
        if (lead.dealId) handlers.onOpenDeal(lead.dealId)
      },
    },
    {
      key: "questionnaire",
      label: "Preencher questionário",
      icon: <ClipboardList className="size-3.5 shrink-0" />,
      group: "questionnaire",
      permission: "questionnaires:manage",
      onSelect: () => handlers.onQuestionnaire(lead),
    },
    {
      key: "share-questionnaire",
      label: "Compartilhar questionário",
      icon: <Share2 className="size-3.5 shrink-0" />,
      group: "questionnaire",
      permission: "questionnaires:manage",
      onSelect: () => handlers.onShareQuestionnaire(lead),
    },
    {
      key: "convert",
      label: "Converter em negócio",
      icon: <Briefcase className="size-3.5 shrink-0" />,
      group: "account",
      permission: "leads:manage",
      disabled: lead.status === "converted" || Boolean(handlers.convertPending),
      onSelect: () => handlers.onConvert(lead),
    },
    {
      key: "edit",
      label: "Editar lead",
      icon: <Pencil className="size-3.5 shrink-0" />,
      group: "account",
      permission: "leads:manage",
      onSelect: () => handlers.onEdit(lead),
    },
    {
      key: "delete",
      label: "Excluir lead",
      icon: <Trash2 className="size-3.5 shrink-0" />,
      group: "account",
      permission: "leads:manage",
      destructive: true,
      hidden: isLeadConverted(lead),
      disabled: Boolean(handlers.deletePending),
      onSelect: () => handlers.onDelete(lead),
    },
  ]

  return items.filter(
    (action) =>
      !action.hidden &&
      (!action.permission ||
        hasPermission(handlers.session, action.permission)),
  )
}

const GROUP_ORDER = ["commercial", "questionnaire", "account"] as const

const GROUP_LABEL: Record<(typeof GROUP_ORDER)[number], string> = {
  commercial: "Comercial",
  questionnaire: "Questionários",
  account: "Cadastro",
}

/**
 * O popup é portado para fora de `.avila-crm-canvas`. No tema escuro global
 * ele herdava `--popover` navy. Estas classes reaplicam a superfície clara
 * E12.2 só neste menu, sem alterar o DropdownMenu compartilhado.
 */
export const leadActionMenuSurfaceClass = [
  "min-w-[15.5rem] w-auto max-w-[min(20rem,calc(100vw-1.5rem))]",
  "rounded-xl bg-[var(--avila-paper)]! p-1.5! text-[var(--commercial-ink)]!",
  "shadow-md ring-[var(--commercial-border)] [color-scheme:light]",
  "[--popover:var(--avila-paper)] [--popover-foreground:var(--commercial-ink)]",
  "[--foreground:var(--commercial-ink)] [--muted-foreground:var(--commercial-muted)]",
  "[--accent:var(--commercial-hover)] [--accent-foreground:var(--commercial-ink)]",
  "[--border:var(--commercial-border)] [--destructive:var(--avila-action-danger)]",
].join(" ")

/** Conteúdo do menu — largura fixa para labels em uma linha (E12.6). */
export function LeadActionMenuContent({
  lead,
  handlers,
  className,
}: {
  lead: Lead
  handlers: LeadActionMenuHandlers
  className?: string
}) {
  const visible = buildLeadActionMenuItems(lead, handlers)
  const groups = GROUP_ORDER.map((group) => ({
    group,
    items: visible.filter((item) => item.group === group),
  })).filter((entry) => entry.items.length > 0)

  return (
    <DropdownMenuContent
      align="end"
      className={cn(leadActionMenuSurfaceClass, className)}
    >
      {groups.map((entry, groupIndex) => (
        <div key={entry.group}>
          {groupIndex > 0 ? (
            <DropdownMenuSeparator className="my-1! bg-[var(--commercial-border)]" />
          ) : null}
          {/* Base UI: GroupLabel exige Menu.Group (DropdownMenuGroup). */}
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2! py-1.5! text-[11px] font-medium tracking-wide text-[var(--commercial-muted)] uppercase">
              {GROUP_LABEL[entry.group]}
            </DropdownMenuLabel>
            {entry.items.map((action) => (
              <DropdownMenuItem
                key={action.key}
                variant={action.destructive ? "destructive" : "default"}
                disabled={action.disabled}
                onClick={action.onSelect}
                className="gap-2.5 px-2! py-1.5! whitespace-nowrap not-data-[variant=destructive]:[&_svg]:text-[var(--commercial-muted)]"
              >
                {action.icon}
                <span className="truncate">{action.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </div>
      ))}
    </DropdownMenuContent>
  )
}
