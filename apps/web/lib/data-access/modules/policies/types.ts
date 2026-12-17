export const POLICY_STATUSES = [
  "pending",
  "active",
  "cancelled",
  "expired",
  "lapsed",
] as const

export type PolicyStatus = (typeof POLICY_STATUSES)[number]

export const POLICY_RENEWAL_STATUSES = [
  "pending",
  "in_progress",
  "renewed",
  "lapsed",
  "cancelled",
] as const

export type PolicyRenewalStatus = (typeof POLICY_RENEWAL_STATUSES)[number]

export type PolicyCustomerRef = {
  id: string
  name: string
  document?: string | null
  lifecycleStage?: string | null
}

export type PolicyDealRef = {
  id: string
  title: string
  company?: string | null
  status?: string | null
}

export type PolicyBrokerRef = {
  id: string
  name: string
  initials?: string | null
}

/** Contrato serializado pela API `/policies` (sem campos inventados). */
export type Policy = {
  id: string
  tenantId: string
  customerId: string
  dealId?: string | null
  insurer: string
  policyNumber: string
  productLine: string
  modality?: string | null
  premiumValue: number
  commissionValue?: number | null
  issuedAt?: string | null
  effectiveFrom?: string | null
  effectiveTo?: string | null
  status: PolicyStatus
  renewalStatus?: PolicyRenewalStatus | null
  brokerUserId?: string | null
  createdAt: string
  updatedAt: string
  customer?: PolicyCustomerRef | null
  deal?: PolicyDealRef | null
  brokerUser?: PolicyBrokerRef | null
}

export type PolicyListMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type PolicyListResponse = {
  data: Policy[]
  meta: PolicyListMeta
}

export type PolicyListFilters = {
  customerId?: string
  dealId?: string
  status?: PolicyStatus | "all"
  renewalStatus?: PolicyRenewalStatus | "all"
  insurer?: string
  effectiveToBefore?: string
  effectiveToAfter?: string
  page?: number
  limit?: number
}

export type CreatePolicyInput = {
  customerId: string
  dealId?: string
  insurer: string
  policyNumber: string
  productLine: string
  modality?: string
  premiumValue: number
  commissionValue?: number
  issuedAt?: string
  effectiveFrom?: string
  effectiveTo?: string
  status?: PolicyStatus
  renewalStatus?: PolicyRenewalStatus
  brokerUserId?: string
}

export type UpdatePolicyInput = Partial<CreatePolicyInput>
