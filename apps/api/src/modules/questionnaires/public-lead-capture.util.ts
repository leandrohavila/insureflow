import {
  inferDocumentTypeFromDigits,
  isCompleteDocumentForLookup,
  stripDocumentDigits,
} from '../../common/utils/document.util';
import type { QuestionnaireOrigin } from './dto/questionnaire.dto';

export type PublicLeadIdentityField = {
  key: string;
  label?: string | null;
  type?: string | null;
  settings?: unknown;
};

export type PublicLeadIdentity = {
  name?: string;
  email?: string;
  phone?: string;
  document?: string;
  documentType?: 'cpf' | 'cnpj';
};

const NAME_KEYS = new Set([
  'full_name',
  'nome_completo',
  'name',
  'nome',
  'razao_social',
]);
const EMAIL_KEYS = new Set(['email', 'e_mail', 'email_contato']);
const PHONE_KEYS = new Set([
  'phone',
  'telefone',
  'whatsapp',
  'celular',
  'telefone_celular',
]);
const CPF_KEYS = new Set([
  'cpf',
  'main_driver_cpf',
  'driver_cpf',
  'documento',
  'document',
]);
const CNPJ_KEYS = new Set(['cnpj']);

/**
 * Mapeia origem da submission (contrato existente) → Lead.source (texto livre).
 * Facebook/Campanhas podem entrar via source livre no futuro sem novo enum.
 */
export function mapQuestionnaireOriginToLeadSource(
  origin?: string | null,
): string {
  switch ((origin ?? '').toUpperCase()) {
    case 'WHATSAPP':
      return 'whatsapp';
    case 'INSTAGRAM':
      return 'instagram';
    case 'SITE':
      return 'site';
    case 'PHONE':
      return 'telefone';
    case 'INDICATION':
      return 'indicacao';
    case 'INTERNAL':
      return 'link_direto';
    default:
      return 'questionario';
  }
}

export const PUBLIC_CAPTURE_LEAD_SOURCE_LABELS: Record<
  QuestionnaireOrigin,
  string
> = {
  WHATSAPP: 'WhatsApp',
  INSTAGRAM: 'Instagram',
  SITE: 'Site da corretora',
  INTERNAL: 'Link direto',
  PHONE: 'Telefone',
  INDICATION: 'Indicação',
};

function asTrimmedString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readMask(settings: unknown): string | undefined {
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    return undefined;
  }
  const record = settings as Record<string, unknown>;
  for (const key of ['mask', 'defaultMask', 'inputKind'] as const) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim().toLowerCase();
    }
  }
  return undefined;
}

function firstAnswer(
  answers: Record<string, unknown>,
  keys: Set<string>,
): string | undefined {
  for (const key of keys) {
    const value = asTrimmedString(answers[key]);
    if (value) return value;
  }
  return undefined;
}

function pickByFieldMeta(
  fields: PublicLeadIdentityField[],
  answers: Record<string, unknown>,
  predicate: (field: PublicLeadIdentityField) => boolean,
): string | undefined {
  for (const field of fields) {
    if (!predicate(field)) continue;
    const value = asTrimmedString(answers[field.key]);
    if (value) return value;
  }
  return undefined;
}

/**
 * Extrai identidade comercial das respostas públicas.
 * Prefere chaves da biblioteca compartilhada; cai para type/mask/label.
 */
export function extractPublicLeadIdentity(
  fields: PublicLeadIdentityField[],
  answers: Record<string, unknown>,
): PublicLeadIdentity {
  const name =
    firstAnswer(answers, NAME_KEYS) ??
    pickByFieldMeta(fields, answers, (field) => {
      const label = (field.label ?? '').toLowerCase();
      return /nome\s*completo|nome|raz[aã]o\s*social/.test(label);
    });

  const email =
    firstAnswer(answers, EMAIL_KEYS) ??
    pickByFieldMeta(
      fields,
      answers,
      (field) =>
        field.type === 'EMAIL' ||
        readMask(field.settings) === 'email' ||
        /e-?mail/.test((field.label ?? '').toLowerCase()),
    );

  const phone =
    firstAnswer(answers, PHONE_KEYS) ??
    pickByFieldMeta(
      fields,
      answers,
      (field) =>
        field.type === 'PHONE' ||
        readMask(field.settings) === 'phone' ||
        /telefone|whatsapp|celular/.test((field.label ?? '').toLowerCase()),
    );

  const rawCpf =
    firstAnswer(answers, CPF_KEYS) ??
    pickByFieldMeta(
      fields,
      answers,
      (field) =>
        readMask(field.settings) === 'cpf' ||
        /\bcpf\b/.test((field.label ?? '').toLowerCase()),
    );
  const rawCnpj =
    firstAnswer(answers, CNPJ_KEYS) ??
    pickByFieldMeta(
      fields,
      answers,
      (field) =>
        readMask(field.settings) === 'cnpj' ||
        /\bcnpj\b/.test((field.label ?? '').toLowerCase()),
    );

  const cpfDigits = rawCpf ? stripDocumentDigits(rawCpf) : '';
  const cnpjDigits = rawCnpj ? stripDocumentDigits(rawCnpj) : '';

  let document: string | undefined;
  let documentType: 'cpf' | 'cnpj' | undefined;
  if (isCompleteDocumentForLookup(cpfDigits) && cpfDigits.length === 11) {
    document = cpfDigits;
    documentType = 'cpf';
  } else if (
    isCompleteDocumentForLookup(cnpjDigits) &&
    cnpjDigits.length === 14
  ) {
    document = cnpjDigits;
    documentType = 'cnpj';
  } else {
    const anyDoc = cpfDigits || cnpjDigits;
    const inferred = inferDocumentTypeFromDigits(anyDoc);
    if (inferred && isCompleteDocumentForLookup(anyDoc)) {
      document = anyDoc;
      documentType = inferred;
    }
  }

  return {
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(document ? { document } : {}),
    ...(documentType ? { documentType } : {}),
  };
}

export function hasUsablePublicLeadIdentity(identity: PublicLeadIdentity) {
  return Boolean(
    identity.name || identity.email || identity.phone || identity.document,
  );
}

export function resolvePublicLeadDisplayName(identity: PublicLeadIdentity) {
  if (identity.name?.trim()) return identity.name.trim();
  if (identity.email?.includes('@')) {
    return identity.email.split('@')[0].trim() || 'Interessado';
  }
  if (identity.phone?.trim()) return identity.phone.trim();
  if (identity.document) return `Interessado ${identity.document.slice(-4)}`;
  return 'Interessado';
}
