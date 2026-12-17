import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  adminNavGroups,
  filterNavBySession,
  flattenNavGroups,
  hiddenNavItems,
  isAdminMaster,
  isNavItemActive,
  mainNav,
  realEstateNav,
  resolveOperationalNav,
} from "./navigation.ts"

describe("menu de produção", () => {
  it("Corretora agrupa CRM, Seguros e Automação sem hub CRM nem Sinistros", () => {
    const hrefs = mainNav.map((item) => item.href)
    assert.deepEqual(hrefs, [
      "/",
      "/leads",
      "/crm/negocios",
      "/crm/agenda",
      "/crm/reativacoes",
      "/crm/campaigns/reactivation",
      "/clientes",
      "/crm/clientes",
      "/crm/dashboard-360",
      "/questionarios/templates",
      "/cotacoes",
      "/propostas",
      "/apolices",
      "/crm/renovacoes",
      "/crm/follow-ups",
      "/automacao/reativacao",
      "/whatsapp",
      "/configuracoes",
    ])
    assert.equal(hrefs.includes("/sinistros"), false)
    assert.equal(hrefs.includes("/crm"), false)
  })

  it("Ávila Imóveis não inclui Visitas", () => {
    const hrefs = realEstateNav.map((item) => item.href)
    assert.deepEqual(hrefs, [
      "/",
      "/real-estate/properties",
      "/real-estate/owners",
      "/real-estate/leads",
      "/real-estate/portal",
      "/configuracoes",
    ])
    assert.equal(hrefs.includes("/real-estate/visits"), false)
  })

  it("itens ocultos permanecem no catálogo para ACL/rotas", () => {
    const hrefs = hiddenNavItems.map((item) => item.href)
    assert.ok(hrefs.includes("/sinistros"))
    assert.ok(hrefs.includes("/real-estate/visits"))
    assert.ok(hrefs.includes("/crm"))
    assert.ok(hrefs.includes("/automacao"))
    assert.equal(hrefs.includes("/apolices"), false)
    assert.equal(hrefs.includes("/whatsapp"), false)
  })

  it("admin consolida seguros, imóveis e automação", () => {
    const hrefs = flattenNavGroups(adminNavGroups).map((item) => item.href)
    assert.ok(hrefs.includes("/leads"))
    assert.ok(hrefs.includes("/crm/negocios"))
    assert.ok(hrefs.includes("/crm/agenda"))
    assert.ok(hrefs.includes("/apolices"))
    assert.ok(hrefs.includes("/crm/renovacoes"))
    assert.ok(hrefs.includes("/crm/follow-ups"))
    assert.ok(hrefs.includes("/automacao/reativacao"))
    assert.ok(hrefs.includes("/whatsapp"))
    assert.ok(hrefs.includes("/real-estate/properties"))
    assert.ok(hrefs.includes("/real-estate/portal"))
    assert.ok(hrefs.includes("/configuracoes/governanca/usuarios"))
    assert.ok(hrefs.includes("/configuracoes/governanca/matriz"))
    assert.equal(hrefs.includes("/real-estate/visits"), false)
    const labels = adminNavGroups.map((g) => g.label)
    assert.deepEqual(labels, [
      "",
      "CRM",
      "Seguros",
      "Imobiliário",
      "Automação",
      "Governança",
    ])
    const crmTitles = adminNavGroups
      .find((group) => group.id === "crm")
      ?.items.map((item) => item.title)
    assert.deepEqual(crmTitles, [
      "Leads",
      "Pipeline",
      "Agenda Comercial",
      "Reativações",
      "Campanhas de Reativação",
      "Clientes",
      "Customer 360",
      "Dashboard 360",
    ])
    assert.ok(hrefs.includes("/crm/reativacoes"))
    assert.ok(hrefs.includes("/crm/campaigns/reactivation"))
  })

  it("Customer 360 abre a carteira e o Dashboard 360 permanece separado", () => {
    const crm = adminNavGroups.find((group) => group.id === "crm")
    const customer = crm?.items.find((item) => item.title === "Customer 360")
    const dashboard = crm?.items.find((item) => item.title === "Dashboard 360")
    assert.equal(customer?.href, "/crm/clientes")
    assert.equal(customer?.permission, "clients:view")
    assert.deepEqual(customer?.activePrefixes, [
      "/crm/clientes",
      "/crm/customer-360",
    ])
    assert.equal(dashboard?.href, "/crm/dashboard-360")
    assert.equal(dashboard?.permission, "crm:view")
    assert.equal(customer?.href === dashboard?.href, false)
    assert.equal(isNavItemActive("/crm/customer-360/cus_1", customer!), true)
    assert.equal(isNavItemActive("/crm/dashboard-360", customer!), false)
    assert.equal(isNavItemActive("/crm/dashboard-360", dashboard!), true)
    assert.equal(isNavItemActive("/crm/clientes", dashboard!), false)
  })

  it("órfãs internas não entram no menu", () => {
    const hrefs = [
      ...mainNav,
      ...realEstateNav,
      ...flattenNavGroups(adminNavGroups),
    ].map((item) => item.href)
    assert.equal(hrefs.includes("/crm/customer-360"), false)
    assert.equal(hrefs.some((h) => h.startsWith("/crm/importacoes")), false)
    assert.equal(hrefs.includes("/real-estate/properties/new"), false)
  })

  it("isAdminMaster analisa todas as roles, não só a primeira", () => {
    assert.equal(isAdminMaster("admin"), true)
    assert.equal(isAdminMaster("super_admin"), true)
    assert.equal(isAdminMaster("comercial"), false)
    assert.equal(isAdminMaster(["comercial", "admin"]), true)
    assert.equal(isAdminMaster(["viewer", "leitura", "super_admin"]), true)
    assert.equal(isAdminMaster(["comercial", "gerencia"]), false)
    assert.equal(isAdminMaster([]), false)
    assert.equal(isAdminMaster(undefined), false)
  })

  it("filtro de ACL continua no menu operacional", () => {
    const session = {
      role: "comercial",
      roles: ["comercial"],
      permissions: ["dashboard:view", "leads:view"],
    } as Parameters<typeof filterNavBySession>[1]
    const filtered = filterNavBySession(mainNav, session)
    assert.deepEqual(
      filtered.map((i) => i.href),
      ["/", "/leads"],
    )
  })

  it("Admin Master não filtra o menu por ACL", () => {
    const session = {
      role: "viewer",
      roles: ["comercial", "admin"],
      permissions: [],
    } as Parameters<typeof resolveOperationalNav>[0]
    const groups = resolveOperationalNav(session, true)
    assert.deepEqual(
      groups.map((g) => g.label),
      ["", "CRM", "Seguros", "Imobiliário", "Automação", "Governança"],
    )
    const hrefs = flattenNavGroups(groups).map((item) => item.href)
    assert.ok(hrefs.includes("/leads"))
    assert.ok(hrefs.includes("/real-estate/properties"))
    assert.ok(hrefs.includes("/real-estate/portal"))
    assert.ok(hrefs.includes("/configuracoes/governanca/usuarios"))
  })

  it("operador em Ávila Imóveis ainda respeita ACL", () => {
    const session = {
      role: "comercial",
      roles: ["comercial"],
      permissions: ["dashboard:view", "settings:view"],
    } as Parameters<typeof resolveOperationalNav>[0]
    const groups = resolveOperationalNav(session, true)
    assert.deepEqual(
      flattenNavGroups(groups).map((item) => item.href),
      ["/", "/configuracoes"],
    )
  })
})
