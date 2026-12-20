export const QUESTIONNAIRE_TEMPLATE_STATUSES = [
  "draft",
  "active",
  "archived",
] as const;

export const QUESTIONNAIRE_FIELD_TYPES = [
  "TEXT",
  "TEXTAREA",
  "NUMBER",
  "DATE",
  "BOOLEAN",
  "SELECT",
  "MULTI_SELECT",
  "EMAIL",
  "PHONE",
  "CURRENCY",
  "FILE",
] as const;

export const QUESTIONNAIRE_ORIGINS = [
  "WHATSAPP",
  "INSTAGRAM",
  "SITE",
  "INTERNAL",
  "PHONE",
  "INDICATION",
] as const;

export const QUESTIONNAIRE_SUBMISSION_MODES = ["INTERNAL", "EXTERNAL"] as const;

export const QUESTIONNAIRE_SUBMISSION_STATUSES = [
  "draft",
  "submitted",
  "reviewed",
  "archived",
  "pending_client",
  "in_progress",
  "completed",
  "expired",
  "cancelled",
] as const;

export type QuestionnaireTemplateStatus =
  (typeof QUESTIONNAIRE_TEMPLATE_STATUSES)[number];
export type QuestionnaireFieldType = (typeof QUESTIONNAIRE_FIELD_TYPES)[number];
export type QuestionnaireOrigin = (typeof QUESTIONNAIRE_ORIGINS)[number];
export type QuestionnaireSubmissionMode =
  (typeof QUESTIONNAIRE_SUBMISSION_MODES)[number];
export type QuestionnaireSubmissionStatus =
  (typeof QUESTIONNAIRE_SUBMISSION_STATUSES)[number];

export type JsonObject = Record<string, unknown>;

export type QuestionnaireFieldOption = {
  label: string;
  value: string;
};

export type QuestionnaireField = {
  id: string;
  tenantId: string;
  templateId: string;
  key: string;
  label: string;
  type: QuestionnaireFieldType;
  required: boolean;
  order: number;
  placeholder?: string | null;
  helpText?: string | null;
  options?: QuestionnaireFieldOption[] | null;
  validation?: JsonObject | null;
  settings: JsonObject;
  createdAt: string;
  updatedAt: string;
};

export type QuestionnaireTemplate = {
  id: string;
  tenantId: string;
  name: string;
  description?: string | null;
  status: QuestionnaireTemplateStatus;
  version: number;
  settings: JsonObject;
  fields: QuestionnaireField[];
  submissionsCount: number;
  createdAt: string;
  updatedAt: string;
};

/** Snapshot imutável criado por POST /templates/:id/versions */
export type QuestionnaireTemplateVersion = {
  id: string;
  templateId: string;
  versionNumber: number;
  definition?: JsonObject | null;
  publishedAt: string;
  publishedById?: string | null;
  publishedBy?: {
    id: string;
    name: string;
    email?: string | null;
  } | null;
  createdAt: string;
};

export type RestoreQuestionnaireTemplateVersionResult = {
  template: QuestionnaireTemplate;
  restoredFrom: {
    id: string;
    versionNumber: number;
  };
  publishedVersion: {
    id: string;
    versionNumber: number;
  };
};

export type QuestionnaireTemplateListFilters = {
  search?: string;
  status?: QuestionnaireTemplateStatus | "all";
  page?: number;
  limit?: number;
};

export type QuestionnaireListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type QuestionnaireTemplateListResponse = {
  data: QuestionnaireTemplate[];
  meta: QuestionnaireListMeta;
};

export type CreateQuestionnaireTemplateInput = {
  name: string;
  description?: string;
  status?: QuestionnaireTemplateStatus;
  version?: number;
  settings?: JsonObject;
};

export type UpdateQuestionnaireTemplateInput =
  Partial<CreateQuestionnaireTemplateInput>;

export type CreateQuestionnaireFieldInput = {
  key: string;
  label: string;
  type: QuestionnaireFieldType;
  required?: boolean;
  order?: number;
  placeholder?: string;
  helpText?: string;
  options?: QuestionnaireFieldOption[];
  validation?: JsonObject;
  settings?: JsonObject;
};

export type UpdateQuestionnaireFieldInput =
  Partial<CreateQuestionnaireFieldInput>;

