import { NextResponse } from "next/server"

import { isIntelligentFormBranch } from "@repo/forms-library"

import { backendFetch, proxyBackendResponse } from "@/lib/api/backend"

type RouteContext = {
  params: Promise<{ branch: string }>
}

export const dynamic = "force-dynamic"

export async function POST(request: Request, context: RouteContext) {
  const { branch } = await context.params
  if (!isIntelligentFormBranch(branch)) {
    return NextResponse.json(
      { message: "Ramo de questionário inválido" },
      { status: 400 },
    )
  }

  const response = await backendFetch(
    `/api/v1/questionnaires/intelligent-forms/${branch}`,
    {
      method: "POST",
      body: "{}",
    },
    request,
  )
  return proxyBackendResponse(response)
}
