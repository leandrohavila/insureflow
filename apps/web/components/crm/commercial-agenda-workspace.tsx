"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"

import {
  AlarmClock,
  CalendarClock,
  Check,
  ClipboardCheck,
  ListFilter,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  RotateCw,
  SquarePen,
  UserRound,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from "lucide-react"

import { ActivityFormDialog } from "@/components/activities/activity-form-dialog"
import { PermissionGate } from "@/components/auth/permission-gate"
import { crmFilterFieldClass } from "@/components/crm/crm-controls"
import {
  CrmFormDrawer,
  CrmFormDrawerBody,
  CrmFormDrawerCancel,
  CrmFormDrawerFooter,
  CrmFormDrawerHeader,
  CrmFormDrawerSection,
  CrmFormDrawerSubmit,
  crmDrawerInputClass,
} from "@/components/crm/crm-form-drawer"
import { ErrorState, LoadingState } from "@/components/design-system"
import { Button, buttonVariants } from "@/components/ui/button"
import { CRM_PAGE_SHELL } from "@/lib/crm/crm-layout-classes"
import { COMMERCIAL_AUTO_REFRESH_MS } from "@/lib/crm/commercial-auto-refresh"
import {
  AGENDA_BOARD_LIMIT,
  AGENDA_COLUMNS,
  groupAgendaByDeadline,
  matchesDueRange,
  type AgendaColumnId,
} from "@/lib/crm/agenda-board"
import { getErrorMessage } from "@/lib/data-access"
import { queryKeys } from "@/lib/data-access/query-keys"
import {
  useCreateActivity,
  updateActivity,
  type ActivityType,
  type CreateActivityInput,
} from "@/lib/data-access/modules/activities"
import { updateLeadFollowUp } from "@/lib/data-access/modules/lead-follow-ups"
import {
  fetchCommercialAgenda,
  type CommercialAgendaItem,
  type CommercialAgendaType,
} from "@/lib/data-access/modules/commercial-agenda/api"
import { activityKindColors, activityKindFromActivityType, activityKindFromAgendaType, type ActivityVisualKind } from "@/lib/crm/activity-kind-colors"
import { cn } from "@/lib/utils"

const TYPES: {
  id: CommercialAgendaType | ""
  label: string
  icon: LucideIcon
}[] = [
  { id: "", label: "Todos", icon: ListFilter },
  { id: "FOLLOW_UP", label: "Follow-up", icon: RotateCw },
  { id: "RENEWAL", label: "Renovação", icon: RefreshCw },
  { id: "REACTIVATION", label: "Reativação", icon: UserRoundCheck },
  { id: "SLA", label: "SLA", icon: AlarmClock },
  { id: "CALL", label: "Ligação", icon: Phone },
  { id: "WHATSAPP", label: "WhatsApp", icon: MessageCircle },
  { id: "EMAIL", label: "E-mail", icon: Mail },
  { id: "MEETING", label: "Reunião", icon: Users },
  { id: "VISIT", label: "Visita", icon: MapPin },
  { id: "TASK", label: "Tarefa", icon: ClipboardCheck },
]

const QUICK_ACTIONS: { type: ActivityType; label: string; icon: LucideIcon }[] = [
  { type: "call", label: "Ligar", icon: Phone },
  { type: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { type: "email", label: "Enviar e-mail", icon: Mail },
  { type: "meeting", label: "Agendar reunião", icon: Users },
  { type: "visit", label: "Agendar visita", icon: MapPin },
  { type: "task", label: "Criar tarefa", icon: ClipboardCheck },
  { type: "follow_up", label: "Novo follow-up", icon: RotateCw },
]

function AgendaKindIcon({
  kind,
  icon: Icon,
}: {
  kind: ActivityVisualKind
  icon: LucideIcon
}) {
  const color = activityKindColors[kind]
  return (
    <span
      className="agenda-icon"
      style={{
        ["--agenda-icon" as string]: color.icon,
        ["--agenda-icon-surface" as string]: color.surface,
      }}
    >
      <Icon className="size-3.5" strokeWidth={1.75} aria-hidden />
    </span>
  )
}
function TypeBadge({ type, label }: { type: string; label: string }) {
  const icon = TYPES.find((item) => item.id === type)?.icon ?? ListFilter
  return (
    <span className="agenda-badge agenda-type-badge">
      <AgendaKindIcon kind={activityKindFromAgendaType(type)} icon={icon} />
      {label}
    </span>
  )
}

function formatDateTime(value: string) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return "—"
  return `${parsed.toLocaleDateString("pt-BR")} ${parsed.toLocaleTimeString(
    "pt-BR",
    { hour: "2-digit", minute: "2-digit" },
  )}`
}

function partyName(item: CommercialAgendaItem) {
  if (item.customerName && item.leadName && item.customerName !== item.leadName) {
    return `${item.customerName} · ${item.leadName}`
  }
  return item.customerName ?? item.leadName ?? "—"
}

function statusLabel(status: string) {
  const key = status.toLowerCase()
  if (key === "pending") return "Pendente"
  if (key === "completed") return "Concluída"
  if (key === "canceled" || key === "cancelled") return "Cancelada"
  if (key === "overdue") return "Atrasada"
  return status
}

function toDatetimeLocal(iso: string) {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ""
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`
}

/** Parses composite agenda ids (`activity:<id>` | `follow_up:<id>`). */
function parseAgendaItemId(
  compositeId: string,
): { source: "activity" | "follow_up"; id: string } | null {
  if (!compositeId) return null

  const separatorIndex = compositeId.indexOf(":")
  if (separatorIndex <= 0 || separatorIndex >= compositeId.length - 1) {
    return null
  }

  const source = compositeId.slice(0, separatorIndex)
  const id = compositeId.slice(separatorIndex + 1).trim()
  if (!id) return null

  if (source === "activity" || source === "follow_up") {
    return { source, id }
  }

  return null
}

export function CommercialAgendaWorkspace() {
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const boardRef = useRef<HTMLDivElement>(null)
  const [type, setType] = useState<CommercialAgendaType | "">("")
  const [ownerId, setOwnerId] = useState("")
  const [product, setProduct] = useState("")
  const [status, setStatus] = useState("")
  const [partyQuery, setPartyQuery] = useState("")
  const [dueFrom, setDueFrom] = useState("")
  const [dueTo, setDueTo] = useState("")
  const [rescheduleId, setRescheduleId] = useState<string | null>(null)
  const [rescheduleAt, setRescheduleAt] = useState("")
  const [resultId, setResultId] = useState<string | null>(null)
  const [resultText, setResultText] = useState("")
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [createMode, setCreateMode] = useState<ActivityType | null>(null)
  const createActivity = useCreateActivity({})
  const query = useQuery({
    queryKey: queryKeys.commercialAgenda.list({ limit: AGENDA_BOARD_LIMIT }),
    queryFn: () => fetchCommercialAgenda({ limit: AGENDA_BOARD_LIMIT }),
    refetchInterval: COMMERCIAL_AUTO_REFRESH_MS,
  })
  const items = useMemo(() => query.data?.data ?? [], [query.data?.data])
  const metrics = query.data?.metrics

  const owners = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of items) {
      if (!item.ownerUserId) continue
      map.set(item.ownerUserId, item.ownerName || "Sem nome")
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))
  }, [items])

  const products = useMemo(() => {
    const values = new Set<string>()
    for (const item of items) {
      if (item.product) values.add(item.product)
    }
    return [...values].sort((a, b) => a.localeCompare(b, "pt-BR"))
  }, [items])

  const statuses = useMemo(() => {
    const values = new Set(items.map((item) => item.status).filter(Boolean))
    return [...values].sort((a, b) => statusLabel(a).localeCompare(statusLabel(b), "pt-BR"))
  }, [items])

  const filtered = useMemo(() => {
    const term = partyQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (type && item.type !== type) return false
      if (ownerId && item.ownerUserId !== ownerId) return false
      if (product && item.product !== product) return false
      if (status && item.status !== status) return false
      if (term && !partyName(item).toLowerCase().includes(term)) return false
      const at = new Date(item.at)
      if (Number.isNaN(at.getTime())) return false
      return matchesDueRange(at, dueFrom, dueTo)
    })
  }, [dueFrom, dueTo, items, ownerId, partyQuery, product, status, type])

  const columns = useMemo(() => groupAgendaByDeadline(filtered, new Date()), [filtered])

  useEffect(() => {
    const requested = searchParams.get("window")
    const column: AgendaColumnId | null =
      requested === "overdue"
        ? "overdue"
        : requested === "today"
          ? "today"
          : requested === "next7"
            ? "upcoming"
            : requested === "next30" || requested === "future"
              ? "future"
              : null
    if (!column) return
    boardRef.current
      ?.querySelector(`[data-agenda-column="${column}"]`)
      ?.scrollIntoView({ inline: "start", block: "nearest" })
  }, [searchParams, query.data])

  async function complete(item: CommercialAgendaItem, outcome?: string) {
    const parsed = parseAgendaItemId(item.id)
    if (!parsed) return

    if (parsed.source === "activity") {
      await updateActivity(parsed.id, {
        status: "completed",
        ...(outcome ? { outcome } : {}),
      })
    } else {
      await updateLeadFollowUp(parsed.id, {
        status: "COMPLETED",
        ...(outcome ? { notes: outcome } : {}),
      })
    }
    setResultId(null)
    setResultText("")
    setActionMessage("Atividade concluída.")
    await queryClient.invalidateQueries({
      queryKey: queryKeys.commercialAgenda.all,
    })
  }

  async function confirmReschedule(item: CommercialAgendaItem) {
    const parsed = parseAgendaItemId(item.id)
    if (!parsed || !rescheduleAt) return
    const next = new Date(rescheduleAt).toISOString()
    if (parsed.source === "activity") {
      await updateActivity(parsed.id, { nextFollowUpAt: next })
    } else {
      await updateLeadFollowUp(parsed.id, { scheduledAt: next })
    }
    setRescheduleId(null)
    setActionMessage("Reagendado.")
    await queryClient.invalidateQueries({
      queryKey: queryKeys.commercialAgenda.all,
    })
  }

  const createLabel = QUICK_ACTIONS.find((action) => action.type === createMode)?.label
  const rescheduleItem =
    filtered.find((item) => item.id === rescheduleId) ??
    items.find((item) => item.id === rescheduleId) ??
    null
  const resultItem =
    filtered.find((item) => item.id === resultId) ??
    items.find((item) => item.id === resultId) ??
    null

  function openCreate(mode: ActivityType) {
    setCreateMode(mode)
  }

  function submitCreate(input: CreateActivityInput) {
    const label = QUICK_ACTIONS.find((action) => action.type === createMode)?.label
    createActivity.mutate(input, {
      onSuccess: () => {
        setCreateMode(null)
        setActionMessage(label ? `${label} registrada.` : "Atividade criada.")
      },
    })
  }

  return (
    <div className={cn(CRM_PAGE_SHELL, "avila-agenda-surface overflow-x-hidden! overflow-y-auto!")}>
      <header className="agenda-masthead shrink-0">
        <div>
          <p className="agenda-masthead__eyebrow">CRM</p>
          <h1>Agenda Comercial</h1>
          <p className="agenda-masthead__subtitle">
            Compromissos organizados pelo vencimento: atrasadas, hoje, próximos 7 dias e futuras.
          </p>
        </div>
      </header>

      <PermissionGate permission="crm:manage">
        <div className="flex min-w-0 flex-wrap gap-2" role="group" aria-label="Ações rápidas">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <Button
                key={action.type}
                type="button"
                variant="crmSecondary"
                title={action.label}
                onClick={() => openCreate(action.type)}
              >
                <AgendaKindIcon kind={activityKindFromActivityType(action.type)} icon={Icon} />
                {action.label}
              </Button>
            )
          })}
        </div>
      </PermissionGate>

      <section
        className="grid min-w-0 grid-cols-2 gap-3 max-md:order-last min-[768px]:grid-cols-3 min-[1280px]:grid-cols-6"
        aria-label="Indicadores operacionais"
      >
        <Kpi label="Atividades hoje" value={metrics?.today} loading={query.isLoading} />
        <Kpi
          label="Atividades atrasadas"
          value={metrics?.overdue}
          loading={query.isLoading}
        />
        <Kpi
          label="Follow-ups pendentes"
          value={metrics?.followUpsPending}
          loading={query.isLoading}
        />
        <Kpi
          label="Renovações próximas"
          value={metrics?.renewalsUpcoming}
          loading={query.isLoading}
        />
        <Kpi
          label="Reativações hoje"
          value={metrics?.reactivationsToday}
          loading={query.isLoading}
          href="/crm/reativacoes?window=today"
        />
        <Kpi
          label="Reativações atrasadas"
          value={metrics?.reactivationsOverdue}
          loading={query.isLoading}
          href="/crm/reativacoes?window=overdue"
        />
      </section>

      {actionMessage ? (
        <p className="agenda-status shrink-0" role="status">
          {actionMessage}
        </p>
      ) : null}

      <section
        className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3"
        aria-label="Filtros da agenda"
      >
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Cliente ou Lead</span>
          <input
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={partyQuery}
            placeholder="Nome do cliente ou lead"
            onChange={(event) => setPartyQuery(event.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Responsável</span>
          <select
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={ownerId}
            onChange={(event) => setOwnerId(event.target.value)}
          >
            <option value="">Todos</option>
            {owners.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Produto</span>
          <select
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={product}
            onChange={(event) => setProduct(event.target.value)}
          >
            <option value="">Todos</option>
            {products.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Tipo de atividade</span>
          <select
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={type}
            onChange={(event) => setType(event.target.value as CommercialAgendaType | "")}
          >
            {TYPES.map((item) => (
              <option key={item.id || "all"} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Status</span>
          <select
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Todos</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {statusLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Vencimento de</span>
          <input
            type="date"
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={dueFrom}
            onChange={(event) => setDueFrom(event.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-[#5C6578]">Vencimento até</span>
          <input
            type="date"
            className={cn(crmFilterFieldClass, "w-full min-w-0")}
            value={dueTo}
            onChange={(event) => setDueTo(event.target.value)}
          />
        </label>
        <div className="flex min-w-0 items-end">
          <Button
            type="button"
            variant="crmSecondary"
            className="h-9 px-3! text-xs font-semibold"
            onClick={() => {
              setPartyQuery("")
              setOwnerId("")
              setProduct("")
              setType("")
              setStatus("")
              setDueFrom("")
              setDueTo("")
            }}
          >
            Limpar filtros
          </Button>
        </div>
      </section>

      {items.length >= AGENDA_BOARD_LIMIT ? (
        <p className="shrink-0 text-xs text-[#5C6578]">
          A agenda carregou os {AGENDA_BOARD_LIMIT} vencimentos mais antigos. O restante não entra neste quadro.
        </p>
      ) : null}

      <section
        ref={boardRef}
        className="flex h-[32rem] w-full min-w-0 shrink-0 flex-col md:h-[min(40rem,calc(100dvh-18rem))] md:min-h-[24rem]"
        aria-label="Quadro da agenda por prazo"
      >
        {query.isLoading ? (
          <div className="agenda-state">
            <LoadingState label="Carregando agenda…" />
          </div>
        ) : null}
        {query.isError ? (
          <div className="agenda-state">
            <ErrorState
              title="Não foi possível carregar a agenda."
              description={getErrorMessage(query.error, "Erro ao carregar as atividades.")}
              onRetry={() => void query.refetch()}
            />
          </div>
        ) : null}
        {!query.isLoading && !query.isError ? (
          <div className="w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto md:overflow-x-auto md:overflow-y-hidden md:overscroll-x-contain">
            <div className="flex w-full flex-col gap-3 md:inline-flex md:h-full md:w-max md:min-h-full md:flex-row md:flex-nowrap">
              {AGENDA_COLUMNS.map((column) => (
                <AgendaColumn
                  key={column.id}
                  id={column.id}
                  label={column.label}
                  hint={column.hint}
                  items={columns[column.id]}
                  onComplete={complete}
                  onStartReschedule={(current) => {
                    setResultId(null)
                    setResultText("")
                    setRescheduleId(current.id)
                    setRescheduleAt(toDatetimeLocal(current.at))
                  }}
                  onStartResult={(current) => {
                    setRescheduleId(null)
                    setRescheduleAt("")
                    setResultId(current.id)
                    setResultText("")
                  }}
                />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {createMode ? (
        <ActivityFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setCreateMode(null)
          }}
          initialType={createMode ?? undefined}
          presentation="drawer"
          title={createLabel ?? "Nova atividade"}
          description="Confirme o tipo, o vínculo e o horário."
          pending={createActivity.isPending}
          error={createActivity.error}
          onSubmit={submitCreate}
        />
      ) : null}

      {rescheduleItem ? (
        <CrmFormDrawer
          open
          onOpenChange={(open) => {
            if (!open) {
              setRescheduleId(null)
              setRescheduleAt("")
            }
          }}
        >
          <form
            className="flex h-full min-h-0 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              void confirmReschedule(rescheduleItem)
            }}
          >
            <CrmFormDrawerHeader
              icon={CalendarClock}
              title="Reagendar atividade"
              description={partyName(rescheduleItem)}
            />
            <CrmFormDrawerBody className="gap-4 px-5! py-4!">
              <CrmFormDrawerSection title="Novo horário" className="gap-4 p-4!">
                <label className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#5C6578]">
                    Data e horário
                  </span>
                  <input
                    type="datetime-local"
                    className={crmDrawerInputClass}
                    value={rescheduleAt}
                    required
                    onChange={(event) => setRescheduleAt(event.target.value)}
                  />
                </label>
              </CrmFormDrawerSection>
            </CrmFormDrawerBody>
            <CrmFormDrawerFooter>
              <CrmFormDrawerCancel
                onClick={() => {
                  setRescheduleId(null)
                  setRescheduleAt("")
                }}
              />
              <CrmFormDrawerSubmit disabled={!rescheduleAt}>
                Salvar
              </CrmFormDrawerSubmit>
            </CrmFormDrawerFooter>
          </form>
        </CrmFormDrawer>
      ) : null}

      {resultItem ? (
        <CrmFormDrawer
          open
          onOpenChange={(open) => {
            if (!open) {
              setResultId(null)
              setResultText("")
            }
          }}
        >
          <form
            className="flex h-full min-h-0 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              void complete(resultItem, resultText.trim() || undefined)
            }}
          >
            <CrmFormDrawerHeader
              icon={SquarePen}
              title="Registrar resultado"
              description={partyName(resultItem)}
            />
            <CrmFormDrawerBody className="gap-4 px-5! py-4!">
              <CrmFormDrawerSection title="Resultado do contato" className="gap-4 p-4!">
                <label className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[#5C6578]">
                    Resultado
                  </span>
                  <input
                    className={crmDrawerInputClass}
                    placeholder="Resultado do contato"
                    value={resultText}
                    onChange={(event) => setResultText(event.target.value)}
                  />
                </label>
              </CrmFormDrawerSection>
            </CrmFormDrawerBody>
            <CrmFormDrawerFooter>
              <CrmFormDrawerCancel
                onClick={() => {
                  setResultId(null)
                  setResultText("")
                }}
              />
              <CrmFormDrawerSubmit>Salvar</CrmFormDrawerSubmit>
            </CrmFormDrawerFooter>
          </form>
        </CrmFormDrawer>
      ) : null}
    </div>
  )
}

const kpiClassName =
  "flex min-h-[4.75rem] min-w-0 flex-col justify-center gap-2 rounded-xl border border-[#D6CFC4] bg-white px-3.5! py-3! text-[#10294B] shadow-[0_1px_2px_rgb(16_41_75/0.04)]"

function Kpi({
  label,
  value,
  loading,
  href,
}: {
  label: string
  value?: number
  loading?: boolean
  href?: string
}) {
  const body = (
    <>
      <p className="text-xs font-medium text-[#5C6578]">{label}</p>
      <p className="text-2xl font-semibold leading-none tracking-tight text-[#10294B] tabular-nums">
        {loading ? "—" : (value ?? 0)}
      </p>
    </>
  )

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          kpiClassName,
          "transition-colors hover:border-[#C09048] focus-visible:ring-2 focus-visible:ring-[#10294B]/30 focus-visible:outline-none",
        )}
        title="Abrir Reativações"
      >
        {body}
      </Link>
    )
  }

  return <article className={kpiClassName}>{body}</article>
}

function statusTone(status: string) {
  const key = status.toLowerCase()
  if (key === "completed") return "success"
  if (key === "overdue") return "danger"
  if (key === "canceled" || key === "cancelled") return "neutral"
  if (key === "pending") return "info"
  return "neutral"
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("agenda-badge", `agenda-badge--${statusTone(status)}`)}>
      {statusLabel(status)}
    </span>
  )
}

function AgendaColumn({
  id,
  label,
  hint,
  items,
  onComplete,
  onStartReschedule,
  onStartResult,
}: {
  id: AgendaColumnId
  label: string
  hint: string
  items: CommercialAgendaItem[]
  onComplete: (item: CommercialAgendaItem, outcome?: string) => void
  onStartReschedule: (item: CommercialAgendaItem) => void
  onStartResult: (item: CommercialAgendaItem) => void
}) {
  const overdue = id === "overdue"
  return (
    <section
      data-agenda-column={id}
      className={cn(
        "flex min-h-48 w-full min-w-0 flex-col rounded-xl border bg-white md:h-full md:w-[20rem] md:shrink-0",
        overdue ? "border-[#c0392b]/40" : "border-[#D6CFC4]",
      )}
      aria-label={label}
    >
      <header className="flex items-start justify-between gap-2 border-b border-[#E8E1D6] px-3! py-3!">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#10294B]">{label}</h2>
          <p className="text-xs text-[#5C6578]">{hint}</p>
        </div>
        <span className="rounded-full bg-[#F6F1E8] px-2! py-0.5! text-xs font-semibold text-[#10294B] tabular-nums">
          {items.length}
        </span>
      </header>
      <div className="flex flex-col gap-2 p-2! md:min-h-0 md:flex-1 md:overflow-y-auto">
        {items.length === 0 ? (
          <p className="px-2! py-6! text-center text-sm text-[#5C6578]">
            Nenhum compromisso neste prazo.
          </p>
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className={cn(
                "flex min-w-0 flex-col gap-2 rounded-lg border bg-[#FFFCFA] px-3! py-3!",
                overdue ? "border-[#c0392b]/50" : "border-[#E8E1D6]",
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <TypeBadge type={item.type} label={item.typeLabel} />
                <StatusBadge status={item.status} />
              </div>
              <p className="truncate text-sm font-semibold text-[#10294B]" title={partyName(item)}>
                {partyName(item)}
              </p>
              {item.product ? (
                <p className="truncate text-xs text-[#5C6578]" title={item.product}>
                  Produto: {item.product}
                </p>
              ) : null}
              <p className="truncate text-xs text-[#5C6578]">
                Responsável: {item.ownerName ?? "—"}
              </p>
              <p
                className={cn(
                  "text-xs font-medium tabular-nums",
                  overdue ? "text-[#c0392b]" : "text-[#10294B]",
                )}
              >
                {formatDateTime(item.at)}
              </p>
              <AgendaActions
                item={item}
                onComplete={onComplete}
                onStartReschedule={onStartReschedule}
                onStartResult={onStartResult}
              />
            </article>
          ))
        )}
      </div>
    </section>
  )
}

const agendaActionClass =
  "h-9 w-auto max-w-full min-w-0 justify-center gap-1.5 px-2.5! text-xs font-semibold"

function AgendaActions({
  item,
  onComplete,
  onStartReschedule,
  onStartResult,
}: {
  item: CommercialAgendaItem
  onComplete: (item: CommercialAgendaItem, outcome?: string) => void
  onStartReschedule: (item: CommercialAgendaItem) => void
  onStartResult: (item: CommercialAgendaItem) => void
}) {
  return (
    <div className="agenda-actions min-w-0!">
      <PermissionGate permission="crm:manage">
        {item.source === "activity" || item.source === "follow_up" ? (
          <>
            <Button
              type="button"
              variant="crmSecondary"
              className={agendaActionClass}
              title="Concluir"
              onClick={() => onComplete(item)}
            >
              <Check className="size-3.5 shrink-0" aria-hidden />
              Concluir
            </Button>
            <Button
              type="button"
              variant="crmSecondary"
              className={agendaActionClass}
              title="Reagendar"
              onClick={() => onStartReschedule(item)}
            >
              <CalendarClock className="size-3.5 shrink-0" aria-hidden />
              Reagendar
            </Button>
            <Button
              type="button"
              variant="crmSecondary"
              className={agendaActionClass}
              title="Registrar resultado"
              onClick={() => onStartResult(item)}
            >
              <SquarePen className="size-3.5 shrink-0" aria-hidden />
              Registrar resultado
            </Button>
          </>
        ) : null}
      </PermissionGate>
      {item.leadId ? (
        <Link
          href={`/leads?lead=${item.leadId}`}
          title="Abrir Lead"
          className={cn(buttonVariants({ variant: "crmSecondary" }), agendaActionClass)}
        >
          <UserRound className="size-3.5 shrink-0" aria-hidden />
          Abrir Lead
        </Link>
      ) : null}
      {item.customerId ? (
        <Link
          href={`/crm/clientes?customer=${item.customerId}&sheet=v2`}
          title="Abrir Cliente"
          className={cn(buttonVariants({ variant: "crmSecondary" }), agendaActionClass)}
        >
          <UserRoundCheck className="size-3.5 shrink-0" aria-hidden />
          Abrir Cliente
        </Link>
      ) : null}
      {item.dealId ? (
        <Link
          href={`/crm/negocios?deal=${item.dealId}`}
          title="Abrir negócio"
          className={cn(buttonVariants({ variant: "crmSecondary" }), agendaActionClass)}
        >
          <SquarePen className="size-3.5 shrink-0" aria-hidden />
          Abrir negócio
        </Link>
      ) : null}
    </div>
  )
}
