"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Loader2, Pencil, Plus, Shield } from "lucide-react"

import { useCanManage } from "@/components/auth/session-provider"
import { CrmFilterChip, CrmFilterGroup } from "@/components/crm/crm-controls"
import { CrmPageHeader } from "@/components/crm/crm-page-header"
import {
  CommercialMetricStrip,
  commercialDetailPanelClass,
  commercialFilterCardClass,
  commercialPageClass,
  commercialSplitLayoutClass,
  commercialTableWrapClass,
} from "@/components/crm/commercial-light-shell"
import { StatusPill } from "@/components/crm/primitives"
import {
  ContentContainer,
  DataTable,
  FormField,
  FormSelect,
  PageContainer,
  type DataTableColumn,
} from "@/components/design-system"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { dsContentLayoutVariant } from "@/lib/design-system"
import { useCustomers } from "@/lib/data-access/modules/customers"
import {
  POLICY_STATUSES,
  useCreatePolicy,
  usePolicies,
  useUpdatePolicy,
  type CreatePolicyInput,
  type Policy,
  type PolicyListFilters,
  type PolicyStatus,
  type UpdatePolicyInput,
} from "@/lib/data-access/modules/policies"

const PAGE_SIZE = 20

const STATUS_LABEL: Record<PolicyStatus, string> = {
  pending: "Pendente",
  active: "Ativa",
  cancelled: "Cancelada",
  expired: "Expirada",
  lapsed: "Caduca",
}

const STATUS_TONE: Record<
  PolicyStatus,
  "neutral" | "success" | "warn" | "danger" | "info"
> = {
  pending: "warn",
  active: "success",
  cancelled: "danger",
  expired: "neutral",
  lapsed: "neutral",
}

function formatMoney(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "—"
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("pt-BR")
}

function toDateInputValue(value: string | null | undefined) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toISOString().slice(0, 10)
}

function fromDateInputValue(value: string) {
  const trimmed = value.trim()
  return trimmed ? new Date(`${trimmed}T12:00:00.000Z`).toISOString() : undefined
}

type PolicyFormState = {
  customerId: string
  dealId: string
  insurer: string
  policyNumber: string
  productLine: string
  modality: string
  premiumValue: string
  commissionValue: string
  effectiveFrom: string
  effectiveTo: string
  status: PolicyStatus
}

function emptyForm(defaults?: Partial<PolicyFormState>): PolicyFormState {
  return {
    customerId: "",
    dealId: "",
    insurer: "",
    policyNumber: "",
    productLine: "",
    modality: "",
    premiumValue: "",
    commissionValue: "",
    effectiveFrom: "",
    effectiveTo: "",
    status: "pending",
    ...defaults,
  }
}

function formFromPolicy(policy: Policy): PolicyFormState {
  return emptyForm({
    customerId: policy.customerId,
    dealId: policy.dealId ?? "",
    insurer: policy.insurer,
    policyNumber: policy.policyNumber,
    productLine: policy.productLine,
    modality: policy.modality ?? "",
    premiumValue: String(policy.premiumValue ?? ""),
    commissionValue:
      policy.commissionValue != null ? String(policy.commissionValue) : "",
    effectiveFrom: toDateInputValue(policy.effectiveFrom),
    effectiveTo: toDateInputValue(policy.effectiveTo),
    status: policy.status,
  })
}

function buildCreatePayload(form: PolicyFormState): CreatePolicyInput | null {
  const premiumValue = Number(form.premiumValue)
  if (
    !form.customerId.trim() ||
    !form.insurer.trim() ||
    !form.policyNumber.trim() ||
    !form.productLine.trim() ||
    Number.isNaN(premiumValue)
  ) {
    return null
  }
  const commissionRaw = form.commissionValue.trim()
  const commissionValue =
    commissionRaw === "" ? undefined : Number(commissionRaw)
  if (commissionValue != null && Number.isNaN(commissionValue)) return null

  return {
    customerId: form.customerId.trim(),
    dealId: form.dealId.trim() || undefined,
    insurer: form.insurer.trim(),
    policyNumber: form.policyNumber.trim(),
    productLine: form.productLine.trim(),
    modality: form.modality.trim() || undefined,
    premiumValue,
    commissionValue,
    effectiveFrom: fromDateInputValue(form.effectiveFrom),
    effectiveTo: fromDateInputValue(form.effectiveTo),
    status: form.status,
  }
}

