import { CustomersPortfolioPage } from "@/components/crm/customers-portfolio-page"
import { requirePermission } from "@/lib/auth/guards"

export default async function CrmCustomersRoute() {
  await requirePermission("clients:view")
  return <CustomersPortfolioPage />
}
