import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form"
import { LuShieldAlert } from "react-icons/lu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GUARDIAN_RELATIONSHIPS } from "@/lib/constants"
import type { NominationFormValues } from "../schemas/nominationSchemas"

interface GuardianFieldsSectionProps {
  register: UseFormRegister<NominationFormValues>
  control: Control<NominationFormValues>
  errors: FieldErrors<NominationFormValues>
}

const relationshipItems = GUARDIAN_RELATIONSHIPS.map((rel) => ({
  value: rel,
  label: rel,
}))

export function GuardianFieldsSection({
  register,
  control,
  errors,
}: GuardianFieldsSectionProps) {
  const guardianErrors = errors.guardianInfo

  return (
    <div className="space-y-4 rounded-xl border border-amber-300 bg-amber-50/60 p-4">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
          <LuShieldAlert className="size-4" />
        </div>
        <div>
          <h3 className="font-heading text-sm font-bold text-foreground">
            Parent / Legal Guardian Information (Required for Ages 8–17)
          </h3>
          <p className="text-xs text-muted-foreground">
            Because the nominee is under 18 years of age, parent or legal
            guardian contact details are mandatory.
          </p>
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="guardian-full-name">Guardian Full Name</Label>
          <Input
            id="guardian-full-name"
            placeholder="Parent or legal guardian name"
            className="h-9 bg-white text-sm"
            {...register("guardianInfo.fullName")}
          />
          {guardianErrors?.fullName && (
            <p className="text-xs text-destructive">
              {guardianErrors.fullName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Relationship to Nominee</Label>
          <Controller
            control={control}
            name="guardianInfo.relationship"
            render={({ field }) => (
              <Select
                value={field.value ?? "Parent"}
                items={relationshipItems}
                onValueChange={(val) => {
                  if (val) field.onChange(val)
                }}
              >
                <SelectTrigger className="h-9 w-full bg-white text-xs sm:text-sm">
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  {relationshipItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {guardianErrors?.relationship && (
            <p className="text-xs text-destructive">
              {guardianErrors.relationship.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="guardian-mobile">Guardian Mobile Number</Label>
          <Input
            id="guardian-mobile"
            type="tel"
            placeholder="+919876543210"
            className="h-9 bg-white text-sm"
            {...register("guardianInfo.mobileNumber")}
          />
          {guardianErrors?.mobileNumber && (
            <p className="text-xs text-destructive">
              {guardianErrors.mobileNumber.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="guardian-email">Guardian Email Address</Label>
          <Input
            id="guardian-email"
            type="email"
            placeholder="guardian@example.com"
            className="h-9 bg-white text-sm"
            {...register("guardianInfo.email")}
          />
          {guardianErrors?.email && (
            <p className="text-xs text-destructive">
              {guardianErrors.email.message}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
