import { RenewalsWorkspace } from "@/components/crm/renewals-workspace"
import { CrmPageHeader } from "@/components/crm/crm-page-header"
import { commercialPageClass } from "@/components/crm/commercial-light-shell"
import {
  ContentContainer,
  PageContainer,
} from "@/components/design-system"
import { dsContentLayoutVariant } from "@/lib/design-system"
import { cn } from "@/lib/utils"

export default function CrmRenewalsPage() {
  return (
    <PageContainer className={cn(commercialPageClass)}>
      <ContentContainer variant={dsContentLayoutVariant.crm}>
        <CrmPageHeader
          badge="Comercial"
          title="Renovações"
          description="Fila comercial de apólices próximas do vencimento."
        />
        <RenewalsWorkspace />
      </ContentContainer>
    </PageContainer>
  )
}
