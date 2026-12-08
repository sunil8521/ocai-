import {
  AGE_GROUPS,
  AWARD_TRACKS,
  GUARDIAN_RELATIONSHIPS,
  MAX_AWARD_CATEGORIES,
  NOMINATION_STATUSES,
  NOMINATION_TYPES,
  USER_ROLES,
} from "../constants/domain.js"

export const openApiSpec: Record<string, unknown> = {
  openapi: "3.0.3",
  info: {
    title: "OCAI Awards 2026 — Nomination & Management System API",
    version: "1.0.0",
    description:
      "REST API for public award discovery, authenticated customer nominations (max 2 categories per user, duplicate nominee protection, mandatory guardian details for ages 8–17), and administrative review workflows.",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
  ],
  tags: [
    { name: "Health", description: "Service and database health probes" },
    { name: "Auth", description: "Authentication and profile endpoints" },
    { name: "Awards", description: "Public award catalog endpoints" },
    {
      name: "Nominations",
      description: "Customer nomination submission and tracking",
    },
    {
      name: "Admin",
      description: "Administrative dashboard, reviews, awards, and users",
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "JWT token returned from /api/auth/login or /api/auth/register. HttpOnly cookies are also supported automatically.",
      },
    },
    schemas: {
      ApiError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
      PaginationMeta: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          total: { type: "integer", example: 25 },
          totalPages: { type: "integer", example: 3 },
        },
      },
      NominationQuota: {
        type: "object",
        properties: {
          usedCategories: { type: "integer", example: 1 },
          maxCategories: { type: "integer", example: MAX_AWARD_CATEGORIES },
          remainingCategories: { type: "integer", example: 1 },
          nominatedAwardIds: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          fullName: { type: "string", example: "Aarav Mehta" },
          email: { type: "string", example: "customer@ocaiawards.example" },
          mobileNumber: { type: "string", example: "+919876543210" },
          role: { type: "string", enum: [...USER_ROLES] },
          isActive: { type: "boolean", example: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Award: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string", example: "Young Innovator Award" },
          slug: { type: "string", example: "young-innovator-award" },
          track: { type: "string", enum: [...AWARD_TRACKS] },
          description: { type: "string" },
          eligibilityCriteria: {
            type: "array",
            items: { type: "string" },
          },
          eligibleAgeGroups: {
            type: "array",
            items: { type: "string", enum: [...AGE_GROUPS] },
          },
          isActive: { type: "boolean", example: true },
          nominationCount: { type: "integer", example: 2 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      GuardianInfo: {
        type: "object",
        required: ["fullName", "relationship", "mobileNumber", "email"],
        properties: {
          fullName: { type: "string", example: "Kavita Mehta" },
          relationship: { type: "string", enum: [...GUARDIAN_RELATIONSHIPS] },
          mobileNumber: { type: "string", example: "+919811112233" },
          email: { type: "string", example: "kavita.mehta@example.org" },
        },
      },
      Nomination: {
        type: "object",
        properties: {
          id: { type: "string" },
          nominationId: { type: "string", example: "OCAI-2026-0001" },
          award: {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              track: { type: "string" },
              slug: { type: "string" },
            },
          },
          nominationType: { type: "string", enum: [...NOMINATION_TYPES] },
          nomineeName: { type: "string" },
          ageGroup: { type: "string", enum: [...AGE_GROUPS] },
          nomineeMobile: { type: "string" },
          nomineeEmail: { type: "string" },
          socialProfileUrl: { type: "string", format: "uri" },
          biography: { type: "string" },
          guardianInfo: {
            allOf: [{ $ref: "#/components/schemas/GuardianInfo" }],
            nullable: true,
          },
          status: { type: "string", enum: [...NOMINATION_STATUSES] },
          adminRemarks: { type: "string" },
          reviewedAt: { type: "string", format: "date-time", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "API & MongoDB health check",
        responses: {
          "200": {
            description: "API health status",
          },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a customer account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["fullName", "email", "mobileNumber", "password"],
                properties: {
                  fullName: { type: "string", example: "Maya Deshmukh" },
                  email: { type: "string", example: "maya@example.org" },
                  mobileNumber: { type: "string", example: "+919822334455" },
                  password: { type: "string", example: "Pass@2026" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Account created with user profile and accessToken" },
          "400": { description: "Validation error" },
          "409": { description: "Duplicate email or mobile number" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login with email and password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: {
                    type: "string",
                    example: "customer@ocaiawards.example",
                  },
                  password: { type: "string", example: "Customer@2026" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Authenticated user and accessToken" },
          "401": { description: "Invalid credentials" },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current authenticated user and nomination quota",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": { description: "User profile and nomination quota" },
          "401": { description: "Authentication required" },
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Clear auth cookie and log out",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": { description: "Logged out" },
        },
      },
    },
    "/api/awards": {
      get: {
        tags: ["Awards"],
        summary: "List active award categories (public)",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          {
            name: "track",
            in: "query",
            schema: { type: "string", enum: [...AWARD_TRACKS] },
          },
          {
            name: "ageGroup",
            in: "query",
            schema: { type: "string", enum: [...AGE_GROUPS] },
          },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 9 },
          },
        ],
        responses: {
          "200": { description: "Paginated list of active award categories" },
        },
      },
    },
    "/api/awards/{id}": {
      get: {
        tags: ["Awards"],
        summary: "Get a single active award category by ID or slug",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Award details" },
          "404": { description: "Award not found" },
        },
      },
    },
    "/api/nominations": {
      post: {
        tags: ["Nominations"],
        summary: "Submit a nomination (customer role required)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "awardId",
                  "nominationType",
                  "nomineeName",
                  "ageGroup",
                  "nomineeMobile",
                  "nomineeEmail",
                  "socialProfileUrl",
                  "biography",
                ],
                properties: {
                  awardId: { type: "string" },
                  nominationType: { type: "string", enum: [...NOMINATION_TYPES] },
                  nomineeName: { type: "string" },
                  ageGroup: { type: "string", enum: [...AGE_GROUPS] },
                  nomineeMobile: { type: "string" },
                  nomineeEmail: { type: "string" },
                  socialProfileUrl: { type: "string", format: "uri" },
                  biography: { type: "string" },
                  guardianInfo: { $ref: "#/components/schemas/GuardianInfo" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Nomination created with tracking ID" },
          "400": {
            description:
              "Validation error, inactive award, ineligible age group, or missing guardian details for ages 8–17",
          },
          "401": { description: "Unauthorized" },
          "403": { description: "Customer role required" },
          "409": {
            description:
              "Max 2 categories exceeded, duplicate award nomination by user, or duplicate nominee in same category",
          },
        },
      },
    },
    "/api/nominations/me": {
      get: {
        tags: ["Nominations"],
        summary: "List authenticated customer nominations and quota",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          {
            name: "status",
            in: "query",
            schema: { type: "string", enum: [...NOMINATION_STATUSES] },
          },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 10 },
          },
        ],
        responses: {
          "200": { description: "Paginated customer nominations with quota" },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/admin/dashboard": {
      get: {
        tags: ["Admin"],
        summary: "Get admin dashboard metrics and 5 most recent nominations",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": { description: "Admin summary metrics and recent submissions" },
          "403": { description: "Admin role required" },
        },
      },
    },
    "/api/admin/nominations": {
      get: {
        tags: ["Admin"],
        summary: "List and filter all nominations (admin)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          {
            name: "status",
            in: "query",
            schema: { type: "string", enum: [...NOMINATION_STATUSES] },
          },
          { name: "awardId", in: "query", schema: { type: "string" } },
          {
            name: "ageGroup",
            in: "query",
            schema: { type: "string", enum: [...AGE_GROUPS] },
          },
          {
            name: "nominationType",
            in: "query",
            schema: { type: "string", enum: [...NOMINATION_TYPES] },
          },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 10 },
          },
        ],
        responses: {
          "200": { description: "Paginated nominations list" },
        },
      },
    },
    "/api/admin/nominations/{id}/status": {
      patch: {
        tags: ["Admin"],
        summary: "Accept or reject a nomination with committee remarks",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["Accepted", "Rejected"] },
                  adminRemarks: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Updated nomination" },
          "400": { description: "Missing remarks for rejection or invalid status" },
          "404": { description: "Nomination not found" },
        },
      },
    },
    "/api/admin/awards": {
      get: {
        tags: ["Admin"],
        summary: "List all award categories including inactive ones",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          {
            name: "track",
            in: "query",
            schema: { type: "string", enum: [...AWARD_TRACKS] },
          },
          {
            name: "isActive",
            in: "query",
            schema: { type: "string", enum: ["true", "false"] },
          },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 10 },
          },
        ],
        responses: {
          "200": { description: "Paginated award categories" },
        },
      },
      post: {
        tags: ["Admin"],
        summary: "Create a new award category",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "title",
                  "track",
                  "description",
                  "eligibilityCriteria",
                ],
                properties: {
                  title: { type: "string" },
                  track: { type: "string", enum: [...AWARD_TRACKS] },
                  description: { type: "string" },
                  eligibilityCriteria: {
                    type: "array",
                    items: { type: "string" },
                  },
                  eligibleAgeGroups: {
                    type: "array",
                    items: { type: "string", enum: [...AGE_GROUPS] },
                  },
                  isActive: { type: "boolean", default: true },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Award created" },
          "409": { description: "Duplicate award title" },
        },
      },
    },
    "/api/admin/awards/{id}": {
      patch: {
        tags: ["Admin"],
        summary: "Update an award category or toggle active status",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  track: { type: "string", enum: [...AWARD_TRACKS] },
                  description: { type: "string" },
                  eligibilityCriteria: {
                    type: "array",
                    items: { type: "string" },
                  },
                  eligibleAgeGroups: {
                    type: "array",
                    items: { type: "string", enum: [...AGE_GROUPS] },
                  },
                  isActive: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Award updated" },
          "404": { description: "Award not found" },
        },
      },
    },
    "/api/admin/users": {
      get: {
        tags: ["Admin"],
        summary: "List registered users with nomination counts",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          {
            name: "role",
            in: "query",
            schema: { type: "string", enum: [...USER_ROLES] },
          },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 10 },
          },
        ],
        responses: {
          "200": { description: "Paginated users list" },
        },
      },
    },
    "/api/admin/users/{id}": {
      get: {
        tags: ["Admin"],
        summary: "Get registered user profile and submitted nominations",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "User profile and nominations" },
          "404": { description: "User not found" },
        },
      },
    },
  },
}
