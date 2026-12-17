"use client"

import { IntelligentQuestionnaireShareDialog } from "@/components/questionnaires/intelligent-questionnaire-share-dialog"
import type { QuestionnaireTemplate } from "@/lib/data-access/modules/questionnaires"

type BuilderShareDialogProps = {
  open: boolean
  template: QuestionnaireTemplate | null
  canManage: boolean
  onOpenChange: (open: boolean) => void
}

/** Wrapper do Builder — reutiliza o diálogo inteligente E11. */
export function BuilderShareDialog({
  open,
  template,
  canManage,
  onOpenChange,
}: BuilderShareDialogProps) {
  return (
    <IntelligentQuestionnaireShareDialog
      open={open}
      context="builder"
      canManage={canManage}
      initialTemplate={template}
      onOpenChange={onOpenChange}
    />
  )
}
