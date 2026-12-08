import { LuRotateCcw } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DebouncedSearchInput } from "@/components/common/DebouncedSearchInput"
import { AGE_GROUPS, AWARD_TRACKS } from "@/lib/constants"
import type { AgeGroup, AwardTrack } from "@/types/award"

interface AwardFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  track: AwardTrack | "all"
  onTrackChange: (value: AwardTrack | "all") => void
  ageGroup: AgeGroup | "all"
  onAgeGroupChange: (value: AgeGroup | "all") => void
  isActiveFilter?: "all" | "true" | "false"
  onIsActiveFilterChange?: (value: "all" | "true" | "false") => void
  isLoading?: boolean
  onReset: () => void
}

const trackItems = [
  { value: "all", label: "All Tracks" },
  ...AWARD_TRACKS.map((track) => ({ value: track, label: track })),
]

const ageItems = [
  { value: "all", label: "All Age Groups" },
  ...AGE_GROUPS.map((group) => ({
    value: group.value,
    label: `${group.value} Years`,
  })),
]

const statusItems = [
  { value: "all", label: "All Statuses" },
  { value: "true", label: "Active Only" },
  { value: "false", label: "Inactive Only" },
]

export function AwardFilters({
  search,
  onSearchChange,
  track,
  onTrackChange,
  ageGroup,
  onAgeGroupChange,
  isActiveFilter,
  onIsActiveFilterChange,
  isLoading = false,
  onReset,
}: AwardFiltersProps) {
  const hasFilters =
    search.trim().length > 0 ||
    track !== "all" ||
    ageGroup !== "all" ||
    (isActiveFilter !== undefined && isActiveFilter !== "all")

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs md:flex-row md:items-center">
      <DebouncedSearchInput
        value={search}
        onDebouncedChange={onSearchChange}
        isLoading={isLoading}
        ariaLabel="Search award categories"
        placeholder="Search awards by title, description, or criteria..."
      />

      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Select
          value={track}
          items={trackItems}
          onValueChange={(val) =>
            onTrackChange((val as AwardTrack | "all") ?? "all")
          }
        >
          <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-44">
            <SelectValue placeholder="All Tracks" />
          </SelectTrigger>
          <SelectContent>
            {trackItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={ageGroup}
          items={ageItems}
          onValueChange={(val) =>
            onAgeGroupChange((val as AgeGroup | "all") ?? "all")
          }
        >
          <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-36">
            <SelectValue placeholder="All Age Groups" />
          </SelectTrigger>
          <SelectContent>
            {ageItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isActiveFilter !== undefined && onIsActiveFilterChange && (
          <Select
            value={isActiveFilter}
            items={statusItems}
            onValueChange={(val) =>
              onIsActiveFilterChange(
                (val as "all" | "true" | "false") ?? "all"
              )
            }
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-32">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {statusItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={onReset}
            className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <LuRotateCcw className="size-3.5" />
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
