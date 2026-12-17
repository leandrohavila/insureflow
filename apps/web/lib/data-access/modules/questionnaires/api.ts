import { apiClient } from "@/lib/data-access/api-client";

import {
  normalizeQuestionnaireField,
  normalizeQuestionnaireSubmission,
  normalizeQuestionnaireSubmissionList,
  normalizeQuestionnaireTemplate,
  normalizeQuestionnaireTemplateList,
} from "./normalizers";
import type {
  BackendQuestionnaireField,
  BackendQuestionnaireSubmission,
  BackendQuestionnaireSubmissionListResponse,
  BackendQuestionnaireTemplate,
  BackendQuestionnaireTemplateListResponse,
  CreateQuestionnaireFieldInput,
  CreateQuestionnaireSubmissionInput,
  CreateQuestionnaireTemplateInput,
  QuestionnaireSubmissionListFilters,
  QuestionnaireTemplateListFilters,
  UpdateQuestionnaireFieldInput,
  UpdateQuestionnaireSubmissionInput,
  UpdateQuestionnaireTemplateInput,
  QuestionnaireShare,
  QuestionnaireTemplateSuggestion,
  QuestionnaireTemplateVersion,
  RestoreQuestionnaireTemplateVersionResult,
} from "./types";

const QUESTIONNAIRE_TEMPLATES_PATH = "/api/questionnaires/templates";
const QUESTIONNAIRE_SUBMISSIONS_PATH = "/api/questionnaires/submissions";
const QUESTIONNAIRE_SUGGESTIONS_PATH = "/api/questionnaires/template-suggestions";

function toTemplateQueryString(filters: QuestionnaireTemplateListFilters = {}) {
  const params = new URLSearchParams();

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status && filters.status !== "all")
    params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const query = params.toString();
  return query ? `?${query}` : "";
}

function toSubmissionQueryString(
  filters: QuestionnaireSubmissionListFilters = {},
) {
  const params = new URLSearchParams();

  if (filters.templateId) params.set("templateId", filters.templateId);
  if (filters.status && filters.status !== "all")
    params.set("status", filters.status);
  if (filters.origin && filters.origin !== "all")
    params.set("origin", filters.origin);
  if (filters.mode && filters.mode !== "all") params.set("mode", filters.mode);
  if (filters.leadId) params.set("leadId", filters.leadId);
  if (filters.customerId) params.set("customerId", filters.customerId);
  if (filters.dealId) params.set("dealId", filters.dealId);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const query = params.toString();
  return query ? `?${query}` : "";
}

export async function fetchQuestionnaireTemplateSuggestions(leadId: string) {
  return apiClient.get<QuestionnaireTemplateSuggestion>(
    `${QUESTIONNAIRE_SUGGESTIONS_PATH}?leadId=${encodeURIComponent(leadId)}`,
  );
}

export async function fetchQuestionnaireTemplates(
  filters: QuestionnaireTemplateListFilters = {},
) {
  const response =
    await apiClient.get<BackendQuestionnaireTemplateListResponse>(
      `${QUESTIONNAIRE_TEMPLATES_PATH}${toTemplateQueryString(filters)}`,
    );
  return normalizeQuestionnaireTemplateList(response);
}

export async function fetchQuestionnaireTemplate(id: string) {
  const template = await apiClient.get<BackendQuestionnaireTemplate>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${id}`,
  );
  return normalizeQuestionnaireTemplate(template);
}

export async function createQuestionnaireTemplate(
  input: CreateQuestionnaireTemplateInput,
) {
  const template = await apiClient.post<BackendQuestionnaireTemplate>(
    QUESTIONNAIRE_TEMPLATES_PATH,
    input,
  );
  return normalizeQuestionnaireTemplate(template);
}

export async function updateQuestionnaireTemplate(
  id: string,
  input: UpdateQuestionnaireTemplateInput,
) {
  const template = await apiClient.patch<BackendQuestionnaireTemplate>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${id}`,
    input,
  );
  return normalizeQuestionnaireTemplate(template);
}

export async function deleteQuestionnaireTemplate(id: string) {
  return apiClient.delete<
    | { deleted: true; id: string }
    | { deleted: false; archived: true; template: BackendQuestionnaireTemplate }
  >(`${QUESTIONNAIRE_TEMPLATES_PATH}/${id}`);
}

export async function fetchQuestionnaireTemplateVersions(templateId: string) {
  return apiClient.get<QuestionnaireTemplateVersion[]>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/versions`,
  );
}

export async function publishQuestionnaireTemplateVersion(templateId: string) {
  return apiClient.post<QuestionnaireTemplateVersion>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/versions`,
    {},
  );
}

