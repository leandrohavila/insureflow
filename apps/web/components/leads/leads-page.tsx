"use client"

import {
  Profiler,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  CalendarClock,
  CircleCheck,
  CircleDashed,
  Clock,
  Briefcase,
  ExternalLink,
  Eye,
  Mail,
  MoreHorizontal,
  Phone,
  Upload,
  UserPlus,
} from "lucide-react"
import { PermissionGate } from "@/components/auth/permission-gate"
import {
  useCanManage,
  usePermission,
  useSession,
  useShowMineLeadsFilter,
} from "@/components/auth/session-provider"
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon"
import { ConvertLeadDialog } from "@/components/leads/convert-lead-dialog"
import { LeadCreateEmptyActions, LeadCreateMenu } from "@/components/leads/lead-create-menu"
import { LeadCaptureMetricsGrid } from "@/components/leads/lead-capture-metrics"
import { LeadDialog } from "@/components/leads/lead-dialog"
import { LeadDetailSheet } from "@/components/leads/lead-detail-sheet"
import { LeadActionMenuContent } from "@/components/leads/lead-action-menu"
import { LeadListMobile } from "@/components/leads/lead-list-mobile"
import { LeadSheetV2 } from "@/components/leads/lead-sheet-v2"
import {
  LEAD_STATUS_LABEL,
  LEAD_STATUS_TONE,
} from "@/components/leads/lead-shared"
import { StatusPill } from "@/components/crm/primitives"
import {
  commercialPageClass,
  commercialTableWrapClass,
} from "@/components/crm/commercial-light-shell"
import { ActivityFormDialog } from "@/components/activities/activity-form-dialog"
import { QuestionnaireSubmissionDetailSheet } from "@/components/questionnaires/questionnaire-submission-detail-sheet"
import { IntelligentFormWizard } from "@/components/questionnaires/intelligent-form-wizard"
import { IntelligentQuestionnaireShareDialog } from "@/components/questionnaires/intelligent-questionnaire-share-dialog"
import { QuestionnaireSubmissionDialog } from "@/components/questionnaires/questionnaire-submission-dialog"
import { ActionToast } from "@/components/shared"
import {
  ContentContainer,
  DataTable,
  FilterBar,
  FilterSearch,
  FilterSelect,
  FilterText,
  OperationalPageLayout,
  OperationalWorkspace,
  OperationalWorkspaceMain,
  OperationalWorkspaceMetrics,
  OperationalWorkspaceToolbar,
  PageContainer,
  PageHeader,
  PageActions,
  PageActionsGroup,
  type DataTableColumn,
} from "@/components/design-system"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { getErrorMessage } from "@/lib/data-access"
import { queryKeys } from "@/lib/data-access/query-keys"
import type {
  Lead,
  LeadListFilters,
  LeadListSort,
  LeadStatus,
} from "@/lib/data-access/modules/leads"
import type { QuestionnaireSubmission } from "@/lib/data-access/modules/questionnaires"
import {
  fetchQuestionnaireSubmission,
  fetchQuestionnaireSubmissions,
} from "@/lib/data-access/modules/questionnaires"
import { questionnaireCanContinue } from "@/lib/questionnaires/lead-questionnaire-summary"
import {
  resolveSubmissionBranch,
  selectLeadDraftToResume,
  submissionBelongsToLead,
} from "@/lib/questionnaires/resume-lead-draft"
import {
  fetchLead,
  LEAD_STATUSES,
  useConvertLead,
  useCreateLead,
  useDeleteLead,
  useLeads,
  useUpdateLead,
} from "@/lib/data-access/modules/leads"
import { shouldShowPageLeadSaveError } from "@/lib/data-access/modules/leads/lead-dialog-form"
import { resetLeadSaveMutations } from "@/lib/data-access/modules/leads/lead-dialog-mutations"
import { NEXT_CONTACT_ACTIVITY_OPTIONS } from "@/lib/data-access/modules/leads/lead-next-contact-form"
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value"
import { useBusinessUnits } from "@/lib/data-access/modules/business-units"
import {
  CrmFilterChip,
  crmFilterCardClass,
  crmFilterFieldClass,
} from "@/components/crm/crm-controls"
import { computeLeadCaptureMetrics } from "@/lib/leads/lead-capture-metrics"
import { useLeadCaptureMetrics } from "@/lib/leads/use-lead-capture-metrics"
import {
  defaultInterestsForLeadIntent,
  leadIntentFromUnitType,
  parseLeadCreateIntent,
  type LeadCreateIntent,
} from "@/lib/leads/lead-intent"
import {
  INTEREST_CATEGORIES,
  INTEREST_CATEGORY_LABELS,
  type InterestCategory,
} from "@/lib/business-units/constants"
import { closeEntitySheetNavigation } from "@/lib/crm/entity-sheet-navigation"
import { dsContentLayoutVariant } from "@/lib/design-system"
import { isLeadConverted, leadOwnerDisplayName } from "@/lib/leads/lead-owner"
import { leadPipelinePresentation } from "@/lib/leads/lead-pipeline-clarity"
import { stageLabelMap, useCrmDeals } from "@/lib/data-access/modules/crm"
import {
  deriveLeadOperationalBadges,
  deriveLeadPriority,
  LEAD_OPERATIONAL_BADGE_LABEL,
  LEAD_PRIORITY_LABEL,
  leadWhatsAppHref,
} from "@/lib/leads/lead-operational-signals"
import { useCreateActivity } from "@/lib/data-access/modules/activities"
import { activityTypeSubjects } from "@/lib/crm/activity-labels"
import {
  LEAD_CONTACT_ACTIVITY_TYPES,
  LEAD_SCHEDULE_ACTIVITY_TYPES,
} from "@/lib/leads/lead-detail-view"
import {
  bug010LeadCreateLog,
  bug010LeadCreateProfiler,
  bug010LeadCreateStart,
} from "@/lib/performance/bug010-lead-create"
import {
  bug010DrawerLog,
  bug010DrawerSetState,
} from "@/lib/performance/bug010-drawer-flow"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 25
const SEARCH_DEBOUNCE_MS = 400

function createLeadIdempotencyKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `lead-create-${crypto.randomUUID()}`
  }

  return `lead-create-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const sortLabels: Record<LeadListSort, string> = {
  recent: "Mais recentes",
  oldest: "Mais antigos",
  name: "Nome",
  lastContact: "Última interação",
}

const statusLabels = LEAD_STATUS_LABEL

const leadActionButtonClass =
  "h-8 w-auto max-w-full min-w-0 justify-center gap-1 overflow-hidden px-2.5! text-xs font-semibold"

function LeadIconButton({
  label,
  disabled,
  onClick,
  tone = "muted",
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  tone?: "phone" | "whatsapp" | "schedule" | "view" | "muted"
  children: ReactNode
}) {
  const toneClass = {
    phone: "text-[var(--crm-pill-success-fg)]",
    whatsapp: "text-[var(--avila-action-whatsapp-hover)]",
    schedule: "text-[var(--crm-pill-warn-fg)]",
    view: "text-[var(--commercial-ink)]",
    muted: "text-[var(--commercial-muted)]",
  }[tone]
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation()
              onClick()
            }}
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#D6CFC4] bg-white transition-colors hover:bg-[#F6F1E8] focus-visible:ring-2 focus-visible:ring-[#10294B]/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
              toneClass,
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

const AVATAR_TONES = [
  "bg-[var(--avila-gold-600)]/18 text-[var(--avila-navy-900)]",
  "bg-info/15 text-info",
  "bg-success/15 text-success",
  "bg-warning/20 text-warning-foreground",
  "bg-primary/10 text-primary",
]

function avatarTone(name: string) {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash + name.charCodeAt(index)) % AVATAR_TONES.length
  }
  return AVATAR_TONES[hash] ?? AVATAR_TONES[0]
}

function formatLeadMoment(iso?: string | null) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const time = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })
  const startOfDay = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const diffDays = Math.round(
    (startOfDay(date) - startOfDay(new Date())) / 86_400_000,
  )
  if (diffDays === 0) return `Hoje, ${time}`
  if (diffDays === -1) return `Ontem, ${time}`
  if (diffDays === 1) return `Amanhã, ${time}`
  return `${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}, ${time}`
}

function nextContactActivityLabel(type?: string | null) {
  return (
    NEXT_CONTACT_ACTIVITY_OPTIONS.find((item) => item.value === type)?.label ??
    null
  )
}

function BusinessUnitFilter({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const { data: units = [] } = useBusinessUnits()
  return (
    <FilterSelect
      showLabel
      label="Empresa"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(crmFilterFieldClass, "min-w-[8.5rem]")}
      options={[
        { value: "all", label: "Todas" },
        ...units.map((unit) => ({ value: unit.id, label: unit.name })),
      ]}
    />
  )
}

export function LeadsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [searchInput, setSearchInput] = useState("")
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS)
  const [status, setStatus] = useState<LeadStatus | "all">("all")
  const [source, setSource] = useState("")
  const [businessUnitId, setBusinessUnitId] = useState("all")
  const [interestCategory, setInterestCategory] = useState<
    InterestCategory | "all"
  >("all")
  const [period, setPeriod] = useState<"all" | "7" | "30" | "90">("all")
  const [sort, setSort] = useState<LeadListSort>("recent")
  const [mineOnly, setMineOnly] = useState(false)
  const { data: businessUnits = [] } = useBusinessUnits()
  const [activityIntent, setActivityIntent] = useState<{
    lead: Lead
    mode: "contact" | "schedule"
  } | null>(null)
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [questionnaireLead, setQuestionnaireLead] = useState<Lead | null>(null)
  const [questionnaireResume, setQuestionnaireResume] = useState<{
    submissionId: string
    templateId: string
  } | null>(null)
  const [questionnaireResumeToast, setQuestionnaireResumeToast] = useState<
    string | null
  >(null)
  const questionnaireResumeRequestRef = useRef(0)
  const [shareQuestionnaireLead, setShareQuestionnaireLead] =
    useState<Lead | null>(null)
  const [intelligentForm, setIntelligentForm] = useState<{
    lead: Lead
    templateId: string | null
    submissionId: string | null
  } | null>(null)
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null)
  const [leadCreateToast, setLeadCreateToast] = useState<string | null>(null)
  const [convertTarget, setConvertTarget] = useState<Lead | null>(null)
  const createSubmitLockRef = useRef(false)
  const createIdempotencyKeyRef = useRef<string | null>(null)
  const dialogOpenRef = useRef(dialogOpen)
  const leadDialogSubmitLockedRef = useRef(false)
  const leadCreatePerfRef = useRef<{
    traceId: string
    submitStartedAt: number
  } | null>(null)
  const previousDialogOpenRef = useRef(dialogOpen)
  const convertSubmitLockRef = useRef(false)
  const convertDialogEpochRef = useRef(0)
  const convertDialogClosedRef = useRef(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [detailLead, setDetailLead] = useState<Lead | null>(null)
  // Quando o flag ?sheet=v2 está ON e o usuário clica "Editar dados do lead"
  // dentro do LeadSheetV2 (que é leitura-primeiro), forçamos o fallback para o
  // LeadDialog legado. Isso evita criar formulário inline (fora do escopo) e
  // garante paridade funcional com o fluxo atual.
  const [createIntent, setCreateIntent] =
    useState<LeadCreateIntent>("insurance")
  const defaultInterestCategories = useMemo(
    () => defaultInterestsForLeadIntent(createIntent),
    [createIntent],
  )
  const [forceLegacyForm, setForceLegacyForm] = useState(false)
  const { session } = useSession()
  const canManageLeads = useCanManage("leads:view")
  const canConvertLeads = usePermission("leads:manage")
  const canViewDeals = usePermission("crm:view")
  const canManageQuestionnaires = useCanManage("questionnaires:view")
  const showMineFilter = useShowMineLeadsFilter()
  // Feature flag de rollout do LeadSheetV2 — espelho de `?sheet=v2` do
  // `DealsPage`. Default = legado, opt-in via querystring. Quando OFF, o
  // sheet v2 nem é montado, garantindo zero impacto sobre usuários atuais.
  const isLeadSheetV2 = searchParams.get("sheet") === "v2"

  const filters = useMemo<LeadListFilters>(
    () => ({
      search,
      status,
      source,
      mine: mineOnly,
      businessUnitId: businessUnitId === "all" ? undefined : businessUnitId,
      interestCategory:
        interestCategory === "all" ? undefined : interestCategory,
      createdWithinDays: period === "all" ? undefined : Number(period) as 7 | 30 | 90,
      sort,
      page,
      limit: PAGE_SIZE,
    }),
    [businessUnitId, interestCategory, mineOnly, page, period, search, sort, source, status],
  )

  /** Contadores alinhados ao mesmo escopo da lista (sem filtro de status). */
  const indicatorFilters = useMemo<LeadListFilters>(
    () => ({
      search,
      source,
      mine: mineOnly,
      businessUnitId: businessUnitId === "all" ? undefined : businessUnitId,
      interestCategory:
        interestCategory === "all" ? undefined : interestCategory,
      createdWithinDays: period === "all" ? undefined : Number(period) as 7 | 30 | 90,
      page: 1,
      limit: 1,
    }),
    [businessUnitId, interestCategory, mineOnly, period, search, source],
  )

  const leadsQuery = useLeads(filters)
  const indicatorsQuery = useLeads(indicatorFilters)
  const listAlignedMetrics = useMemo(
    () =>
      computeLeadCaptureMetrics({
        total: indicatorsQuery.data?.meta.total ?? 0,
        insurance: 0,
        realEstate: 0,
        counts: indicatorsQuery.data?.meta.counts ?? null,
      }),
    [indicatorsQuery.data?.meta.counts, indicatorsQuery.data?.meta.total],
  )
  const captureMetrics = useLeadCaptureMetrics()
  const createLead = useCreateLead()
  const updateLead = useUpdateLead(filters)
  const deleteLead = useDeleteLead(filters)
  const convertLead = useConvertLead(filters)
  const createActivity = useCreateActivity({
    leadId: activityIntent?.lead.id,
  })
  const createLeadResetRef = useRef(createLead.reset)
  const updateLeadResetRef = useRef(updateLead.reset)

  useEffect(() => {
    dialogOpenRef.current = dialogOpen
    bug010DrawerSetState({ dialogOpen })
  }, [dialogOpen])

  useEffect(() => {
    createLeadResetRef.current = createLead.reset
    updateLeadResetRef.current = updateLead.reset
  }, [createLead.reset, updateLead.reset])

  useEffect(() => {
    return () => {
      createLeadResetRef.current()
      updateLeadResetRef.current()
    }
  }, [])

  const resetLeadSaveMutationsState = useCallback((caller = "unknown") => {
    bug010DrawerLog(`resetLeadSaveMutationsState(${caller})`, {
      status: createLead.status,
      isPending: createLead.isPending,
    })
    console.log("[RESET] caller =", caller)
    console.log("[RESET] createLead.reset() chamado")
    console.log("[RESET] mutation.status", createLead.status)
    console.log("[RESET] mutation.isPending", createLead.isPending)
    console.log("[RESET] dialogOpen", dialogOpenRef.current)
    console.log("[RESET] submitLocked", leadDialogSubmitLockedRef.current)
    resetLeadSaveMutations(createLead, updateLead)
  }, [createLead, updateLead])

  const openLeadDialog = useCallback(
    (lead: Lead | null = null, intent?: LeadCreateIntent) => {
      resetLeadSaveMutationsState("openLeadDialog")
      if (!lead) {
        createSubmitLockRef.current = false
        createIdempotencyKeyRef.current = null
        setCreateIntent(intent ?? "insurance")
      } else {
        setCreateIntent(leadIntentFromUnitType(lead.businessUnit?.type))
      }
      setEditingLead(lead)
      setDialogOpen(true)
    },
    [resetLeadSaveMutationsState],
  )

  const openLeadDetails = useCallback(
    (lead: Lead) => {
      if (isLeadSheetV2) {
        openLeadDialog(lead)
        return
      }
      setDetailLead(lead)
    },
    [isLeadSheetV2, openLeadDialog],
  )

  useEffect(() => {
    console.log("[DRAWER] dialogOpen =", dialogOpen)
    bug010DrawerLog("dialogOpen effect", {
      status: createLead.status,
      isPending: createLead.isPending,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- BUG-010: snapshot on dialogOpen only
  }, [dialogOpen])

  useEffect(() => {
    console.log("[DRAWER] mutation.isPending =", createLead.isPending)
    bug010DrawerSetState({
      status: createLead.status,
      isPending: createLead.isPending,
    })
    bug010DrawerLog("mutation state effect", {
      status: createLead.status,
      isPending: createLead.isPending,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- BUG-010: snapshot on isPending only
  }, [createLead.isPending])

  useEffect(() => {
    if (
      previousDialogOpenRef.current &&
      !dialogOpen &&
      leadCreatePerfRef.current
    ) {
      bug010LeadCreateLog(
        "Modal fechado/render aplicado",
        {
          totalSinceSubmitMs: Number(
            (
              performance.now() - leadCreatePerfRef.current.submitStartedAt
            ).toFixed(2),
          ),
        },
        leadCreatePerfRef.current.traceId,
      )
      leadCreatePerfRef.current = null
    }
    previousDialogOpenRef.current = dialogOpen
  }, [dialogOpen])

  const showPageLeadSaveError = shouldShowPageLeadSaveError(
    dialogOpen,
    Boolean(createLead.error || updateLead.error),
  )
  const pageLeadError = showPageLeadSaveError
    ? (createLead.error ?? updateLead.error)
    : convertLead.error

  const syncLeadUrlParams = useCallback(
    (updates: { lead?: string | null; convert?: string | null }) => {
      const params = new URLSearchParams(searchParams.toString())
      if (updates.lead !== undefined) {
        if (updates.lead) params.set("lead", updates.lead)
        else params.delete("lead")
      }
      if (updates.convert !== undefined) {
        if (updates.convert) params.set("convert", updates.convert)
        else params.delete("convert")
      }
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const closeLeadDetails = useCallback(() => {
    setDetailLead(null)
    if (searchParams.get("lead")) syncLeadUrlParams({ lead: null })
  }, [searchParams, syncLeadUrlParams])

  const closeConvertDialog = useCallback(() => {
    convertDialogEpochRef.current += 1
    convertDialogClosedRef.current = true
    setConvertTarget(null)
    setDialogOpen(false)
    setEditingLead(null)
    setForceLegacyForm(false)
    syncLeadUrlParams({ lead: null, convert: null })
  }, [syncLeadUrlParams])

  const resumeLeadDraft = useCallback(
    async (
      lead: Lead,
      draftHint: { id: string; templateId: string } | null,
      options?: { requireDraft?: boolean },
    ) => {
      const requestId = ++questionnaireResumeRequestRef.current
      setQuestionnaireLead(null)
      setQuestionnaireResume(null)
      setIntelligentForm(null)

      try {
        let draft = draftHint
        if (!draft) {
          const list = await fetchQuestionnaireSubmissions({
            leadId: lead.id,
            page: 1,
            limit: 20,
          })
          draft = selectLeadDraftToResume(list.data)
        }

        if (!draft) {
          if (requestId !== questionnaireResumeRequestRef.current) return
          if (options?.requireDraft) {
            setQuestionnaireResumeToast(
              "Não encontramos o questionário em rascunho deste lead.",
            )
            return
          }
          setQuestionnaireLead(lead)
          return
        }

        const submission = await fetchQuestionnaireSubmission(draft.id)
        if (requestId !== questionnaireResumeRequestRef.current) return

        if (!submissionBelongsToLead(submission, lead.id)) {
          setQuestionnaireResumeToast(
            "O rascunho encontrado não pertence a este lead.",
          )
          return
        }
        if (!questionnaireCanContinue(submission.status)) {
          setQuestionnaireResumeToast(
            "Este questionário não está mais em rascunho.",
          )
          return
        }

        if (resolveSubmissionBranch(submission)) {
          setIntelligentForm({
            lead,
            templateId: submission.templateId,
            submissionId: submission.id,
          })
          return
        }

        setQuestionnaireResume({
          submissionId: submission.id,
          templateId: submission.templateId,
        })
        setQuestionnaireLead(lead)
      } catch (error) {
        if (requestId !== questionnaireResumeRequestRef.current) return
        setQuestionnaireResumeToast(
          getErrorMessage(
            error,
            "Não foi possível recuperar o questionário em rascunho.",
          ),
        )
      }
    },
    [],
  )

  const openConvertDialog = useCallback(
    (lead: Lead) => {
      // Fechamos o sheet/dialog ANTES de abrir o ConvertLeadDialog para evitar
      // stacking de portais (dois Sheets/Dialogs no mesmo eixo lateral). Mesmo
      // padrão usado pelo fluxo legado — apenas inclui o reset do flag local.
      convertDialogClosedRef.current = false
      setDialogOpen(false)
      setEditingLead(null)
      setForceLegacyForm(false)
      setConvertTarget(lead)
      syncLeadUrlParams({ lead: null, convert: lead.id })
    },
    [syncLeadUrlParams],
  )

  const createQueryHandledRef = useRef<string | null>(null)

  useEffect(() => {
    const raw = searchParams.get("create")
    const intent = parseLeadCreateIntent(raw)
    if (!intent || !canManageLeads) return
    if (createQueryHandledRef.current === raw) return
    createQueryHandledRef.current = raw
    openLeadDialog(null, intent)
    const params = new URLSearchParams(searchParams.toString())
    params.delete("create")
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [canManageLeads, openLeadDialog, pathname, router, searchParams])

  useEffect(() => {
    const convertId = searchParams.get("convert")
    const leadId = searchParams.get("lead")
    const deepLinkId = convertId ?? leadId
    if (!deepLinkId) {
      convertDialogClosedRef.current = false
      return
    }
    if (convertId && convertDialogClosedRef.current) return

    const epoch = convertDialogEpochRef.current
    let cancelled = false
    void fetchLead(deepLinkId)
      .then((lead) => {
        if (cancelled || epoch !== convertDialogEpochRef.current) return
        if (convertId) {
          if (convertDialogClosedRef.current) return
          if (lead.status === "converted") {
            syncLeadUrlParams({ lead: null, convert: null })
            return
          }
          setConvertTarget(lead)
          setDialogOpen(false)
          setEditingLead(null)
          return
        }
        openLeadDetails(lead)
      })
      .catch(() => {
        // lead inexistente ou sem permissão — ignorar
      })

    return () => {
      cancelled = true
    }
  }, [openLeadDetails, searchParams, syncLeadUrlParams])

  const leads = useMemo(
    () => leadsQuery.data?.data ?? [],
    [leadsQuery.data?.data],
  )
  const visibleLeads = leads
  const meta = leadsQuery.data?.meta
  const leadCountLabel =
    leadsQuery.isError && meta?.total == null
      ? "—"
      : String(meta?.total ?? leads.length)
  const hasConvertedOnPage = visibleLeads.some((row) => Boolean(row.dealId))
  const dealsForStage = useCrmDeals({ enabled: hasConvertedOnPage })
  const stageByDealId = useMemo(() => {
    const map = new Map<string, string>()
    for (const deal of dealsForStage.data ?? []) {
      map.set(deal.id, stageLabelMap[deal.stage] ?? deal.stage)
    }
    return map
  }, [dealsForStage.data])
  const activeFilterCount =
    (searchInput.trim() ? 1 : 0) +
    (status !== "all" ? 1 : 0) +
    (source.trim() ? 1 : 0) +
    (businessUnitId !== "all" ? 1 : 0) +
    (interestCategory !== "all" ? 1 : 0) +
    (period !== "all" ? 1 : 0) +
    (sort !== "recent" ? 1 : 0) +
    (mineOnly ? 1 : 0)
  const appliedFilters = useMemo(() => {
    const unitName = businessUnits.find((unit) => unit.id === businessUnitId)?.name
    const periodLabel =
      period === "7" ? "7 dias" : period === "30" ? "30 dias" : period === "90" ? "90 dias" : null
    return [
      searchInput.trim()
        ? {
            id: "search",
            label: `Busca: ${searchInput.trim()}`,
            clear: () => setSearchInput(""),
          }
        : null,
      status !== "all"
        ? {
            id: "status",
            label: `Status: ${statusLabels[status]}`,
            clear: () => setStatus("all"),
          }
        : null,
      mineOnly
        ? { id: "mine", label: "Meus leads", clear: () => setMineOnly(false) }
        : null,
      source.trim()
        ? {
            id: "source",
            label: `Origem: ${source.trim()}`,
            clear: () => setSource(""),
          }
        : null,
      interestCategory !== "all"
        ? {
            id: "interest",
            label: INTEREST_CATEGORY_LABELS[interestCategory],
            clear: () => setInterestCategory("all"),
          }
        : null,
      periodLabel
        ? {
            id: "period",
            label: periodLabel,
            clear: () => setPeriod("all"),
          }
        : null,
      businessUnitId !== "all"
        ? {
            id: "unit",
            label: unitName ?? "Empresa",
            clear: () => setBusinessUnitId("all"),
          }
        : null,
      sort !== "recent"
        ? {
            id: "sort",
            label: `Ordem: ${sortLabels[sort]}`,
            clear: () => setSort("recent"),
          }
        : null,
    ].filter((item) => item != null)
  }, [
    businessUnitId,
    businessUnits,
    interestCategory,
    mineOnly,
    period,
    searchInput,
    sort,
    source,
    status,
  ])

  useEffect(() => {
    if (!showMineFilter && mineOnly) {
      setMineOnly(false)
    }
  }, [mineOnly, showMineFilter])

  useEffect(() => {
    setPage(1)
  }, [businessUnitId, interestCategory, mineOnly, period, search, sort, source, status])

  async function openLeadById(id: string) {
    const lead = await queryClient.fetchQuery({
      queryKey: queryKeys.leads.detail(id),
      queryFn: () => fetchLead(id),
    })
    openLeadDialog(lead)
  }

  const columns = useMemo<DataTableColumn<Lead>[]>(
    () => [
      {
        key: "name",
        header: "Lead",
        sticky: "left",
        className:
          "w-[200px] min-w-[180px] max-w-[240px] overflow-hidden static! left-auto! z-auto! shadow-none! backdrop-blur-none!",
        render: (row) => {
          const priority = deriveLeadPriority(row)
          const badges = deriveLeadOperationalBadges(row)
          return (
            <div className="flex w-full min-w-0 items-center gap-2.5 py-0.5">
              <Avatar className="size-9 shrink-0">
                <AvatarFallback
                  className={cn(
                    "text-[11px] font-semibold",
                    avatarTone(row.name),
                  )}
                >
                  {row.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 leading-tight">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <p className="line-clamp-2 w-full text-left text-sm font-semibold leading-5 tracking-tight break-words text-[var(--commercial-ink)]" />
                    }
                  >
                    {row.name}
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs text-left whitespace-normal">
                    {row.name}
                  </TooltipContent>
                </Tooltip>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-full px-1.5! py-0.5! text-[10px] font-semibold",
                      priority === "high" &&
                        "bg-[var(--crm-pill-danger-bg)] text-[var(--crm-pill-danger-fg)]",
                      priority === "medium" &&
                        "bg-[var(--crm-pill-warn-bg)] text-[var(--crm-pill-warn-fg)]",
                      priority === "low" &&
                        "bg-[var(--crm-pill-neutral-bg)] text-[var(--commercial-muted)]",
                    )}
                  >
                    {LEAD_PRIORITY_LABEL[priority]}
                  </span>
                  {badges.map((badge) => (
                    <span
                      key={badge}
                      className={cn(
                        "text-[11px] font-medium",
                        badge === "no_contact" &&
                          "text-[var(--crm-pill-info-fg)]",
                        badge === "contact_today" &&
                          "text-[var(--crm-pill-success-fg)]",
                        badge === "overdue" &&
                          "text-[var(--crm-pill-danger-fg)]",
                        badge === "renewal_soon" &&
                          "text-[var(--crm-pill-warn-fg)]",
                      )}
                    >
                      {LEAD_OPERATIONAL_BADGE_LABEL[badge]}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        },
      },
      {
        key: "contact",
        header: "Contato",
        className: "w-[168px] min-w-[148px] max-w-[200px] overflow-hidden",
        render: (row) => (
          <div className="flex w-full min-w-0 flex-col justify-center gap-1 text-[13px] leading-snug text-[var(--commercial-ink)]">
            {row.phone ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span className="flex w-full min-w-0 items-center gap-1.5" />
                  }
                >
                  <Phone className="size-3.5 shrink-0 text-[var(--crm-pill-success-fg)]" />
                  <span className="min-w-0 truncate">{row.phone}</span>
                </TooltipTrigger>
                <TooltipContent>{row.phone}</TooltipContent>
              </Tooltip>
            ) : null}
            {row.email ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span className="flex w-full min-w-0 items-center gap-1.5" />
                  }
                >
                  <Mail className="size-3.5 shrink-0 text-[var(--crm-pill-info-fg)]" />
                  <span className="min-w-0 truncate">{row.email}</span>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-left whitespace-normal">
                  {row.email}
                </TooltipContent>
              </Tooltip>
            ) : null}
            {!row.email && !row.phone ? "—" : null}
          </div>
        ),
      },
      {
        key: "status",
        header: "Status",
        className: "w-[108px] min-w-[96px] max-w-[120px] overflow-hidden",
        render: (row) => (
          <StatusPill tone={LEAD_STATUS_TONE[row.status]} size="sm">
            {LEAD_STATUS_LABEL[row.status]}
          </StatusPill>
        ),
      },
      {
        key: "owner",
        header: "Responsável",
        hideOnMobile: true,
        className: "w-[120px] min-w-[100px] max-w-[140px] overflow-hidden",
        render: (row) => {
          const owner = leadOwnerDisplayName(row) || "—"
          return (
            <span
              className="block truncate text-sm text-[var(--commercial-ink)]"
              title={owner}
            >
              {owner}
            </span>
          )
        },
      },
      {
        key: "source",
        header: "Origem",
        hideOnMobile: true,
        className: "w-[110px] min-w-[96px] max-w-[140px] overflow-hidden",
        render: (row) => (
          <span
            className="block truncate text-sm text-[var(--commercial-ink)]"
            title={row.source || undefined}
          >
            {row.source || "—"}
          </span>
        ),
      },
      {
        key: "lastInteraction",
        header: "Última interação",
        hideOnMobile: true,
        className: "w-[128px] min-w-[112px] max-w-[148px] overflow-hidden",
        render: (row) => {
          const when = formatLeadMoment(
            row.lastInteractionAt ?? row.lastContactAt,
          )
          const label = when ?? "Sem interação"
          return (
            <span
              className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-sm text-[var(--commercial-ink)]"
              title={label}
            >
              <CalendarClock className="size-3.5 shrink-0 text-[var(--commercial-muted)]" />
              <span className="min-w-0 truncate">{label}</span>
            </span>
          )
        },
      },
      {
        key: "pipeline",
        header: "Negócio",
        className: "w-[148px] min-w-[132px] max-w-[180px] overflow-hidden",
        render: (row) => {
          const stage = row.dealId ? stageByDealId.get(row.dealId) : null
          const view = leadPipelinePresentation(row, stage)
          const PipelineIcon = view.converted ? CircleCheck : CircleDashed
          return (
            <div
              className="flex flex-col gap-1.5"
              onClick={(event) => event.stopPropagation()}
            >
              <span
                className={cn(
                  "inline-flex min-w-0 max-w-full items-center gap-1.5 text-sm font-medium",
                  view.converted
                    ? "text-[var(--crm-pill-success-fg)]"
                    : "text-[var(--crm-pill-danger-fg)]",
                )}
                title={view.statusLabel}
              >
                <PipelineIcon className="size-3.5 shrink-0" aria-hidden />
                <span className="min-w-0 truncate">{view.statusLabel}</span>
              </span>
              {view.stageLabel ? (
                <span
                  className="block min-w-0 truncate pl-5 text-[11px] text-[var(--commercial-muted)]"
                  title={view.stageLabel}
                >
                  {view.stageLabel}
                </span>
              ) : null}
              {view.showConvert && canConvertLeads ? (
                <Button
                  type="button"
                  variant="crmPrimary"
                  className={leadActionButtonClass}
                  title="Converter em negócio"
                  disabled={convertLead.isPending}
                  onClick={() => openConvertDialog(row)}
                >
                  <Briefcase className="size-3.5 shrink-0" />
                  <span className="truncate">Converter</span>
                </Button>
              ) : null}
              {view.showOpenDeal && canViewDeals && row.dealId ? (
                <Button
                  type="button"
                  variant="crmSecondary"
                  className={leadActionButtonClass}
                  title="Abrir negócio"
                  onClick={() =>
                    router.push(`/crm/negocios?deal=${row.dealId}`)
                  }
                >
                  <ExternalLink className="size-3.5 shrink-0" />
                  <span className="truncate">Abrir negócio</span>
                </Button>
              ) : null}
            </div>
          )
        },
      },
      {
        key: "nextAction",
        header: "Próxima ação",
        hideOnMobile: true,
        className: "w-[148px] min-w-[128px] max-w-[180px] overflow-hidden",
        render: (row) => {
          const when = formatLeadMoment(row.nextContactAt)
          const detail =
            row.nextContactNotes?.trim() ||
            nextContactActivityLabel(row.nextContactType)
          const scheduled = row.nextContactAt
            ? new Date(row.nextContactAt)
            : null
          const overdue =
            scheduled != null &&
            !Number.isNaN(scheduled.getTime()) &&
            scheduled.getTime() < Date.now() &&
            row.status !== "converted" &&
            row.status !== "lost"
          if (!when && !detail) {
            return (
              <span className="block text-sm leading-5 text-[var(--commercial-muted)]">
                Sem próxima ação
              </span>
            )
          }
          const fullLabel = [when ?? "Agendada", detail]
            .filter(Boolean)
            .join(" · ")
          return (
            <TooltipProvider delay={400}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <div className="block w-full min-w-0 max-w-full overflow-hidden text-left" />
                  }
                >
                  <span
                    className={cn(
                      "flex w-full min-w-0 items-center gap-1.5",
                      overdue
                        ? "text-[var(--crm-pill-danger-fg)]"
                        : "text-[var(--commercial-ink)]",
                    )}
                  >
                    <Clock
                      className={cn(
                        "size-3.5 shrink-0",
                        overdue
                          ? "text-[var(--crm-pill-danger-fg)]"
                          : "text-[var(--crm-pill-warn-fg)]",
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium leading-5">
                      {when ?? "Agendada"}
                    </span>
                  </span>
                  {detail ? (
                    <span className="mt-0.5 block min-w-0 truncate pl-5 text-[11px] leading-4 text-[var(--commercial-muted)]">
                      {detail}
                    </span>
                  ) : null}
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-left whitespace-normal">
                  {fullLabel}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        },
      },
      {
        key: "quick",
        header: "Ações",
        className: "w-[112px] min-w-[104px] max-w-[128px] px-2! whitespace-nowrap",
        render: (row) => {
          const wa = leadWhatsAppHref(row.phone)
          return (
            <TooltipProvider delay={400}>
              <div
                className="inline-flex w-max max-w-full flex-nowrap items-center gap-0.5"
                onClick={(event) => event.stopPropagation()}
              >
                <LeadIconButton
                  label="WhatsApp"
                  tone="whatsapp"
                  disabled={!wa}
                  onClick={() => {
                    if (wa) window.open(wa, "_blank", "noopener,noreferrer")
                  }}
                >
                  <WhatsAppIcon className="size-3.5" />
                </LeadIconButton>
                <LeadIconButton
                  label="Abrir"
                  tone="view"
                  onClick={() => openLeadDetails(row)}
                >
                  <Eye className="size-3.5" />
                </LeadIconButton>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="Mais ações"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[var(--commercial-muted)] hover:bg-[var(--commercial-hover)] hover:text-[var(--commercial-ink)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <LeadActionMenuContent
                    lead={row}
                    handlers={{
                      session,
                      convertPending: convertLead.isPending,
                      deletePending: deleteLead.isPending,
                      onSchedule: (lead) =>
                        setActivityIntent({ lead, mode: "schedule" }),
                      onConvert: openConvertDialog,
                      onEdit: openLeadDialog,
                      onDelete: (lead) => {
                        if (isLeadConverted(lead)) return
                        if (window.confirm(`Excluir lead ${lead.name}?`)) {
                          deleteLead.mutate(lead.id)
                        }
                      },
                      onQuestionnaire: (lead) => {
                        void resumeLeadDraft(lead, null)
                      },
                      onShareQuestionnaire: setShareQuestionnaireLead,
                      onOpenDeal: (dealId) =>
                        router.push(`/crm/negocios?deal=${dealId}`),
                    }}
                  />
                </DropdownMenu>
              </div>
            </TooltipProvider>
          )
        },
      },
    ],
    [
      canConvertLeads,
      canViewDeals,
      convertLead.isPending,
      deleteLead,
      openConvertDialog,
      openLeadDetails,
      openLeadDialog,
      resumeLeadDraft,
      router,
      session,
      stageByDealId,
    ],
  )

  return (
    <PageContainer
      className={cn(
        commercialPageClass,
        "max-w-none min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4! pt-4! pb-8!",
      )}
    >
      <ContentContainer
        variant={dsContentLayoutVariant.leads}
        className="max-w-none"
      >
        <OperationalPageLayout density="dense" className="h-auto overflow-visible">
          <PageHeader
            className="shrink-0"
            breadcrumbs={
              <ol className="flex items-center gap-1.5">
                <li>
                  <Link href="/crm" className="hover:text-foreground">
                    CRM
                  </Link>
                </li>
                <li aria-hidden="true">›</li>
                <li className="font-medium text-foreground" aria-current="page">
                  Leads
                </li>
              </ol>
            }
            title={
              <span className="inline-flex items-center gap-2.5">
                Leads
                <Badge
                  variant="secondary"
                  className="h-6 rounded-full px-2 text-xs font-medium text-muted-foreground"
                >
                  {leadCountLabel}
                </Badge>
              </span>
            }
            description="Central operacional — priorize contato, follow-up e conversão."
            actions={
              <PageActions>
                <PageActionsGroup
                  variant="primary"
                  aria-label="Ações principais"
                >
                  <PermissionGate permission="leads:manage">
                    <LeadCreateMenu
                      appearance="crm"
                      onCreate={(intent) => openLeadDialog(null, intent)}
                      insuranceEnabled={
                        captureMetrics.isLoading ||
                        Boolean(captureMetrics.insuranceBusinessUnitId)
                      }
                      realEstateEnabled={
                        captureMetrics.isLoading ||
                        Boolean(captureMetrics.realEstateBusinessUnitId)
                      }
                    />
                  </PermissionGate>
                </PageActionsGroup>
                <PageActionsGroup aria-label="Ações secundárias">
                  <PermissionGate permission="leads:manage">
                    <Link
                      href="/crm/importacoes/leads"
                      className={cn(buttonVariants({ variant: "crmSecondary" }), "gap-1.5")}
                    >
                      <Upload className="size-3.5" strokeWidth={1.5} />
                      Importar
                    </Link>
                  </PermissionGate>
                </PageActionsGroup>
              </PageActions>
            }
          />

          <OperationalWorkspaceMetrics>
            <Profiler
              id="BUG010.1 Lead cards"
              onRender={bug010LeadCreateProfiler("cards")}
            >
              <LeadCaptureMetricsGrid
                metrics={listAlignedMetrics}
                loading={indicatorsQuery.isLoading && !indicatorsQuery.data}
                unavailable={indicatorsQuery.isError && !indicatorsQuery.data}
                activeStatus={status}
                onStatusSelect={(next) =>
                  setStatus((current) => (current === next ? "all" : next))
                }
              />
            </Profiler>
          </OperationalWorkspaceMetrics>

          <OperationalWorkspace className="overflow-visible">
            <OperationalWorkspaceToolbar dense>
            <div className={crmFilterCardClass}>
            <FilterBar className="items-end gap-2 sm:gap-[var(--if-layout-control-gap)]">
              <FilterSearch
                label="Buscar leads"
                placeholder="Nome, telefone, e-mail, origem…"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                containerClassName="w-full min-w-0 max-w-full basis-full sm:min-w-[14rem] sm:max-w-[20rem] sm:basis-[16rem] sm:flex-1"
                className={cn(crmFilterFieldClass, "pl-10! pr-3!")}
              />
              <FilterSelect
                showLabel
                label="Status"
                value={status}
                className={cn(crmFilterFieldClass, "w-full min-w-0 sm:w-auto sm:min-w-[7.5rem]")}
                onChange={(event) =>
                  setStatus(event.target.value as LeadStatus | "all")
                }
                options={[
                  { value: "all", label: "Todos" },
                  ...LEAD_STATUSES.map((item) => ({
                    value: item,
                    label: statusLabels[item],
                  })),
                ]}
              />
              <FilterSelect
                showLabel
                label="Responsável"
                value={mineOnly ? "mine" : "all"}
                className={cn(crmFilterFieldClass, "w-full min-w-0 sm:w-auto sm:min-w-[7.5rem]")}
                onChange={(event) =>
                  setMineOnly(event.target.value === "mine")
                }
                options={[
                  { value: "all", label: "Todos" },
                  { value: "mine", label: "Meus leads" },
                ]}
              />
              <FilterText
                showLabel
                label="Origem"
                value={source}
                onChange={(event) => setSource(event.target.value)}
                placeholder="Todas"
                className={cn(crmFilterFieldClass, "w-full min-w-0 sm:w-auto sm:min-w-[7.5rem]")}
              />
              <FilterSelect
                showLabel
                label="Tipo de Seguro"
                value={interestCategory}
                className={cn(crmFilterFieldClass, "w-full min-w-0 sm:w-auto sm:min-w-[8.5rem]")}
                onChange={(event) =>
                  setInterestCategory(
                    event.target.value as InterestCategory | "all",
                  )
                }
                options={[
                  { value: "all", label: "Todos" },
                  ...INTEREST_CATEGORIES.map((item) => ({
                    value: item,
                    label: INTEREST_CATEGORY_LABELS[item],
                  })),
                ]}
              />
              <FilterSelect
                showLabel
                label="Período"
                value={period}
                className={cn(crmFilterFieldClass, "w-full min-w-0 sm:w-auto sm:min-w-[7rem]")}
                onChange={(event) =>
                  setPeriod(event.target.value as "all" | "7" | "30" | "90")
                }
                options={[
                  { value: "all", label: "Todos" },
                  { value: "7", label: "7 dias" },
                  { value: "30", label: "30 dias" },
                  { value: "90", label: "90 dias" },
                ]}
              />
              <BusinessUnitFilter
                value={businessUnitId}
                onChange={setBusinessUnitId}
              />
              <FilterSelect
                showLabel
                label="Ordenar"
                value={sort}
                className={cn(crmFilterFieldClass, "w-full min-w-0 sm:w-auto sm:min-w-[8.5rem]")}
                onChange={(event) =>
                  setSort(event.target.value as LeadListSort)
                }
                options={(
                  Object.keys(sortLabels) as LeadListSort[]
                ).map((item) => ({
                  value: item,
                  label: sortLabels[item],
                }))}
              />
              <Button
                type="button"
                variant="crmSecondary"
                className="w-full self-end sm:w-auto"
                disabled={activeFilterCount === 0}
                onClick={() => {
                  setSearchInput("")
                  setStatus("all")
                  setSource("")
                  setBusinessUnitId("all")
                  setInterestCategory("all")
                  setPeriod("all")
                  setSort("recent")
                  setMineOnly(false)
                }}
              >
                Limpar
              </Button>
            </FilterBar>
            {appliedFilters.length > 0 ? (
              <div
                className="mt-3! flex flex-wrap gap-2"
                aria-label="Filtros aplicados"
              >
                {appliedFilters.map((item) => (
                  <CrmFilterChip
                    key={item.id}
                    pressed
                    onClick={item.clear}
                  >
                    {item.label}
                  </CrmFilterChip>
                ))}
              </div>
            ) : null}
            </div>
            </OperationalWorkspaceToolbar>

            <OperationalWorkspaceMain className="overflow-visible">
            <LeadListMobile
              leads={visibleLeads}
              loading={leadsQuery.isLoading}
              handlers={{
                session,
                canConvertLeads,
                canViewDeals,
                convertPending: convertLead.isPending,
                deletePending: deleteLead.isPending,
                onOpen: openLeadDetails,
                onSchedule: (lead) =>
                  setActivityIntent({ lead, mode: "schedule" }),
                onConvert: openConvertDialog,
                onEdit: openLeadDialog,
                onDelete: (lead) => {
                  if (isLeadConverted(lead)) return
                  if (window.confirm(`Excluir lead ${lead.name}?`)) {
                    deleteLead.mutate(lead.id)
                  }
                },
                onQuestionnaire: (lead) => {
                  void resumeLeadDraft(lead, null)
                },
                onShareQuestionnaire: setShareQuestionnaireLead,
                onOpenDeal: (dealId) =>
                  router.push(`/crm/negocios?deal=${dealId}`),
              }}
            />
            <div className={cn("hidden md:block", commercialTableWrapClass)}>
            <DataTable
              density="default"
              className="w-full border-0 shadow-none"
              cellClassName="px-3! py-3! align-middle whitespace-normal"
              headerCellClassName="px-3! py-2.5! whitespace-normal text-[var(--commercial-muted)]"
              tableClassName="w-full min-w-[1080px] table-fixed"
              data={visibleLeads}
              columns={columns}
              getRowId={(row) => row.id}
              selectable={false}
              loading={leadsQuery.isLoading}
              loadingLabel="Carregando leads…"
              error={leadsQuery.isError ? leadsQuery.error : null}
              errorTitle="Não foi possível carregar leads."
              onRetry={() => leadsQuery.refetch()}
              emptyIcon={UserPlus}
              emptyTitle="Nenhum registro encontrado"
              emptyDescription="Crie um novo lead para começar — a unidade é definida pelo tipo (seguro ou imobiliário)."
              emptyAction={
                <PermissionGate permission="leads:manage">
                  <LeadCreateEmptyActions
                    appearance="crm"
                    onCreate={(intent) => openLeadDialog(null, intent)}
                    insuranceEnabled={
                      captureMetrics.isLoading ||
                      Boolean(captureMetrics.insuranceBusinessUnitId)
                    }
                    realEstateEnabled={
                      captureMetrics.isLoading ||
                      Boolean(captureMetrics.realEstateBusinessUnitId)
                    }
                  />
                </PermissionGate>
              }
              onRowClick={
                canManageLeads
                  ? (row) => {
                      openLeadDetails(row)
                    }
                  : undefined
              }
              pagination={{
                meta: {
                  page: meta?.page ?? page,
                  totalPages: meta?.totalPages ?? 1,
                  total: meta?.total,
                },
                onPageChange: setPage,
                summary:
                  leadsQuery.isError && meta?.total == null
                    ? "Contagem indisponível"
                    : `Mostrando ${
                        (meta?.total ?? leads.length) === 0
                          ? 0
                          : (page - 1) * PAGE_SIZE + 1
                      } a ${Math.min(page * PAGE_SIZE, meta?.total ?? leads.length)} de ${meta?.total ?? leads.length} leads`,
                pageSizeLabel: `${PAGE_SIZE} por página`,
              }}
            />
            </div>
            {visibleLeads.length > 0 ? (
              <div className="mt-3! flex items-center justify-between gap-2 md:hidden">
                <Button
                  type="button"
                  variant="crmSecondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Anterior
                </Button>
                <span className="text-xs text-[var(--commercial-muted)]">
                  Página {meta?.page ?? page} de {meta?.totalPages ?? 1}
                </span>
                <Button
                  type="button"
                  variant="crmSecondary"
                  size="sm"
                  disabled={(meta?.page ?? page) >= (meta?.totalPages ?? 1)}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(meta?.totalPages ?? current, current + 1),
                    )
                  }
                >
                  Próxima
                </Button>
              </div>
            ) : null}
            </OperationalWorkspaceMain>
          </OperationalWorkspace>

          {pageLeadError ? (
            <p className="shrink-0 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {getErrorMessage(pageLeadError, "Erro ao processar lead")}
            </p>
          ) : null}

          {/*
        Dual-render do detalhe/edição do lead (Fase L5 — LeadSheetV2):

        Sem flag (default):
        - `LeadDialog` lida com TUDO (criar, ver detalhes, editar campos).

        Com `?sheet=v2`:
        - `LeadSheetV2` lida com leitura + ações operacionais (timeline,
          questionário, conversão).
        - `LeadDialog` permanece montado mas só "abre" quando:
            (a) é criação (`editingLead === null`); OU
            (b) o usuário clicou "Editar dados do lead" dentro do sheet,
                forçando o fallback via `forceLegacyForm`.
        Isso garante zero alteração no caminho de criação/edição de campos
        e evita stacking entre Sheet (lateral) e Dialog (centro).
      */}
          <ActivityFormDialog
            presentation="drawer"
            lockLink
            linkPreference="lead"
            linkTitle={activityIntent?.lead.name}
            linkDetail={activityIntent?.lead.phone ?? undefined}
            open={Boolean(activityIntent)}
            onOpenChange={(open) => {
              if (!open) setActivityIntent(null)
            }}
            initialType={
              activityIntent?.mode === "schedule" ? "follow_up" : undefined
            }
            allowedTypes={
              activityIntent?.mode === "schedule"
                ? LEAD_SCHEDULE_ACTIVITY_TYPES
                : LEAD_CONTACT_ACTIVITY_TYPES
            }
            requireNextFollowUp={activityIntent?.mode === "schedule"}
            title={
              activityIntent?.mode === "schedule"
                ? "Agendar próximo passo"
                : "Registrar contato"
            }
            description={
              activityIntent?.mode === "schedule"
                ? "O próximo passo fica neste lead e aparece na Agenda, sem um segundo registro."
                : "Registra um contato já realizado. Abrir telefone ou WhatsApp não grava a interação."
            }
            leadId={activityIntent?.lead.id}
            pending={createActivity.isPending}
            error={createActivity.error}
            onSubmit={(input) => {
              if (!activityIntent) return
              const subject =
                input.subject.trim() ||
                activityTypeSubjects[input.type] ||
                "Atividade"
              createActivity.mutate(
                {
                  ...input,
                  subject,
                  leadId: activityIntent.lead.id,
                  status:
                    activityIntent.mode === "contact" ? "completed" : "pending",
                },
                { onSuccess: () => setActivityIntent(null) },
              )
            }}
          />
          <LeadDialog
            lead={editingLead}
            intent={createIntent}
            lockedBusinessUnitId={
              editingLead
                ? editingLead.businessUnitId || undefined
                : (createIntent === "real-estate"
                    ? captureMetrics.realEstateBusinessUnitId
                    : captureMetrics.insuranceBusinessUnitId) || undefined
            }
            defaultInterestCategories={defaultInterestCategories}
            open={
              canManageLeads &&
              dialogOpen &&
              (!isLeadSheetV2 || forceLegacyForm || editingLead === null)
            }
            pending={createLead.isPending || updateLead.isPending}
            error={createLead.error ?? updateLead.error}
            onOpenExistingLead={openLeadById}
            onSubmitLockedChange={(locked) => {
              leadDialogSubmitLockedRef.current = locked
            }}
            onMarkLost={
              editingLead
                ? async (input) => {
                    const updated = await updateLead.mutateAsync({
                      id: editingLead.id,
                      input,
                    })
                    setEditingLead(updated)
                  }
                : undefined
            }
            onOpenChange={(open) => {
              setDialogOpen(open)
              if (!open) {
                setEditingLead(null)
                setForceLegacyForm(false)
                console.log("[DRAWER] 7-before-loading-false")
                createSubmitLockRef.current = false
                console.log("[DRAWER] 8-after-loading-false")
                createIdempotencyKeyRef.current = null
                resetLeadSaveMutationsState("lead-dialog-onOpenChange-close")
              }
            }}
            onSubmit={async (input) => {
              if (editingLead) {
                await updateLead.mutateAsync({ id: editingLead.id, input })
                setLeadCreateToast(
                  `Alterações de ${input.name.trim()} salvas.`,
                )
                setDialogOpen(false)
                setForceLegacyForm(false)
                return
              }

              if (createLead.isPending || createSubmitLockRef.current) return

              createSubmitLockRef.current = true
              createIdempotencyKeyRef.current =
                createIdempotencyKeyRef.current ?? createLeadIdempotencyKey()
              const submitStartedAt = performance.now()
              const traceId = createIdempotencyKeyRef.current
              leadCreatePerfRef.current = { traceId, submitStartedAt }
              bug010LeadCreateStart(traceId)
              bug010LeadCreateLog("createLead mutation start", {}, traceId)

              console.log("[DRAWER] 2-before-mutate")
              bug010DrawerLog("before mutateAsync()", {
                status: createLead.status,
                isPending: createLead.isPending,
              })
              try {
                const lead = await createLead.mutateAsync({
                  ...input,
                  idempotencyKey: createIdempotencyKeyRef.current,
                  perfSubmitStartedAt: submitStartedAt,
                  perfTraceId: traceId,
                })
                bug010DrawerLog("mutateAsync resolve", {
                  status: createLead.status,
                  isPending: createLead.isPending,
                })
                bug010LeadCreateLog("createLead mutation callback", {}, traceId)
                bug010LeadCreateLog("closeModal()", {}, traceId)
                console.log("[DRAWER] 5-before-close")
                bug010DrawerLog("before setDialogOpen(false)", {
                  status: createLead.status,
                  isPending: createLead.isPending,
                })
                setDialogOpen(false)
                bug010DrawerSetState({ dialogOpen: false })
                bug010DrawerLog("after setDialogOpen(false)", {
                  status: createLead.status,
                  isPending: createLead.isPending,
                })
                console.log("[DRAWER] 6-after-close")
                bug010LeadCreateLog("toast.success()", {}, traceId)
                setLeadCreateToast(`Lead ${lead.name} criado com sucesso.`)
                createIdempotencyKeyRef.current = null
              } catch (error) {
                bug010DrawerLog("mutateAsync reject", {
                  status: createLead.status,
                  isPending: createLead.isPending,
                })
                createIdempotencyKeyRef.current = null
                leadCreatePerfRef.current = null
                throw error
              } finally {
                bug010DrawerLog("onSettled local", {
                  status: createLead.status,
                  isPending: createLead.isPending,
                })
                console.log("[DRAWER] 3-after-mutate")
                createSubmitLockRef.current = false
              }
            }}
          />

          {isLeadSheetV2 ? (
            <LeadSheetV2
              lead={editingLead}
              open={
                canManageLeads &&
                dialogOpen &&
                editingLead !== null &&
                !forceLegacyForm
              }
              isConverting={convertLead.isPending}
              onOpenChange={(open) => {
                if (!open) {
                  setDialogOpen(false)
                  setEditingLead(null)
                  setForceLegacyForm(false)
                  resetLeadSaveMutationsState("lead-sheet-v2-onOpenChange-close")
                  closeEntitySheetNavigation({
                    router,
                    pathname,
                    searchParams,
                    entityType: "lead",
                  })
                }
              }}
              onConvert={(lead) => {
                // openConvertDialog já fecha o sheet/dialog ANTES de abrir o
                // ConvertLeadDialog — evita stacking de portais.
                openConvertDialog(lead)
              }}
              onEdit={(lead) => {
                resetLeadSaveMutationsState("lead-sheet-v2-onEdit")
                setEditingLead(lead)
                setForceLegacyForm(true)
              }}
              onFillQuestionnaire={(lead) => {
                // QuestionnaireSubmissionDialog é Dialog centro; pode coexistir
                // com o sheet à direita, mas fechamos o sheet pra reduzir ruído
                // visual e manter a atenção operacional.
                setDialogOpen(false)
                setEditingLead(null)
                setForceLegacyForm(false)
                void resumeLeadDraft(lead, null)
              }}
              onViewSubmission={(submissionId) => {
                // QuestionnaireSubmissionDetailSheet é Sheet lateral — sobrepõe
                // o LeadSheetV2 no mesmo lado. Fechamos o sheet v2 antes pra
                // evitar dois sheets coexistirem.
                setDialogOpen(false)
                setEditingLead(null)
                setForceLegacyForm(false)
                setSelectedSubmissionId(submissionId)
              }}
              canEditStatus={canManageLeads}
              statusPending={updateLead.isPending}
              onStatusChange={(status) => {
                if (!editingLead) return
                if (status === "lost") return
                updateLead.mutate({ id: editingLead.id, input: { status } })
              }}
            />
          ) : null}

          <LeadDetailSheet
            lead={detailLead}
            open={detailLead !== null && !isLeadSheetV2}
            stageLabel={
              detailLead?.dealId
                ? stageByDealId.get(detailLead.dealId)
                : null
            }
            canEdit={canManageLeads}
            canConvert={canConvertLeads}
            canReactivate={canConvertLeads}
            canViewDeals={canViewDeals}
            canSchedule
            onOpenChange={(open) => {
              if (!open) closeLeadDetails()
            }}
            onEdit={(lead) => {
              closeLeadDetails()
              openLeadDialog(lead)
            }}
            onConvert={(lead) => {
              setDetailLead(null)
              openConvertDialog(lead)
            }}
            onRegisterContact={(lead) =>
              setActivityIntent({ lead, mode: "contact" })
            }
            onSchedule={(lead) =>
              setActivityIntent({ lead, mode: "schedule" })
            }
            onOpenDeal={(dealId) => {
              closeLeadDetails()
              router.push(`/crm/negocios?deal=${dealId}`)
            }}
            onStartIntelligentQuestionnaire={(lead) =>
              setIntelligentForm({
                lead,
                templateId: null,
                submissionId: null,
              })
            }
            onContinueIntelligentQuestionnaire={(
              lead,
              submission: QuestionnaireSubmission,
            ) =>
              setIntelligentForm({
                lead,
                templateId: submission.templateId,
                submissionId: submission.id,
              })
            }
            onViewQuestionnaire={(submissionId) => {
              closeLeadDetails()
              setSelectedSubmissionId(submissionId)
            }}
            onShareIntelligentQuestionnaire={(lead) => {
              closeLeadDetails()
              setShareQuestionnaireLead(lead)
            }}
          />
          <ConvertLeadDialog
            key={convertTarget?.id ?? "convert-closed"}
            lead={convertTarget}
            open={convertTarget !== null}
            pending={convertLead.isPending}
            error={convertLead.error}
            onOpenChange={(open) => {
              if (!open && !convertLead.isPending) closeConvertDialog()
            }}
            onConvert={async (lead) => {
              if (convertLead.isPending || convertSubmitLockRef.current) return
              convertSubmitLockRef.current = true
              try {
                const { deal } = await convertLead.mutateAsync({ id: lead.id })
                if (!deal?.id) {
                  convertSubmitLockRef.current = false
                  return
                }
                setConvertTarget(null)
                router.replace(`/crm/negocios?deal=${deal.id}`)
              } catch {
                convertSubmitLockRef.current = false
              }
            }}
            onContinueQuestionnaire={(lead, draft) => {
              closeConvertDialog()
              void resumeLeadDraft(lead, draft, { requireDraft: true })
            }}
          />

          <IntelligentFormWizard
            open={canManageQuestionnaires && intelligentForm !== null}
            leadId={intelligentForm?.lead.id ?? null}
            leadName={intelligentForm?.lead.name}
            templateId={intelligentForm?.templateId}
            submissionId={intelligentForm?.submissionId}
            onOpenChange={(open) => {
              if (!open) setIntelligentForm(null)
            }}
          />

          <QuestionnaireSubmissionDialog
            open={canManageQuestionnaires && Boolean(questionnaireLead)}
            leadId={questionnaireLead?.id ?? null}
            leadName={questionnaireLead?.name}
            lead={questionnaireLead}
            resumeSubmissionId={questionnaireResume?.submissionId ?? null}
            resumeTemplateId={questionnaireResume?.templateId ?? null}
            onOpenChange={(open) => {
              if (!open) {
                setQuestionnaireLead(null)
                setQuestionnaireResume(null)
              }
            }}
          />

          <IntelligentQuestionnaireShareDialog
            open={canManageQuestionnaires && Boolean(shareQuestionnaireLead)}
            context="leads"
            canManage={canManageQuestionnaires}
            lockedLead={shareQuestionnaireLead}
            onOpenChange={(open) => {
              if (!open) setShareQuestionnaireLead(null)
            }}
          />

          <QuestionnaireSubmissionDetailSheet
            submissionId={selectedSubmissionId}
            open={selectedSubmissionId !== null}
            onOpenChange={(open) => {
              if (!open) setSelectedSubmissionId(null)
            }}
          />

          <ActionToast
            open={leadCreateToast !== null}
            message={leadCreateToast ?? ""}
            onDismiss={() => setLeadCreateToast(null)}
            autoHideMs={4000}
            tone="success"
          />
          <ActionToast
            open={questionnaireResumeToast !== null}
            message={questionnaireResumeToast ?? ""}
            onDismiss={() => setQuestionnaireResumeToast(null)}
            autoHideMs={4000}
            tone="danger"
          />
        </OperationalPageLayout>
      </ContentContainer>
    </PageContainer>
  )
}
