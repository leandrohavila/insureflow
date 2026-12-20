import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/api/backend", () => ({
  backendFetch: vi.fn(),
  proxyBackendResponse: vi.fn(async (response: Response) => response),
}))

import { backendFetch } from "@/lib/api/backend"

import { POST } from "./route"

function call(branch: string) {
  return POST(
    new Request(
      `http://localhost/api/questionnaires/intelligent-forms/${branch}`,
      {
        method: "POST",
        headers: { cookie: "insureflow_access_token=tenant-token" },
        body: "{}",
      },
    ),
    { params: Promise.resolve({ branch }) },
  )
}

describe("proxy do formulário inteligente", () => {
  beforeEach(() => {
    vi.mocked(backendFetch).mockReset()
    vi.mocked(backendFetch).mockResolvedValue(
      new Response(JSON.stringify({ id: "tpl" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    )
  })

  it.each(["auto", "residencial", "empresarial"])(
    "encaminha o ramo %s com a requisição autenticada",
    async (branch) => {
      const response = await call(branch)
      expect(response.status).toBe(201)
      expect(backendFetch).toHaveBeenCalledWith(
        `/api/v1/questionnaires/intelligent-forms/${branch}`,
        { method: "POST", body: "{}" },
        expect.any(Request),
      )
    },
  )

  it("rejeita ramo fora do catálogo sem chamar a API", async () => {
    const response = await call("vida")
    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      message: "Ramo de questionário inválido",
    })
    expect(backendFetch).not.toHaveBeenCalled()
  })

  it("não interpola um segmento de caminho inesperado", async () => {
    const response = await call("../leads")
    expect(response.status).toBe(400)
    expect(backendFetch).not.toHaveBeenCalled()
  })
})
