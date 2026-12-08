import { useState } from "react"
import { useNavigate } from "react-router"
import { useAwardsQuery } from "@/features/awards/hooks/useAwardsQuery"
import { AwardDetailDialog } from "@/features/awards/components/AwardDetailDialog"
import { useAuthStore } from "@/store/authStore"
import type { Award } from "@/types/award"
import { LandingNavbar } from "./components/LandingNavbar"
import { HeroSection } from "./components/HeroSection"
import { CategoriesSection } from "./components/CategoriesSection"
import { HowItWorksSection } from "./components/HowItWorksSection"
import { WhyOcaiSection } from "./components/WhyOcaiSection"
import { CtaAndFooterSection } from "./components/CtaAndFooterSection"

export function LandingPage() {
  const navigate = useNavigate()
  const [selectedAward, setSelectedAward] = useState<Award | null>(null)

  const user = useAuthStore((state) => state.user)
  const isAuthenticated = Boolean(user)

  const awardsQuery = useAwardsQuery({ limit: 4, page: 1 })

  const handleNominate = (award?: Award) => {
    const target = award ? `/nominate?awardId=${award.id}` : "/nominate"
    if (!isAuthenticated) {
      navigate("/login", { state: { from: target } })
      return
    }
    if (user?.role === "admin") {
      navigate("/admin/nominations")
      return
    }
    navigate(target)
  }

  return (
    <div
      id="home"
      className="min-h-screen overflow-x-hidden bg-[#F9FAFB] text-foreground"
    >
      <LandingNavbar />

      <main>
        <HeroSection onNominate={() => handleNominate()} />

        <CategoriesSection
          awardsQuery={awardsQuery}
          onSelectAward={setSelectedAward}
        />

        <HowItWorksSection onNominate={() => handleNominate()} />

        <WhyOcaiSection />
      </main>

      <CtaAndFooterSection onNominate={() => handleNominate()} />

      <AwardDetailDialog
        award={selectedAward}
        open={Boolean(selectedAward)}
        onOpenChange={(open) => {
          if (!open) setSelectedAward(null)
        }}
        onNominate={(award) => handleNominate(award)}
      />
    </div>
  )
}
