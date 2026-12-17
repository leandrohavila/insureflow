import { PoliciesPage } from "@/components/policies/policies-page"
import { requirePermission } from "@/lib/auth/guards"

export default async function Page() {
  await requirePermission("policies:view")
  return <PoliciesPage />
}
