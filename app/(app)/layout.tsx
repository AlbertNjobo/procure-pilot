import type { ReactNode } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { OnboardingGuide } from "@/components/onboarding"

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav />
        <main id="main-content" className="flex-1">{children}</main>
      </div>
      <OnboardingGuide />
    </div>
  )
}
