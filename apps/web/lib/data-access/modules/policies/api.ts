import { apiClient } from "@/lib/data-access/api-client"

import type {
  CreatePolicyInput,
  Policy,
  PolicyListFilters,
  PolicyListResponse,
  UpdatePolicyInput,
} from "./types"

const POLICIES_PATH = "/api/policies"

function toQueryString(filters: PolicyListFilters = {}) {
  const params = new URLSearchParams()

  if (filters.customerId?.trim()) params.set("customerId", filters.customerId.trim())
  if (filters.dealId?.trim()) params.set("dealId", filters.dealId.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  if (filters.renewalStatus && filters.renewalStatus !== "all") {
    params.set("renewalStatus", filters.renewalStatus)
  }
  if (filters.insurer?.trim()) params.set("insurer", filters.insurer.trim())
  if (filters.effectiveToBefore) {
    params.set("effectiveToBefore", filters.effectiveToBefore)
  }
  if (filters.effectiveToAfter) {
    params.set("effectiveToAfter", filters.effectiveToAfter)
  }
  if (filters.page) params.set("page", String(filters.page))
  if (filters.limit) params.set("limit", String(filters.limit))

  const query = params.toString()
  return query ? `?${query}` : ""
}

export type PolicyLinkRecord = {
  id: string
  policyNumber: string
  insurer?: string | null
  customer?: {
    id: string
    name: string
    document?: string | null
  } | null
}

/** Compatível com consumidores existentes (renovações / vínculo). */
export async function fetchPoliciesForLink(limit = 100) {
  return apiClient.get<{ data: PolicyLinkRecord[] }>(
    `${POLICIES_PATH}?limit=${limit}`,
  )
}

export async function fetchPolicies(filters: PolicyListFilters = {}) {
  return apiClient.get<PolicyListResponse>(
    `${POLICIES_PATH}${toQueryString(filters)}`,
  )
}

export async function fetchPolicy(id: string) {
  return apiClient.get<Policy>(`${POLICIES_PATH}/${id}`)
}

export async function createPolicy(input: CreatePolicyInput) {
  return apiClient.post<Policy>(POLICIES_PATH, input)
}

export async function updatePolicy(id: string, input: UpdatePolicyInput) {
  return apiClient.patch<Policy>(`${POLICIES_PATH}/${id}`, input)
}
