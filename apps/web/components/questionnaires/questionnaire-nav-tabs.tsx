"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { crmFilterChipClass } from "@/components/crm/crm-controls"
import { cn } from "@/lib/utils"

const tabs = [
  { href: "/questionarios/templates", label: "Templates" },
  { href: "/questionarios/respostas", label: "Respostas" },
] as const

export function QuestionnaireNavTabs() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação de questionários"
      className="flex w-fit flex-wrap items-center gap-[var(--if-layout-button-gap)]"
    >
      {tabs.map((tab) => {
        const active = pathname.startsWith(tab.href)
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(crmFilterChipClass(active))}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
