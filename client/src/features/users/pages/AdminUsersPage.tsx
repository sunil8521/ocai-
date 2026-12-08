import { useState } from "react"
import { LuEye, LuMail, LuPhone, LuRotateCcw, LuUsers } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DebouncedSearchInput } from "@/components/common/DebouncedSearchInput"
import { PageHeader } from "@/components/common/PageHeader"
import { PaginationControls } from "@/components/common/PaginationControls"
import { RoleBadge, StatusBadge } from "@/components/common/StatusBadge"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/common/StateFeedback"
import { useUrlListParams } from "@/hooks/useUrlListParams"
import {
  extractApiErrorMessage,
  formatDate,
  getInitials,
} from "@/lib/formatters"
import {
  useAdminUserDetailQuery,
  useAdminUsersQuery,
} from "../hooks/useAdminUsersQuery"
import type { UserRole } from "@/types/auth"

const roleItems = [
  { value: "all", label: "All Roles" },
  { value: "customer", label: "Customers" },
  { value: "admin", label: "Admins" },
]

const VALID_ROLES = ["all", "customer", "admin"] as const
const ADMIN_USERS_LIMITS = [10, 20, 50] as const
const ADMIN_USERS_DEFAULT_FILTERS = {
  role: "all" as UserRole | "all",
}
const ADMIN_USERS_VALIDATORS = {
  role: VALID_ROLES,
}

