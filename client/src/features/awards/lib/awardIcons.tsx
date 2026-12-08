import {
  LuAward,
  LuLaptop,
  LuPalette,
  LuRocket,
  LuUsers,
} from "react-icons/lu"
import type { AwardTrack } from "@/types/award"

interface AwardCategoryIconProps {
  track: AwardTrack
  title?: string
  className?: string
}

export function AwardCategoryIcon({
  track,
  title,
  className,
}: AwardCategoryIconProps) {
  const normalizedTitle = (title ?? "").toLowerCase()

  if (normalizedTitle.includes("young") || normalizedTitle.includes("youth")) {
    return <LuRocket className={className} />
  }
  if (
    normalizedTitle.includes("community") ||
    normalizedTitle.includes("social")
  ) {
    return <LuUsers className={className} />
  }
  if (normalizedTitle.includes("art") || normalizedTitle.includes("culture")) {
    return <LuPalette className={className} />
  }
  if (
    normalizedTitle.includes("tech") ||
    normalizedTitle.includes("innovat") ||
    normalizedTitle.includes("digital")
  ) {
    return <LuLaptop className={className} />
  }

  switch (track) {
    case "Technology & Innovation":
      return <LuLaptop className={className} />
    case "Arts & Culture":
      return <LuPalette className={className} />
    case "Social Impact":
      return <LuUsers className={className} />
    case "Youth & Emerging":
      return <LuRocket className={className} />
    case "Leadership & Business":
    default:
      return <LuAward className={className} />
  }
}