function buildUpdatePayload(form: PolicyFormState): UpdatePolicyInput | null {
  const created = buildCreatePayload(form)
  if (!created) return null
  const { customerId, ...rest } = created
  return {
    ...rest,
    customerId,
  }
}

export function PoliciesPage() {
  const searchParams = useSearchParams()
  const initialCustomerId = searchParams.get("customerId") ?? ""
  const initialDealId = searchParams.get("dealId") ?? ""
  const canManage = useCanManage("policies:view")

  const [status, setStatus] = useState<PolicyStatus | "all">("all")
  const [insurerInput, setInsurerInput] = useState("")
  const [insurer, setInsurer] = useState("")
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mode, setMode] = useState<"view" | "create" | "edit">("view")
  const [form, setForm] = useState<PolicyFormState>(() =>
    emptyForm({
      customerId: initialCustomerId,
      dealId: initialDealId,
    }),
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [customerSearch, setCustomerSearch] = useState("")

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setInsurer(insurerInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(handle)
  }, [insurerInput])

  const filters = useMemo<PolicyListFilters>(
    () => ({
      status,
      insurer: insurer || undefined,
      customerId: initialCustomerId || undefined,
      dealId: initialDealId || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [initialCustomerId, initialDealId, insurer, page, status],
  )

  const listQuery = usePolicies(filters)
  const policies = listQuery.data?.data ?? []
  const selected =
    policies.find((item) => item.id === selectedId) ?? policies[0] ?? null

  useEffect(() => {
    if (selected && mode === "view") {
      setSelectedId(selected.id)
    }
  }, [mode, selected])

  const customersQuery = useCustomers(
    { search: customerSearch, page: 1, limit: 10 },
    { enabled: mode === "create" || mode === "edit" },
  )

  const createPolicy = useCreatePolicy()
  const updatePolicy = useUpdatePolicy()
  const busy = createPolicy.isPending || updatePolicy.isPending

  const columns = useMemo<DataTableColumn<Policy>[]>(
    () => [
      {
        key: "policyNumber",
        header: "Apólice",
        render: (row) => (
          <div className="min-w-0">
            <p className="truncate font-medium">{row.policyNumber}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.productLine}
            </p>
          </div>
        ),
      },
      {
        key: "customer",
        header: "Cliente",
        hideOnMobile: true,
        render: (row) => row.customer?.name ?? "—",
      },
      {
        key: "insurer",
        header: "Seguradora",
        hideOnMobile: true,
        render: (row) => row.insurer,
      },
      {
        key: "premiumValue",
        header: "Prêmio",
        hideOnMobile: true,
        render: (row) => formatMoney(row.premiumValue),
      },
      {
        key: "effectiveTo",
        header: "Vigência até",
        hideOnMobile: true,
        render: (row) => formatDate(row.effectiveTo),
      },
      {
        key: "status",
        header: "Status",
        render: (row) => (
          <StatusPill tone={STATUS_TONE[row.status]} variant="soft" size="xs">
            {STATUS_LABEL[row.status]}
          </StatusPill>
        ),
      },
    ],
    [],
  )

  function openCreate() {
    setMode("create")
    setFormError(null)
    setForm(
      emptyForm({
        customerId: initialCustomerId,
        dealId: initialDealId,
        status: "pending",
      }),
    )
  }

  function openEdit(policy: Policy) {
    setMode("edit")
    setFormError(null)
    setSelectedId(policy.id)
    setForm(formFromPolicy(policy))
  }

  function closeForm() {
    setMode("view")
    setFormError(null)
  }

  async function submitForm() {
    setFormError(null)
    if (mode === "create") {
      const payload = buildCreatePayload(form)
      if (!payload) {
        setFormError("Preencha cliente, seguradora, número, produto e prêmio.")
        return
      }
      try {
        const created = await createPolicy.mutateAsync(payload)
        setSelectedId(created.id)
        setMode("view")
      } catch (error) {
        setFormError(
          error instanceof Error ? error.message : "Falha ao cadastrar apólice.",
        )
      }
      return
    }

    if (mode === "edit" && selectedId) {
      const payload = buildUpdatePayload(form)
      if (!payload) {
        setFormError("Preencha seguradora, número, produto e prêmio.")
        return
      }
      try {
        await updatePolicy.mutateAsync({ id: selectedId, input: payload })
        setMode("view")
      } catch (error) {
        setFormError(
          error instanceof Error ? error.message : "Falha ao atualizar apólice.",
        )
      }
    }
  }

  const meta = listQuery.data?.meta

  return (
    <PageContainer className={commercialPageClass}>
      <ContentContainer variant={dsContentLayoutVariant.policies}>
        <CrmPageHeader
          badge="Comercial"
          title="Apólices"
          description="Gestão operacional de apólices — vigência, seguradora, prêmio e vínculos com cliente e negócio."
        >
          {canManage ? (
            <Button type="button" onClick={openCreate}>
              <Plus className="size-3.5" />
              Nova apólice
            </Button>
          ) : null}
        </CrmPageHeader>

        <CommercialMetricStrip
          className="mb-4"
          loading={listQuery.isLoading && !meta}
          metrics={[
            { key: "total", label: "Apólices", value: meta?.total ?? 0 },
            {
              key: "status",
              label: "Filtro status",
              value: status === "all" ? "Todas" : STATUS_LABEL[status],
            },
            {
              key: "insurer",
              label: "Filtro seguradora",
              value: insurer || "Todas",
              tone: "info",
            },
          ]}
        />

        <div className={`${commercialFilterCardClass} mb-4 space-y-3`}>
          <CrmFilterGroup label="Status da apólice">
            <CrmFilterChip
              pressed={status === "all"}
              onClick={() => {
                setStatus("all")
                setPage(1)
              }}
            >
              Todas
            </CrmFilterChip>
            {POLICY_STATUSES.map((item) => (
              <CrmFilterChip
                key={item}
                pressed={status === item}
                onClick={() => {
                  setStatus(item)
                  setPage(1)
                }}
              >
                {STATUS_LABEL[item]}
              </CrmFilterChip>
            ))}
          </CrmFilterGroup>
          <FormField label="Seguradora" htmlFor="policy-filter-insurer">
            <Input
              id="policy-filter-insurer"
              placeholder="Filtrar por seguradora…"
              value={insurerInput}
              onChange={(event) => setInsurerInput(event.target.value)}
              className="max-w-sm border-[#D6CFC4] bg-white text-[#10294B]"
            />
          </FormField>
        </div>

        <div className={commercialSplitLayoutClass}>
          <div className={commercialTableWrapClass}>
            <DataTable
              columns={columns}
              data={policies}
              loading={listQuery.isLoading}
              error={listQuery.error}
              errorTitle="Não foi possível carregar apólices."
              onRetry={() => void listQuery.refetch()}
              getRowId={(row) => row.id}
              onRowClick={(row) => {
                setSelectedId(row.id)
                if (mode !== "create") setMode("view")
              }}
              pagination={{
                meta: {
                  page,
                  totalPages: listQuery.data?.meta.totalPages ?? 1,
                  total: listQuery.data?.meta.total,
                },
                onPageChange: setPage,
              }}
              emptyTitle="Nenhuma apólice encontrada"
              emptyDescription="Cadastre uma apólice ou ajuste os filtros."
            />
          </div>

          <div className={commercialDetailPanelClass}>
            {mode === "create" || mode === "edit" ? (
              <PolicyFormPanel
                mode={mode}
                form={form}
                busy={busy}
                error={formError}
                customers={customersQuery.data?.data ?? []}
                customerSearch={customerSearch}
                onCustomerSearch={setCustomerSearch}
                onChange={setForm}
                onCancel={closeForm}
                onSubmit={() => void submitForm()}
              />
            ) : selected ? (
              <PolicyDetailPanel
                policy={selected}
                canManage={canManage}
                onEdit={() => openEdit(selected)}
              />
            ) : (
              <div className="m-auto flex flex-col items-center gap-2 py-8 text-center text-[#5C6578]">
                <Shield className="size-8 opacity-40" />
                <p className="text-sm">Selecione uma apólice para ver detalhes.</p>
              </div>
            )}
          </div>
        </div>
      </ContentContainer>
    </PageContainer>
  )
}

