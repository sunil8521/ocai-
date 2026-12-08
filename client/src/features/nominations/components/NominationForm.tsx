import { useEffect } from "react"
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "react-router"
import {
  LuArrowRight,
  LuAward,
  LuCheck,
  LuLoaderCircle,
  LuUser,
  LuUsers,
} from "react-icons/lu"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AGE_GROUPS, NOMINATION_TYPES } from "@/lib/constants"
import { extractApiErrorMessage, extractFieldErrors } from "@/lib/formatters"
import { useAuthStore } from "@/store/authStore"
import { useSubmitNominationMutation } from "../hooks/useNominations"
import {
  nominationSchema,
  type NominationFormValues,
} from "../schemas/nominationSchemas"
import { GuardianFieldsSection } from "./GuardianFieldsSection"
import type { AgeGroup, Award } from "@/types/award"
import type { NominationType } from "@/types/nomination"

interface NominationFormProps {
  awards: Award[]
  initialAwardId?: string
  nominatedAwardIds?: string[]
  quotaReached?: boolean
}

export function NominationForm({
  awards,
  initialAwardId = "",
  nominatedAwardIds = [],
  quotaReached = false,
}: NominationFormProps) {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const submitMutation = useSubmitNominationMutation()

  const validInitialAward = awards.some((a) => a.id === initialAwardId)
    ? initialAwardId
    : ""

  const form = useForm<NominationFormValues>({
    resolver: zodResolver(nominationSchema),
    defaultValues: {
      awardId: validInitialAward,
      nominationType: "someone_else",
      nomineeName: "",
      ageGroup: "18-25",
      nomineeMobile: "",
      nomineeEmail: "",
      socialProfileUrl: "",
      biography: "",
      guardianInfo: undefined,
    },
  })

  useEffect(() => {
    if (validInitialAward && !form.getValues("awardId")) {
      form.setValue("awardId", validInitialAward)
    }
  }, [validInitialAward, form])

  const selectedAgeGroup = useWatch({
    control: form.control,
    name: "ageGroup",
  })

  const selectedType = useWatch({
    control: form.control,
    name: "nominationType",
  })

  const selectedAwardId = useWatch({
    control: form.control,
    name: "awardId",
  })

  const bioValue = useWatch({
    control: form.control,
    name: "biography",
  })

  const selectedAward = awards.find((a) => a.id === selectedAwardId)

  const handleNominationTypeChange = (type: NominationType) => {
    form.setValue("nominationType", type, { shouldValidate: true })
    if (type === "self" && user) {
      form.setValue("nomineeName", user.fullName, { shouldValidate: true })
      form.setValue("nomineeEmail", user.email, { shouldValidate: true })
      form.setValue("nomineeMobile", user.mobileNumber ?? "", {
        shouldValidate: true,
      })
    } else if (type === "someone_else") {
      form.setValue("nomineeName", "")
      form.setValue("nomineeEmail", "")
      form.setValue("nomineeMobile", "")
    }
  }

  const handleAgeGroupChange = (nextAgeGroup: AgeGroup) => {
    form.setValue("ageGroup", nextAgeGroup, { shouldValidate: true })
    if (nextAgeGroup === "8-17") {
      const current = form.getValues("guardianInfo")
      if (!current) {
        form.setValue("guardianInfo", {
          fullName: "",
          relationship: "Parent",
          mobileNumber: "",
          email: "",
        })
      }
    } else {
      form.setValue("guardianInfo", undefined, { shouldValidate: false })
      form.clearErrors("guardianInfo")
    }
  }

  const handleAwardChange = (nextAwardId: string) => {
    form.setValue("awardId", nextAwardId, { shouldValidate: true })
    const nextAward = awards.find((a) => a.id === nextAwardId)
    if (
      nextAward &&
      nextAward.eligibleAgeGroups.length > 0 &&
      !nextAward.eligibleAgeGroups.includes(selectedAgeGroup)
    ) {
      handleAgeGroupChange(nextAward.eligibleAgeGroups[0])
    }
  }

  const awardItems = awards.map((award) => ({
    value: award.id,
    label: nominatedAwardIds.includes(award.id)
      ? `${award.title} (Already Nominated)`
      : award.title,
  }))

  const ageItems = AGE_GROUPS.filter((group) =>
    selectedAward
      ? selectedAward.eligibleAgeGroups.includes(group.value)
      : true
  ).map((group) => ({
    value: group.value,
    label: group.label,
  }))

  const onSubmit = form.handleSubmit((values) => {
    const payload = {
      ...values,
      guardianInfo:
        values.ageGroup === "8-17" ? values.guardianInfo : undefined,
    }

    submitMutation.mutate(payload, {
      onSuccess: () => {
        navigate("/my-nominations")
      },
      onError: (error) => {
        const fieldErrors = extractFieldErrors(error)
        fieldErrors.forEach(({ field, message }) => {
          form.setError(field as FieldPath<NominationFormValues>, { message })
        })
      },
    })
  })

  const { errors } = form.formState
  const isSelectedAwardAlreadyNominated = nominatedAwardIds.includes(
    selectedAwardId
  )

  return (
    <Card className="border border-border bg-white shadow-sm">
      <CardHeader className="border-b border-border/70 pb-4">
        <CardTitle className="font-heading text-base font-bold text-foreground">
          Nomination Details
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={onSubmit} className="space-y-6" noValidate>
          {quotaReached && (
            <Alert variant="destructive">
              <AlertDescription>
                You have already submitted nominations in 2 distinct award
                categories (the maximum allowed per registered account).
              </AlertDescription>
            </Alert>
          )}

          {submitMutation.isError && (
            <Alert variant="destructive">
              <AlertDescription>
                {extractApiErrorMessage(submitMutation.error)}
              </AlertDescription>
            </Alert>
          )}

          {/* Nominate Self vs Someone Else */}
          <div className="space-y-2">
            <Label>Who are you nominating?</Label>
            <div className="grid gap-3 sm:grid-cols-2">
              {NOMINATION_TYPES.map((option) => {
                const active = selectedType === option.value
                const Icon = option.value === "self" ? LuUser : LuUsers
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleNominationTypeChange(option.value)}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
                      active
                        ? "border-[#6D28D9] bg-[#F3EEFD]/70 ring-2 ring-[#6D28D9]/20"
                        : "border-border bg-white hover:border-purple-200"
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                        active
                          ? "bg-[#6D28D9] text-white"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div>
                      <p className="font-heading text-xs font-bold text-foreground">
                        {option.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Award Category & Age Group */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Award Category</Label>
              <Controller
                control={form.control}
                name="awardId"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    items={awardItems}
                    onValueChange={(val) => {
                      if (val) handleAwardChange(val)
                    }}
                  >
                    <SelectTrigger className="h-10 w-full bg-white text-xs sm:text-sm">
                      <SelectValue placeholder="Choose an award category" />
                    </SelectTrigger>
                    <SelectContent>
                      {awardItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.awardId && (
                <p className="text-xs text-destructive">
                  {errors.awardId.message}
                </p>
              )}
              {isSelectedAwardAlreadyNominated && (
                <p className="text-xs font-medium text-amber-700">
                  You have already submitted a nomination in this category.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Nominee Age Group</Label>
              <Controller
                control={form.control}
                name="ageGroup"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    items={ageItems}
                    onValueChange={(val) => {
                      if (val) handleAgeGroupChange(val as AgeGroup)
                    }}
                  >
                    <SelectTrigger className="h-10 w-full bg-white text-xs sm:text-sm">
                      <SelectValue placeholder="Select age group" />
                    </SelectTrigger>
                    <SelectContent>
                      {ageItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.ageGroup && (
                <p className="text-xs text-destructive">
                  {errors.ageGroup.message}
                </p>
              )}
            </div>
          </div>

          {selectedAward && (
            <div className="rounded-xl border border-purple-200/80 bg-[#F3EEFD]/50 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#6D28D9]">
                <LuAward className="size-3.5 text-[#F59E0B]" />
                <span>Eligibility Summary — {selectedAward.title}</span>
              </div>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {selectedAward.eligibilityCriteria.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-muted-foreground">
                    <LuCheck className="mt-0.5 size-3.5 shrink-0 text-[#6D28D9]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Nominee Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nominee-name">Nominee Full Name</Label>
              <Input
                id="nominee-name"
                placeholder="Enter full name of the nominee"
                className="h-10 bg-white text-sm"
                {...form.register("nomineeName")}
              />
              {errors.nomineeName && (
                <p className="text-xs text-destructive">
                  {errors.nomineeName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nominee-mobile">Nominee Mobile Number</Label>
              <Input
                id="nominee-mobile"
                type="tel"
                placeholder="+919876543210"
                className="h-10 bg-white text-sm"
                {...form.register("nomineeMobile")}
              />
              {errors.nomineeMobile && (
                <p className="text-xs text-destructive">
                  {errors.nomineeMobile.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nominee-email">Nominee Email Address</Label>
              <Input
                id="nominee-email"
                type="email"
                placeholder="nominee@example.com"
                className="h-10 bg-white text-sm"
                {...form.register("nomineeEmail")}
              />
              {errors.nomineeEmail && (
                <p className="text-xs text-destructive">
                  {errors.nomineeEmail.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nominee-social">Social Media Profile URL</Label>
              <Input
                id="nominee-social"
                type="url"
                placeholder="https://linkedin.com/in/nominee-profile"
                className="h-10 bg-white text-sm"
                {...form.register("socialProfileUrl")}
              />
              {errors.socialProfileUrl && (
                <p className="text-xs text-destructive">
                  {errors.socialProfileUrl.message}
                </p>
              )}
            </div>
          </div>

          {/* Conditional Parent / Legal Guardian Section for Ages 8-17 */}
          {selectedAgeGroup === "8-17" && (
            <div className="animate-subtle-enter">
              <GuardianFieldsSection
                register={form.register}
                control={form.control}
                errors={errors}
              />
            </div>
          )}

          {/* Biography */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="nominee-bio">Introduction / Short Biography</Label>
              <span className="text-[11px] text-muted-foreground">
                {bioValue?.length ?? 0} / 2000 chars (min 30)
              </span>
            </div>
            <Textarea
              id="nominee-bio"
              rows={5}
              placeholder="Share key achievements, community impact, and why this nominee deserves recognition at OCAI Awards 2026..."
              className="bg-white text-sm"
              {...form.register("biography")}
            />
            {errors.biography && (
              <p className="text-xs text-destructive">
                {errors.biography.message}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 w-full sm:w-auto"
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={
                submitMutation.isPending ||
                quotaReached ||
                isSelectedAwardAlreadyNominated
              }
              aria-busy={submitMutation.isPending}
              className="h-10 w-full gap-2 bg-[#6D28D9] px-6 text-sm font-semibold text-white hover:bg-[#5B21B6] sm:w-auto"
            >
              {submitMutation.isPending && (
                <LuLoaderCircle className="size-4 animate-spin" />
              )}
              <span>
                {submitMutation.isPending
                  ? "Submitting..."
                  : "Submit Nomination"}
              </span>
              {!submitMutation.isPending && <LuArrowRight className="size-4" />}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
