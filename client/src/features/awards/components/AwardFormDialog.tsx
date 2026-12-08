import { useEffect, useState } from "react"
import { Controller, useFieldArray, useForm, type FieldPath } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LuLoaderCircle, LuPlus, LuTrash2 } from "react-icons/lu"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AGE_GROUPS, AWARD_TRACKS } from "@/lib/constants"
import { extractApiErrorMessage, extractFieldErrors } from "@/lib/formatters"
import {
  awardFormSchema,
  type AwardFormValues,
} from "../schemas/awardSchemas"
import type { AgeGroup, Award, CreateAwardInput } from "@/types/award"

interface AwardFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingAward: Award | null
  isSubmitting: boolean
  onSubmit: (values: CreateAwardInput) => Promise<void>
}

const trackItems = AWARD_TRACKS.map((track) => ({
  value: track,
  label: track,
}))

export function AwardFormDialog({
  open,
  onOpenChange,
  editingAward,
  isSubmitting,
  onSubmit,
}: AwardFormDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<AwardFormValues>({
    resolver: zodResolver(awardFormSchema),
    defaultValues: {
      title: "",
      track: AWARD_TRACKS[0],
      description: "",
      eligibilityCriteria: [{ value: "" }],
      eligibleAgeGroups: AGE_GROUPS.map((g) => g.value),
      isActive: true,
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "eligibilityCriteria",
  })

  useEffect(() => {
    if (!open) return
    if (editingAward) {
      form.reset({
        title: editingAward.title,
        track: editingAward.track,
        description: editingAward.description,
        eligibilityCriteria:
          editingAward.eligibilityCriteria.length > 0
            ? editingAward.eligibilityCriteria.map((value) => ({ value }))
            : [{ value: "" }],
        eligibleAgeGroups: editingAward.eligibleAgeGroups,
        isActive: editingAward.isActive,
      })
    } else {
      form.reset({
        title: "",
        track: AWARD_TRACKS[0],
        description: "",
        eligibilityCriteria: [{ value: "" }],
        eligibleAgeGroups: AGE_GROUPS.map((g) => g.value),
        isActive: true,
      })
    }
  }, [open, editingAward, form])

  const handleFormSubmit = form.handleSubmit(async (values) => {
    setServerError(null)
    try {
      await onSubmit({
        title: values.title,
        track: values.track,
        description: values.description,
        eligibilityCriteria: values.eligibilityCriteria.map(
          (item) => item.value
        ),
        eligibleAgeGroups: values.eligibleAgeGroups,
        isActive: values.isActive,
      })
    } catch (error) {
      setServerError(extractApiErrorMessage(error, "Failed to save award."))
      extractFieldErrors(error).forEach(({ field, message }) => {
        form.setError(field as FieldPath<AwardFormValues>, { message })
      })
    }
  })

  const { errors } = form.formState

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setServerError(null)
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold">
            {editingAward ? "Edit Award Category" : "Create Award Category"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {editingAward
              ? "Update award details, eligibility criteria, or visibility."
              : "Add a new OCAI Awards 2026 category for public nominations."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
          {serverError && (
            <Alert variant="destructive">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="award-title">Award Title</Label>
              <Input
                id="award-title"
                placeholder="e.g., Young Innovator Award"
                className="h-9 bg-white text-sm"
                {...form.register("title")}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label>Award Track</Label>
              <Controller
                control={form.control}
                name="track"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    items={trackItems}
                    onValueChange={(val) => {
                      if (val) field.onChange(val)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full bg-white text-xs sm:text-sm">
                      <SelectValue placeholder="Select track" />
                    </SelectTrigger>
                    <SelectContent>
                      {trackItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.track && (
                <p className="text-xs text-destructive">{errors.track.message}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="award-description">Description</Label>
              <Textarea
                id="award-description"
                rows={3}
                placeholder="Describe what achievements and impact this award recognizes..."
                className="bg-white text-sm"
                {...form.register("description")}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          {/* Structured Eligibility Criteria */}
          <div className="space-y-2 rounded-lg border border-border bg-[#F9FAFB] p-3.5">
            <div className="flex items-center justify-between">
              <Label>Eligibility Criteria</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 text-xs"
                onClick={() => append({ value: "" })}
              >
                <LuPlus className="size-3.5" />
                Add Criterion
              </Button>
            </div>

            <div className="space-y-2">
              {fields.map((fieldItem, index) => (
                <div key={fieldItem.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder={`Criterion #${index + 1}`}
                      className="h-9 bg-white text-xs sm:text-sm"
                      {...form.register(`eligibilityCriteria.${index}.value`)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      disabled={fields.length <= 1}
                      onClick={() => remove(index)}
                      aria-label="Remove criterion"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <LuTrash2 className="size-4" />
                    </Button>
                  </div>
                  {errors.eligibilityCriteria?.[index]?.value && (
                    <p className="text-xs text-destructive">
                      {errors.eligibilityCriteria[index]?.value?.message}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {errors.eligibilityCriteria?.root && (
              <p className="text-xs text-destructive">
                {errors.eligibilityCriteria.root.message}
              </p>
            )}
          </div>

          {/* Eligible Age Groups */}
          <div className="space-y-2">
            <Label>Eligible Age Groups</Label>
            <Controller
              control={form.control}
              name="eligibleAgeGroups"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {AGE_GROUPS.map((group) => {
                    const checked = field.value.includes(group.value)
                    return (
                      <label
                        key={group.value}
                        className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-white px-2.5 py-2 text-xs hover:border-primary/40"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(nextChecked) => {
                            const updated: AgeGroup[] = nextChecked
                              ? [...field.value, group.value]
                              : field.value.filter((v) => v !== group.value)
                            field.onChange(updated)
                          }}
                        />
                        <span>{group.value} yrs</span>
                      </label>
                    )
                  })}
                </div>
              )}
            />
            {errors.eligibleAgeGroups && (
              <p className="text-xs text-destructive">
                {errors.eligibleAgeGroups.message}
              </p>
            )}
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-[#F9FAFB] px-3.5 py-3">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Active Category
              </p>
              <p className="text-[11px] text-muted-foreground">
                Only active award categories appear to customers for nomination.
              </p>
            </div>
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                />
              )}
            />
          </div>

          <DialogFooter className="border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="gap-2 bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
            >
              {isSubmitting && (
                <LuLoaderCircle className="size-4 animate-spin" />
              )}
              <span>
                {isSubmitting
                  ? "Saving..."
                  : editingAward
                    ? "Save Changes"
                    : "Create Award"}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
