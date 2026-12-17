import { ProposalsPage } from "@/components/quotes/proposals-page"
import { requirePermission } from "@/lib/auth/guards"

export default async function Page() {
  await requirePermission("quotes:view")
  return <ProposalsPage />
}