type PolicyDetailPanelProps = {
  policy: Policy
  canManage: boolean
  onEdit: () => void
}

function PolicyDetailPanel({
  policy,
  canManage,
  onEdit,
}: PolicyDetailPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-foreground">
            {policy.policyNumber}
          </h3>
          <p className="crm-text-meta mt-1 text-foreground/65">
            {policy.customer?.name ?? "Cliente não informado"}
          </p>
        </div>
        <StatusPill tone={STATUS_TONE[policy.status]} variant="soft" size="xs">
          {STATUS_LABEL[policy.status]}
        </StatusPill>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <DetailItem label="Seguradora" value={policy.insurer} />
        <DetailItem label="Produto" value={policy.productLine} />
        <DetailItem label="Modalidade" value={policy.modality || "—"} />
        <DetailItem label="Prêmio" value={formatMoney(policy.premiumValue)} />
        <DetailItem
          label="Comissão"
          value={formatMoney(policy.commissionValue)}
        />
        <DetailItem label="Emissão" value={formatDate(policy.issuedAt)} />
        <DetailItem
          label="Início vigência"
          value={formatDate(policy.effectiveFrom)}
        />
        <DetailItem
          label="Fim vigência"
          value={formatDate(policy.effectiveTo)}
        />
        <DetailItem
          label="Documento cliente"
          value={policy.customer?.document || "—"}
        />
        <DetailItem
          label="Corretor"
          value={policy.brokerUser?.name || "—"}
        />
      </dl>

      <div className="space-y-2 border-t border-border/60 pt-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Vínculos
        </p>
        <p className="text-sm">
          Cliente:{" "}
          {policy.customerId ? (
            <Link
              className="text-primary underline-offset-2 hover:underline"
              href={`/clientes?search=${encodeURIComponent(policy.customer?.name ?? policy.customerId)}`}
            >
              {policy.customer?.name ?? policy.customerId}
            </Link>
          ) : (
            "—"
          )}
        </p>
        <p className="text-sm">
          Negócio:{" "}
          {policy.dealId ? (
            <Link
              className="text-primary underline-offset-2 hover:underline"
              href={`/crm/negocios?deal=${policy.dealId}`}
            >
              {policy.deal?.title ?? policy.dealId}
            </Link>
          ) : (
            "—"
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          Vínculo direto com proposta não faz parte do contrato atual da API.
        </p>
      </div>

      {canManage ? (
        <Button type="button" variant="crmSecondary" onClick={onEdit}>
          <Pencil className="size-3.5" />
          Editar
        </Button>
      ) : null}
    </div>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  )
}

type PolicyFormPanelProps = {
  mode: "create" | "edit"
  form: PolicyFormState
  busy: boolean
  error: string | null
  customers: Array<{ id: string; name: string; document?: string | null }>
  customerSearch: string
  onCustomerSearch: (value: string) => void
  onChange: (form: PolicyFormState) => void
  onCancel: () => void
  onSubmit: () => void
}

function PolicyFormPanel({
  mode,
  form,
  busy,
  error,
  customers,
  customerSearch,
  onCustomerSearch,
  onChange,
  onCancel,
  onSubmit,
}: PolicyFormPanelProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-base font-semibold">
        {mode === "create" ? "Nova apólice" : "Editar apólice"}
      </h3>

      <FormField label="Buscar cliente" htmlFor="policy-customer-search">
        <Input
          id="policy-customer-search"
          placeholder="Nome ou documento…"
          value={customerSearch}
          onChange={(event) => onCustomerSearch(event.target.value)}
        />
      </FormField>
      <FormField label="Cliente" htmlFor="policy-customer-id" required>
        <FormSelect
          id="policy-customer-id"
          value={form.customerId}
          onChange={(event) =>
            onChange({ ...form, customerId: event.target.value })
          }
          options={[
            { value: "", label: "Selecione…" },
            ...customers.map((customer) => ({
              value: customer.id,
              label: `${customer.name}${customer.document ? ` · ${customer.document}` : ""}`,
            })),
            ...(form.customerId &&
            !customers.some((customer) => customer.id === form.customerId)
              ? [{ value: form.customerId, label: form.customerId }]
              : []),
          ]}
        />
      </FormField>

      <FormField label="Número da apólice" htmlFor="policy-number" required>
        <Input
          id="policy-number"
          value={form.policyNumber}
          onChange={(event) =>
            onChange({ ...form, policyNumber: event.target.value })
          }
        />
      </FormField>
      <FormField label="Seguradora" htmlFor="policy-insurer" required>
        <Input
          id="policy-insurer"
          value={form.insurer}
          onChange={(event) =>
            onChange({ ...form, insurer: event.target.value })
          }
        />
      </FormField>
      <FormField label="Produto" htmlFor="policy-product" required>
        <Input
          id="policy-product"
          value={form.productLine}
          onChange={(event) =>
            onChange({ ...form, productLine: event.target.value })
          }
        />
      </FormField>
      <FormField label="Modalidade" htmlFor="policy-modality">
        <Input
          id="policy-modality"
          value={form.modality}
          onChange={(event) =>
            onChange({ ...form, modality: event.target.value })
          }
        />
      </FormField>
      <FormField label="Prêmio" htmlFor="policy-premium" required>
        <Input
          id="policy-premium"
          type="number"
          min="0"
          step="0.01"
          value={form.premiumValue}
          onChange={(event) =>
            onChange({ ...form, premiumValue: event.target.value })
          }
        />
      </FormField>
      <FormField label="Comissão" htmlFor="policy-commission">
        <Input
          id="policy-commission"
          type="number"
          min="0"
          step="0.01"
          value={form.commissionValue}
          onChange={(event) =>
            onChange({ ...form, commissionValue: event.target.value })
          }
        />
      </FormField>
      <FormField label="Início da vigência" htmlFor="policy-from">
        <Input
          id="policy-from"
          type="date"
          value={form.effectiveFrom}
          onChange={(event) =>
            onChange({ ...form, effectiveFrom: event.target.value })
          }
        />
      </FormField>
      <FormField label="Fim da vigência" htmlFor="policy-to">
        <Input
          id="policy-to"
          type="date"
          value={form.effectiveTo}
          onChange={(event) =>
            onChange({ ...form, effectiveTo: event.target.value })
          }
        />
      </FormField>
      <FormField label="ID do negócio (opcional)" htmlFor="policy-deal">
        <Input
          id="policy-deal"
          value={form.dealId}
          onChange={(event) =>
            onChange({ ...form, dealId: event.target.value })
          }
        />
      </FormField>
      <FormField label="Status" htmlFor="policy-status">
        <FormSelect
          id="policy-status"
          value={form.status}
          onChange={(event) =>
            onChange({
              ...form,
              status: event.target.value as PolicyStatus,
            })
          }
          options={POLICY_STATUSES.map((item) => ({
            value: item,
            label: STATUS_LABEL[item],
          }))}
        />
      </FormField>

      {error ? (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="button" disabled={busy} onClick={onSubmit}>
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Salvar
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          onClick={onCancel}
        >
          Cancelar
        </Button>
      </div>
    </div>
  )
}
