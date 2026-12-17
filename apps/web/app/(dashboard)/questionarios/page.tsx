import { redirect } from "next/navigation"

import { requirePermission } from "@/lib/auth/guards"

/** Hub: evita o placeholder do catch-all; a central real vive em Templates. */
export default async function QuestionariosIndexPage() {
  await requirePermission("questionnaires:view")
  redirect("/questionarios/templates")
}
