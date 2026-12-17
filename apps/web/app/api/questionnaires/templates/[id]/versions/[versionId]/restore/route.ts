import { backendFetch, proxyBackendResponse } from "@/lib/api/backend"

type RouteContext = {
  params: Promise<{ id: string; versionId: string }>
}

export async function POST(_request: Request, context: RouteContext) {
  const { id, versionId } = await context.params
  const response = await backendFetch(
    `/api/v1/questionnaires/templates/${id}/versions/${versionId}/restore`,
    {
      method: "POST",
      body: JSON.stringify({}),
    },
  )
  return proxyBackendResponse(response)
}
