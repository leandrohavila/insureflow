"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/data-access/query-keys";

import {
  deriveLeadQuestionnaireStatus,
  leadSubmissionListFilters,
} from "./lead-submission-status";
import { applySubmissionMutationCache } from "./submission-cache";
import {
  createQuestionnaireField,
  createQuestionnaireSubmission,
  createQuestionnaireTemplate,
  ensureIntelligentQuestionnaireForm,
  deleteQuestionnaireField,
  deleteQuestionnaireSubmission,
  deleteQuestionnaireTemplate,
  createQuestionnaireShare,
  fetchQuestionnaireField,
  fetchQuestionnaireFields,
  fetchQuestionnaireShares,
  fetchQuestionnaireSubmission,
  fetchQuestionnaireSubmissions,
  fetchQuestionnaireTemplate,
  fetchQuestionnaireTemplateVersions,
  restoreQuestionnaireTemplateVersion,
  revokeQuestionnaireShare,
  fetchQuestionnaireTemplateSuggestions,
  fetchQuestionnaireTemplates,
  updateQuestionnaireField,
  updateQuestionnaireSubmission,
  updateQuestionnaireTemplate,
} from "./api";
import type {
  CreateQuestionnaireFieldInput,
  CreateQuestionnaireSubmissionInput,
  QuestionnaireSubmissionListFilters,
  QuestionnaireTemplate,
  QuestionnaireTemplateListFilters,
  UpdateQuestionnaireFieldInput,
  UpdateQuestionnaireSubmissionInput,
  UpdateQuestionnaireTemplateInput,
} from "./types";

export type CreateQuestionnaireSubmissionVariables =
  CreateQuestionnaireSubmissionInput & {
    autosave?: boolean;
  };

export type UpdateQuestionnaireSubmissionVariables = {
  id: string;
  input: UpdateQuestionnaireSubmissionInput;
  autosave?: boolean;
};

export function useQuestionnaireTemplates(
  filters: QuestionnaireTemplateListFilters = {},
) {
  return useQuery({
    queryKey: queryKeys.questionnaires.templates.list(filters),
    queryFn: () => fetchQuestionnaireTemplates(filters),
  });
}

export function useQuestionnaireTemplateSuggestions(leadId: string | null) {
  return useQuery({
    queryKey: leadId
      ? queryKeys.questionnaires.suggestions(leadId)
      : queryKeys.questionnaires.all,
    queryFn: () => fetchQuestionnaireTemplateSuggestions(leadId as string),
    enabled: Boolean(leadId),
  });
}

export function useEnsureIntelligentForm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (branch: "auto" | "residencial" | "empresarial") =>
      ensureIntelligentQuestionnaireForm(branch),
    onSuccess: (template) => {
      queryClient.setQueryData(
        queryKeys.questionnaires.templates.detail(template.id),
        template,
      );
    },
  });
}

export function useQuestionnaireTemplate(id: string | null) {
  return useQuery({
    queryKey: id
      ? queryKeys.questionnaires.templates.detail(id)
      : queryKeys.questionnaires.templates.details(),
    queryFn: () => fetchQuestionnaireTemplate(id as string),
    enabled: Boolean(id),
  });
}

export function useQuestionnaireTemplateVersions(templateId: string | null) {
  return useQuery({
    queryKey: templateId
      ? queryKeys.questionnaires.templates.versions(templateId)
      : queryKeys.questionnaires.templates.details(),
    queryFn: () => fetchQuestionnaireTemplateVersions(templateId as string),
    enabled: Boolean(templateId),
  });
}

export function useRestoreQuestionnaireTemplateVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      versionId,
    }: {
      templateId: string;
      versionId: string;
    }) => restoreQuestionnaireTemplateVersion(templateId, versionId),
    onSuccess: (result) => {
      const template = result.template;
      queryClient.setQueryData(
        queryKeys.questionnaires.templates.detail(template.id),
        template,
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.versions(template.id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.fields(template.id),
      });
    },
  });
}

export function useCreateQuestionnaireTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createQuestionnaireTemplate,
    onSuccess: (template) => {
      queryClient.setQueryData<QuestionnaireTemplate>(
        queryKeys.questionnaires.templates.detail(template.id),
        template,
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}

export type UpdateQuestionnaireTemplateVariables = {
  id: string;
  input: UpdateQuestionnaireTemplateInput;
  autosave?: boolean;
};

function patchTemplateInListCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  template: QuestionnaireTemplate,
) {
  queryClient.setQueriesData<{ data: QuestionnaireTemplate[]; meta: unknown }>(
    { queryKey: queryKeys.questionnaires.templates.all },
    (current) => {
      if (!current?.data) return current;
      return {
        ...current,
        data: current.data.map((item) =>
          item.id === template.id ? { ...item, ...template } : item,
        ),
      };
    },
  );
}

export function useUpdateQuestionnaireTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
      autosave,
    }: UpdateQuestionnaireTemplateVariables) => {
      void autosave;
      return updateQuestionnaireTemplate(id, input);
    },
    onSuccess: (template, variables) => {
      queryClient.setQueryData<QuestionnaireTemplate>(
        queryKeys.questionnaires.templates.detail(template.id),
        template,
      );

      if (variables.autosave) {
        patchTemplateInListCaches(queryClient, template);
        return;
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}

export function useDeleteQuestionnaireTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuestionnaireTemplate,
    onSettled: (_result, _error, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.questionnaires.templates.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}

export function useCreateQuestionnaireField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      input,
    }: {
      templateId: string;
      input: CreateQuestionnaireFieldInput;
    }) => createQuestionnaireField(templateId, input),
    onSuccess: (_field, { templateId }) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.fields(templateId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.detail(templateId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}

export function useQuestionnaireFields(templateId: string | null) {
  return useQuery({
    queryKey: templateId
      ? queryKeys.questionnaires.templates.fields(templateId)
      : queryKeys.questionnaires.templates.all,
    queryFn: () => fetchQuestionnaireFields(templateId as string),
    enabled: Boolean(templateId),
  });
}

export function useQuestionnaireField(
  templateId: string | null,
  fieldId: string | null,
) {
  return useQuery({
    queryKey:
      templateId && fieldId
        ? queryKeys.questionnaires.templates.field(templateId, fieldId)
        : queryKeys.questionnaires.templates.all,
    queryFn: () =>
      fetchQuestionnaireField(templateId as string, fieldId as string),
    enabled: Boolean(templateId && fieldId),
  });
}

export function useUpdateQuestionnaireField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      fieldId,
      input,
    }: {
      templateId: string;
      fieldId: string;
      input: UpdateQuestionnaireFieldInput;
    }) => updateQuestionnaireField(templateId, fieldId, input),
    onSuccess: (field, { templateId }) => {
      queryClient.setQueryData(
        queryKeys.questionnaires.templates.field(templateId, field.id),
        field,
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.fields(templateId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.detail(templateId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}

export function useDeleteQuestionnaireField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      fieldId,
    }: {
      templateId: string;
      fieldId: string;
    }) => deleteQuestionnaireField(templateId, fieldId),
    onSettled: (_result, _error, { templateId, fieldId }) => {
      queryClient.removeQueries({
        queryKey: queryKeys.questionnaires.templates.field(templateId, fieldId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.fields(templateId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.detail(templateId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}

export function useQuestionnaireSubmissions(
  filters: QuestionnaireSubmissionListFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: queryKeys.questionnaires.submissions.list(filters),
    queryFn: () => fetchQuestionnaireSubmissions(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useLeadQuestionnaireSubmissions(
  leadId: string | null,
  options?: {
    templateId?: string;
    limit?: number;
    enabled?: boolean;
    refetchInterval?: number | false;
  },
) {
  const limit = options?.limit ?? 5;
  const byLeadKey = leadId
    ? queryKeys.questionnaires.submissions.byLead(leadId, {
        templateId: options?.templateId,
        limit,
      })
    : queryKeys.questionnaires.submissions.details();

  const filters = leadId
    ? leadSubmissionListFilters(leadId, {
        templateId: options?.templateId,
        limit,
      })
    : { page: 1, limit: 1 };

  return useQuery({
    queryKey: byLeadKey,
    queryFn: () => fetchQuestionnaireSubmissions(filters),
    enabled: Boolean(leadId) && (options?.enabled ?? true),
    refetchInterval: options?.refetchInterval,
    select: (response) => ({
      ...response,
      leadStatus: deriveLeadQuestionnaireStatus(
        response.data,
        options?.templateId,
      ),
    }),
  });
}

export function useQuestionnaireSubmission(id: string | null) {
  return useQuery({
    queryKey: id
      ? queryKeys.questionnaires.submissions.detail(id)
      : queryKeys.questionnaires.submissions.details(),
    queryFn: () => fetchQuestionnaireSubmission(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateQuestionnaireSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ autosave, ...input }: CreateQuestionnaireSubmissionVariables) => {
      void autosave
      return createQuestionnaireSubmission(input)
    },
    onSuccess: (submission, variables) => {
      applySubmissionMutationCache(queryClient, submission, {
        meta: { autosave: variables.autosave },
      });
    },
  });
}

export function useUpdateQuestionnaireSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
      autosave,
    }: UpdateQuestionnaireSubmissionVariables) => {
      void autosave
      return updateQuestionnaireSubmission(id, input)
    },
    onSuccess: (submission, variables) => {
      applySubmissionMutationCache(queryClient, submission, {
        meta: { autosave: variables.autosave },
      });
    },
  });
}

export function useQuestionnaireShares(submissionId: string | null) {
  return useQuery({
    queryKey: submissionId
      ? queryKeys.questionnaires.submissions.shares(submissionId)
      : queryKeys.questionnaires.submissions.all,
    queryFn: () => fetchQuestionnaireShares(submissionId as string),
    enabled: Boolean(submissionId),
  });
}

export function useCreateQuestionnaireShare() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      submissionId,
      expiresInDays,
    }: {
      submissionId: string;
      expiresInDays: number;
    }) => createQuestionnaireShare(submissionId, expiresInDays),
    onSuccess: (_share, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.submissions.shares(
          variables.submissionId,
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.submissions.all,
      });
    },
  });
}

export function useRevokeQuestionnaireShare(submissionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shareId: string) => revokeQuestionnaireShare(shareId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.submissions.shares(submissionId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.submissions.all,
      });
    },
  });
}

export function useDeleteQuestionnaireSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuestionnaireSubmission,
    onSettled: (_result, _error, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.questionnaires.submissions.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.submissions.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.questionnaires.templates.all,
      });
    },
  });
}
