import { describe, expect, it } from "vitest"

import {
  isIntelligentQuestionnaireBranch,
  resolveSubmissionBranch,
  selectLeadDraftToResume,
  submissionBelongsToLead,
} from "./resume-lead-draft"

describe("resume lead draft", () => {
  it("escolhe o rascunho mais recente e ignora questionário finalizado", () => {
    const selected = selectLeadDraftToResume([
      {
        id: "done",
        templateId: "tpl-auto",
        status: "completed",
        updatedAt: "2026-12-20T18:00:00.000Z",
        branch: "auto",
      },
      {
        id: "older-draft",
        templateId: "tpl-auto",
        status: "draft",
        updatedAt: "2026-12-19T10:00:00.000Z",
        branch: "auto",
      },
      {
        id: "latest-draft",
        templateId: "tpl-home",
        status: "draft",
        updatedAt: "2026-12-20T12:00:00.000Z",
        branch: "residencial",
      },
    ])

    expect(selected?.id).toBe("latest-draft")
  })

  it("não inventa rascunho quando só há questionário finalizado", () => {
    expect(
      selectLeadDraftToResume([
        {
          id: "done",
          templateId: "tpl-auto",
          status: "submitted",
          updatedAt: "2026-12-20T18:00:00.000Z",
        },
      ]),
    ).toBeNull()
  })

  it("distingue ramo inteligente de template comum", () => {
    expect(isIntelligentQuestionnaireBranch("auto")).toBe(true)
    expect(isIntelligentQuestionnaireBranch("residencial")).toBe(true)
    expect(isIntelligentQuestionnaireBranch("empresarial")).toBe(true)
    expect(isIntelligentQuestionnaireBranch(null)).toBe(false)
    expect(isIntelligentQuestionnaireBranch("vida")).toBe(false)
  })

  it("reconhece o ramo inteligente pelo template ou pela versão publicada", () => {
    expect(
      resolveSubmissionBranch({
        branch: null,
        template: {
          id: "tpl-auto",
          name: "Questionário Automóvel",
          version: 1,
          status: "active",
          branch: "auto",
        },
        templateVersion: null,
      }),
    ).toBe("auto")
    expect(
      resolveSubmissionBranch({
        branch: null,
        template: {
          id: "tpl-custom",
          name: "Template comum",
          version: 1,
          status: "active",
        },
        templateVersion: {
          id: "ver-1",
          versionNumber: 1,
          definition: { branch: "empresarial" },
        },
      }),
    ).toBe("empresarial")
    expect(
      resolveSubmissionBranch({
        branch: null,
        template: {
          id: "tpl-custom",
          name: "Template comum",
          version: 1,
          status: "active",
        },
        templateVersion: null,
      }),
    ).toBeNull()
  })

  it("confirma que o rascunho pertence ao lead informado", () => {
    expect(
      submissionBelongsToLead({ leadId: "lead-1", lead: null }, "lead-1"),
    ).toBe(true)
    expect(
      submissionBelongsToLead(
        { leadId: null, lead: { id: "lead-2", name: "Outro" } },
        "lead-1",
      ),
    ).toBe(false)
  })
})