export function AdminUsersPage() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  const {
    search,
    filters,
    page,
    limit,
    hasActiveFilters,
    setSearch,
    setFilter,
    setPage,
    setLimit,
    resetAll,
  } = useUrlListParams({
    defaultLimit: 10,
    allowedLimits: ADMIN_USERS_LIMITS,
    defaultFilters: ADMIN_USERS_DEFAULT_FILTERS,
    validators: ADMIN_USERS_VALIDATORS,
  })

  const usersQuery = useAdminUsersQuery({
    search,
    role: filters.role,
    page,
    limit,
  })

  const userDetailQuery = useAdminUserDetailQuery(selectedUserId)

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="View registered participants, inspect contact details, and review all associated nominations."
      />

      {/* Search & Role Filter (URL-synced) */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-3.5 shadow-xs sm:flex-row sm:items-center">
        <DebouncedSearchInput
          value={search}
          onDebouncedChange={setSearch}
          isLoading={usersQuery.isFetching && !usersQuery.isPending}
          ariaLabel="Search registered users"
          placeholder="Search registered users by name, email, or mobile..."
        />

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.role}
            items={roleItems}
            onValueChange={(val) =>
              setFilter("role", (val as UserRole | "all") ?? "all")
            }
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-40">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              {roleItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={resetAll}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LuRotateCcw className="size-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Users Table */}
      {usersQuery.isPending ? (
        <TableSkeleton rows={6} />
      ) : usersQuery.isError ? (
        <ErrorState
          title="Unable to load users"
          message={extractApiErrorMessage(usersQuery.error)}
          onRetry={() => usersQuery.refetch()}
        />
      ) : usersQuery.data && usersQuery.data.users.length > 0 ? (
        <Card
          className={`border border-border bg-white p-3 shadow-xs transition-opacity duration-200 sm:p-4 ${
            usersQuery.isFetching ? "opacity-65" : "opacity-100"
          }`}
        >
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {usersQuery.data.users.map((user) => (
              <div
                key={user.id}
                className="space-y-3 rounded-xl border border-border bg-[#F9FAFB]/60 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F3EEFD] text-xs font-bold text-[#6D28D9]">
                      {getInitials(user.fullName)}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-semibold text-foreground">
                        {user.fullName}
                      </p>
                      <p className="break-all text-[11px] text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <RoleBadge role={user.role} />
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>{user.mobileNumber || "—"}</span>
                  <span>
                    <strong className="font-semibold text-[#6D28D9]">
                      {user.nominationCount}
                    </strong>{" "}
                    nominations
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                  <span>Joined {formatDate(user.createdAt)}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-3 text-xs font-semibold text-foreground"
                    onClick={() => setSelectedUserId(user.id)}
                  >
                    <LuEye className="size-3.5" />
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Nominations</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersQuery.data.users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F3EEFD] text-[11px] font-bold text-[#6D28D9]">
                          {getInitials(user.fullName)}
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-semibold text-foreground">
                            {user.fullName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.mobileNumber || "—"}</TableCell>
                    <TableCell>
                      <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {user.nominationCount}
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 px-2.5 text-xs font-semibold"
                        onClick={() => setSelectedUserId(user.id)}
                      >
                        <LuEye className="size-3.5" />
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4">
            <PaginationControls
              meta={usersQuery.data.meta}
              onPageChange={setPage}
              onLimitChange={setLimit}
              pageSizeOptions={ADMIN_USERS_LIMITS}
              isLoading={usersQuery.isFetching && !usersQuery.isPending}
            />
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={<LuUsers className="size-5" />}
          title="No registered users found"
          description="Registered customers and administrators will appear here."
        />
      )}

      {/* User Details & Associated Nominations Drawer */}
      <Sheet
        open={Boolean(selectedUserId)}
        onOpenChange={(open) => {
          if (!open) setSelectedUserId(null)
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-x-hidden overflow-y-auto sm:max-w-lg"
        >
          <SheetHeader className="border-b border-border p-4 pb-4 sm:p-6 sm:pb-4">
            <SheetTitle className="font-heading text-lg font-bold">
              User Profile &amp; Nominations
            </SheetTitle>
            <SheetDescription className="text-xs">
              Registered account details and associated nomination submissions.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-5 p-4 text-xs sm:p-6">
            {userDetailQuery.isPending ? (
              <TableSkeleton rows={3} />
            ) : userDetailQuery.isError ? (
              <ErrorState
                title="Could not load user details"
                message={extractApiErrorMessage(userDetailQuery.error)}
                onRetry={() => userDetailQuery.refetch()}
              />
            ) : userDetailQuery.data ? (
              <>
                <div className="space-y-3 rounded-xl border border-border bg-[#F9FAFB] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-[#6D28D9] text-xs font-bold text-white">
                        {getInitials(userDetailQuery.data.user.fullName)}
                      </div>
                      <div>
                        <p className="font-heading text-sm font-bold text-foreground">
                          {userDetailQuery.data.user.fullName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Joined {formatDate(userDetailQuery.data.user.createdAt)}
                        </p>
                      </div>
                    </div>
                    <RoleBadge role={userDetailQuery.data.user.role} />
                  </div>

                  <div className="space-y-1.5 pt-1 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <LuMail className="size-3.5 shrink-0" />
                      <span className="min-w-0 break-all">
                        {userDetailQuery.data.user.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <LuPhone className="size-3.5 shrink-0" />
                      <span>
                        {userDetailQuery.data.user.mobileNumber || "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-heading text-sm font-bold text-foreground">
                    Associated Nominations (
                    {userDetailQuery.data.nominations.length})
                  </h3>

                  {userDetailQuery.data.nominations.length > 0 ? (
                    <div className="space-y-2.5">
                      {userDetailQuery.data.nominations.map((nomination) => (
                        <div
                          key={nomination.id}
                          className="rounded-xl border border-border bg-white p-3.5 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#6D28D9]">
                              {nomination.nominationId}
                            </span>
                            <StatusBadge status={nomination.status} />
                          </div>
                          <p className="mt-1.5 font-heading text-sm font-bold text-foreground">
                            {nomination.award?.title}
                          </p>
                          <p className="mt-0.5 text-muted-foreground">
                            Nominee: <strong>{nomination.nomineeName}</strong> (
                            {nomination.ageGroup} yrs)
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            Submitted on {formatDate(nomination.createdAt)}
                          </p>
                          {nomination.adminRemarks && (
                            <p className="mt-2 rounded-md bg-[#F9FAFB] p-2 text-[11px] text-foreground">
                              Remarks: {nomination.adminRemarks}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No nominations submitted"
                      description="This user has not submitted any award nominations yet."
                    />
                  )}
                </div>
              </>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
