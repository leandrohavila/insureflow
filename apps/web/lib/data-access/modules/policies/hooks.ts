"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { queryKeys } from "@/lib/data-access/query-keys"

import {
  createPolicy,
  fetchPolicies,
  fetchPolicy,
  updatePolicy,
} from "./api"
import type {
  CreatePolicyInput,
  Policy,
  PolicyListFilters,
  UpdatePolicyInput,
} from "./types"

export function usePolicies(
  filters: PolicyListFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: queryKeys.policies.list(filters),
    queryFn: () => fetchPolicies(filters),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  })
}

export function usePolicy(id: string | null) {
  return useQuery({
    queryKey: id ? queryKeys.policies.detail(id) : queryKeys.policies.details(),
    queryFn: () => fetchPolicy(id as string),
    enabled: Boolean(id),
  })
}

export function useCreatePolicy() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPolicy,
    onSuccess: (policy) => {
      queryClient.setQueryData<Policy>(
        queryKeys.policies.detail(policy.id),
        policy,
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.policies.all })
    },
  })
}

export function useUpdatePolicy() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePolicyInput }) =>
      updatePolicy(id, input),
    onSuccess: (policy) => {
      queryClient.setQueryData<Policy>(
        queryKeys.policies.detail(policy.id),
        policy,
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.policies.all })
    },
  })
}

export type { CreatePolicyInput, UpdatePolicyInput }
