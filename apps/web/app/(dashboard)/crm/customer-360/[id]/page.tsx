import { Customer360Workspace } from "@/components/crm/customer-360-workspace"
import { requirePermission } from "@/lib/auth/guards"

type PageProps = {
  params: Promise<{ id: string }>
}

export default async function Customer360Page({ params }: PageProps) {
  await requirePermission("clients:view")
  const { id } = await params
  return <Customer360Workspace customerId={id} />
}
