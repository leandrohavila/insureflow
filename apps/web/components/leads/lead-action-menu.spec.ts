import {
  buildLeadActionMenuItems,
  leadActionMenuSurfaceClass,
} from "@/components/leads/lead-action-menu"
import type { Lead } from "@/lib/data-access/modules/leads"

const session = {
  role: "admin" as const,
  permissions: [
    "crm:view",
    "leads:manage",
    "questionnaires:manage",
  ],
}

function makeLead(overrides: Partial<Lead> = {}): Lead {
  return {
    id: "lead-1",
    name: "Lead Teste",
    email: "lead@test.com",
    phone: "+5511999999999",
    status: "new",
    origin: "SITE",
    dealId: null,
    companyId: "c1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  } as Lead
}

const handlers = {
  session: session as never,
  onSchedule: () => undefined,
  onConvert: () => undefined,
  onEdit: () => undefined,
  onDelete: () => undefined,
  onQuestionnaire: () => undefined,
  onShareQuestionnaire: () => undefined,
  onOpenDeal: () => undefined,
}

describe("LeadActionMenuContent groups (E12.6)", () => {
  it("separates commercial, questionnaire and account actions", () => {
    const items = buildLeadActionMenuItems(makeLead(), handlers)
    const groups = items.map((item) => item.group)

    expect(groups.filter((g) => g === "commercial").length).toBeGreaterThan(0)
    expect(groups.filter((g) => g === "questionnaire")).toEqual([
      "questionnaire",
      "questionnaire",
    ])
    expect(groups.filter((g) => g === "account").length).toBeGreaterThan(0)

    const labels = items.map((item) => item.label)
    expect(labels).toContain("Preencher questionário")
    expect(labels).toContain("Compartilhar questionário")
    expect(labels).toContain("Ligar")
    expect(labels).toContain("Agendar")
  })

  it("uses the light commercial surface tokens (E12.8a.1)", () => {
    expect(leadActionMenuSurfaceClass).toContain("bg-[var(--avila-paper)]")
    expect(leadActionMenuSurfaceClass).toContain("text-[var(--commercial-ink)]")
    expect(leadActionMenuSurfaceClass).toContain(
      "[--accent:var(--commercial-hover)]",
    )
    expect(leadActionMenuSurfaceClass).toContain("min-w-[15.5rem]")
    expect(leadActionMenuSurfaceClass).not.toMatch(/#10294[bB]|avila-navy-9/)
  })

  it("keeps questionnaire labels as single-line copy", () => {
    const items = buildLeadActionMenuItems(makeLead(), handlers)
    for (const item of items.filter((i) => i.group === "questionnaire")) {
      expect(item.label.includes("\n")).toBe(false)
      expect(item.label.length).toBeLessThan(32)
    }
  })
})