export async function restoreQuestionnaireTemplateVersion(
  templateId: string,
  versionId: string,
) {
  const result =
    await apiClient.post<RestoreQuestionnaireTemplateVersionResult>(
      `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/versions/${versionId}/restore`,
      {},
    );
  return {
    ...result,
    template: normalizeQuestionnaireTemplate(
      result.template as unknown as BackendQuestionnaireTemplate,
    ),
  };
}

export async function createQuestionnaireField(
  templateId: string,
  input: CreateQuestionnaireFieldInput,
) {
  const field = await apiClient.post<BackendQuestionnaireField>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/fields`,
    input,
  );
  return normalizeQuestionnaireField(field);
}

export async function fetchQuestionnaireFields(templateId: string) {
  const fields = await apiClient.get<BackendQuestionnaireField[]>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/fields`,
  );
  return fields.map(normalizeQuestionnaireField);
}

export async function fetchQuestionnaireField(
  templateId: string,
  fieldId: string,
) {
  const field = await apiClient.get<BackendQuestionnaireField>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/fields/${fieldId}`,
  );
  return normalizeQuestionnaireField(field);
}

export async function updateQuestionnaireField(
  templateId: string,
  fieldId: string,
  input: UpdateQuestionnaireFieldInput,
) {
  const field = await apiClient.patch<BackendQuestionnaireField>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/fields/${fieldId}`,
    input,
  );
  return normalizeQuestionnaireField(field);
}

export async function deleteQuestionnaireField(
  templateId: string,
  fieldId: string,
) {
  return apiClient.delete<{ deleted: true; id: string }>(
    `${QUESTIONNAIRE_TEMPLATES_PATH}/${templateId}/fields/${fieldId}`,
  );
}

export async function fetchQuestionnaireSubmissions(
  filters: QuestionnaireSubmissionListFilters = {},
) {
  const path = `${QUESTIONNAIRE_SUBMISSIONS_PATH}${toSubmissionQueryString(filters)}`;

  if (process.env.NEXT_PUBLIC_BUG003_DEBUG === "true") {
    console.debug("[BUG-003][web] fetchQuestionnaireSubmissions", {
      filters,
      path,
    });
  }

  const response =
    await apiClient.get<BackendQuestionnaireSubmissionListResponse>(path);
  return normalizeQuestionnaireSubmissionList(response);
}

export async function fetchQuestionnaireSubmission(id: string) {
  const submission = await apiClient.get<BackendQuestionnaireSubmission>(
    `${QUESTIONNAIRE_SUBMISSIONS_PATH}/${id}`,
  );
  return normalizeQuestionnaireSubmission(submission);
}

export async function createQuestionnaireSubmission(
  input: CreateQuestionnaireSubmissionInput,
) {
  const submission = await apiClient.post<BackendQuestionnaireSubmission>(
    QUESTIONNAIRE_SUBMISSIONS_PATH,
    input,
  );
  return normalizeQuestionnaireSubmission(submission);
}

export async function updateQuestionnaireSubmission(
  id: string,
  input: UpdateQuestionnaireSubmissionInput,
) {
  const submission = await apiClient.patch<BackendQuestionnaireSubmission>(
    `${QUESTIONNAIRE_SUBMISSIONS_PATH}/${id}`,
    input,
  );
  return normalizeQuestionnaireSubmission(submission);
}

export async function ensureIntelligentQuestionnaireForm(
  branch: "auto" | "residencial" | "empresarial",
) {
  const template = await apiClient.post<BackendQuestionnaireTemplate>(
    `/api/questionnaires/intelligent-forms/${branch}`,
    {},
  );
  return normalizeQuestionnaireTemplate(template);
}

export async function deleteQuestionnaireSubmission(id: string) {
  return apiClient.delete<{ deleted: true; id: string }>(
    `${QUESTIONNAIRE_SUBMISSIONS_PATH}/${id}`,
  );
}

export async function fetchQuestionnaireShares(submissionId: string) {
  return apiClient.get<QuestionnaireShare[]>(
    `${QUESTIONNAIRE_SUBMISSIONS_PATH}/${submissionId}/shares`,
  );
}

export async function createQuestionnaireShare(
  submissionId: string,
  expiresInDays: number,
) {
  return apiClient.post<QuestionnaireShare>(
    `${QUESTIONNAIRE_SUBMISSIONS_PATH}/${submissionId}/shares`,
    { expiresInDays },
  );
}

export async function revokeQuestionnaireShare(shareId: string) {
  return apiClient.post<QuestionnaireShare>(
    `/api/questionnaires/shares/${shareId}/revoke`,
    {},
  );
}
