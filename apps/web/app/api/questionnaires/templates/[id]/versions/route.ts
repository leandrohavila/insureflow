import { backendFetch, proxyBackendResponse } from "@/lib/api/backend";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const response = await backendFetch(
    `/api/v1/questionnaires/templates/${id}/versions`,
  );
  return proxyBackendResponse(response);
}

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const response = await backendFetch(
    `/api/v1/questionnaires/templates/${id}/versions`,
    {
      method: "POST",
      body: JSON.stringify({}),
    },
  );
  return proxyBackendResponse(response);
}
