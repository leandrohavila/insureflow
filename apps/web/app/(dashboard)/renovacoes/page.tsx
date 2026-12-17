import { redirect } from "next/navigation"

import { requirePermission } from "@/lib/auth/guards"

/** Compatibilidade: links legados `/renovacoes` → fila comercial. */
export default async function RenovacoesRedirectPage() {
  await requirePermission("crm:view")
  redirect("/crm/renovacoes")
}