export type QuestionnaireSubmissionTemplateSummary = {
  id: string;
  name: string;
  version: number;
  status: QuestionnaireTemplateStatus;
  branch?: string | null;
};

export type QuestionnaireSubmissionLeadSummary = {
  id: string;
  name: string;
  phone?: string | null;
  assignedTo?: string | null;
};

export type QuestionnaireSubmissionUserSummary = {
  id: string;
  name: string;
  email?: string | null;
};

export type QuestionnaireSubmission = {
  id: string;
  tenantId: string;
  templateId: string;
  template?: QuestionnaireSubmissionTemplateSummary | null;
  lead?: QuestionnaireSubmissionLeadSummary | null;
  updatedBy?: QuestionnaireSubmissionUserSummary | null;
  mode: QuestionnaireSubmissionMode;
  origin: QuestionnaireOrigin;
  status: QuestionnaireSubmissionStatus;
  branch?: "auto" | "residencial" | "empresarial" | null;
  templateVersion?: {
    id: string;
    versionNumber: number;
    publishedAt?: string | null;
    definition?: unknown;
  } | null;
  answers: JsonObject;
  metadata?: JsonObject | null;
  leadId?: string | null;
  customerId?: string | null;
  dealId?: string | null;
  submittedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type QuestionnaireShareStatus = "active" | "revoked" | "expired";

export type QuestionnaireShare = {
  id: string;
  submissionId: string;
  status: QuestionnaireShareStatus;
  expiresAt: string;
  revokedAt?: string | null;
  createdAt: string;
  createdBy?: { id: string; name: string } | null;
  token?: string;
};

export type QuestionnaireSubmissionListFilters = {
  templateId?: string;
  status?: QuestionnaireSubmissionStatus | "all";
  origin?: QuestionnaireOrigin | "all";
  mode?: QuestionnaireSubmissionMode | "all";
  leadId?: string;
  customerId?: string;
  dealId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
};

export type QuestionnaireSubmissionListResponse = {
  data: QuestionnaireSubmission[];
  meta: QuestionnaireListMeta;
};

export type CreateQuestionnaireSubmissionInput = {
  templateId: string;
  mode?: QuestionnaireSubmissionMode;
  origin?: QuestionnaireOrigin;
  status?: QuestionnaireSubmissionStatus;
  answers?: JsonObject;
  metadata?: JsonObject;
  leadId?: string;
  customerId?: string;
  dealId?: string;
  submittedAt?: string;
};

export type UpdateQuestionnaireSubmissionInput =
  Partial<CreateQuestionnaireSubmissionInput> & {
    expectedUpdatedAt?: string;
  };

export type QuestionnaireTemplateSuggestion = {
  leadId: string;
  businessUnitType: "INSURANCE" | "REAL_ESTATE" | null;
  interestCategories: string[];
  match: "unique" | "ambiguous" | "none";
  reason?: "missing_interest" | "no_template" | null;
  suggestedTemplateId: string | null;
  templates: Array<{
    id: string;
    name: string;
    version: number;
    status: string;
    settings?: Record<string, unknown> | null;
  }>;
};

export type BackendQuestionnaireField = Omit<
  QuestionnaireField,
  "required" | "order" | "options" | "settings"
> & {
  required?: boolean | null;
  order?: number | null;
  options?: unknown;
  settings?: JsonObject | null;
};

export type BackendQuestionnaireTemplate = Omit<
  QuestionnaireTemplate,
  "fields" | "submissionsCount" | "settings"
> & {
  fields?: BackendQuestionnaireField[] | null;
  settings?: JsonObject | null;
  _count?: { submissions?: number | null } | null;
};

export type BackendQuestionnaireTemplateListResponse = {
  data?: BackendQuestionnaireTemplate[] | null;
  meta?: Partial<QuestionnaireListMeta> | null;
};

export type BackendQuestionnaireSubmission = Omit<
  QuestionnaireSubmission,
  "answers" | "template" | "lead" | "updatedBy"
> & {
  answers?: JsonObject | null;
  template?: QuestionnaireSubmissionTemplateSummary | null;
  lead?: QuestionnaireSubmissionLeadSummary | null;
  updatedBy?: QuestionnaireSubmissionUserSummary | null;
};

export type BackendQuestionnaireSubmissionListResponse = {
  data?: BackendQuestionnaireSubmission[] | null;
  meta?: Partial<QuestionnaireListMeta> | null;
};
