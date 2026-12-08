import type {
  AgeGroup,
  AwardTrack,
  GuardianRelationship,
  NominationStatus,
  NominationType,
  UserRole,
} from "../constants/domain.js"

export interface SeedUserSpec {
  fullName: string
  email: string
  mobileNumber: string
  password: string
  role: UserRole
}

export interface SeedAwardSpec {
  title: string
  slug: string
  track: AwardTrack
  description: string
  eligibilityCriteria: string[]
  eligibleAgeGroups: AgeGroup[]
  isActive: boolean
}

export interface SeedNominationSpec {
  nominationId: string
  submittedByEmail: string
  awardSlug: string
  nominationType: NominationType
  nomineeName: string
  ageGroup: AgeGroup
  nomineeMobile: string
  nomineeEmail: string
  socialProfileUrl: string
  biography: string
  guardianInfo?: {
    fullName: string
    relationship: GuardianRelationship
    mobileNumber: string
    email: string
  }
  status: NominationStatus
  adminRemarks: string
  daysAgoCreated: number
}

export const SEED_USERS: SeedUserSpec[] = [
  {
    fullName: "Ananya Rao",
    email: "admin@ocaiawards.example",
    mobileNumber: "+919000000001",
    password: "Admin@2026",
    role: "admin",
  },
  {
    fullName: "Aarav Mehta",
    email: "customer@ocaiawards.example",
    mobileNumber: "+919000000011",
    password: "Customer@2026",
    role: "customer",
  },
  {
    fullName: "Priya Nair",
    email: "priya.nair@ocaiawards.example",
    mobileNumber: "+919000000012",
    password: "Customer@2026",
    role: "customer",
  },
  {
    fullName: "Rohan Kulkarni",
    email: "rohan.kulkarni@ocaiawards.example",
    mobileNumber: "+919000000013",
    password: "Customer@2026",
    role: "customer",
  },
  {
    fullName: "Meera Krishnan",
    email: "meera.krishnan@ocaiawards.example",
    mobileNumber: "+919000000014",
    password: "Customer@2026",
    role: "customer",
  },
  {
    fullName: "Kabir Sharma",
    email: "kabir.sharma@ocaiawards.example",
    mobileNumber: "+919000000015",
    password: "Customer@2026",
    role: "customer",
  },
  {
    fullName: "Zoya Siddiqui",
    email: "zoya.siddiqui@ocaiawards.example",
    mobileNumber: "+919000000016",
    password: "Customer@2026",
    role: "customer",
  },
]

export const SEED_AWARDS: SeedAwardSpec[] = [
  {
    title: "Young Innovator Award",
    slug: "young-innovator-award",
    track: "Youth & Emerging",
    description:
      "Honors students and early-stage builders who have designed original scientific, civic, or digital solutions addressing everyday community challenges.",
    eligibilityCriteria: [
      "Nominee must belong to age group 8-17 or 18-25 at submission time",
      "Submitted project or initiative must show original prototype or pilot impact",
      "Mandatory guardian verification applies for all nominees aged 8-17",
    ],
    eligibleAgeGroups: ["8-17", "18-25"],
    isActive: true,
  },
  {
    title: "Community Leader Award",
    slug: "community-leader-award",
    track: "Social Impact",
    description:
      "Recognizes grassroots organizers, educators, and volunteers whose sustained local initiatives have strengthened neighborhood resilience and opportunity.",
    eligibilityCriteria: [
      "Demonstrated minimum of 12 months active community leadership",
      "Verifiable outcomes across education, health, or civic participation",
      "Public profile or community reference link available for review",
    ],
    eligibleAgeGroups: ["18-25", "26-35", "36-50", "51+"],
    isActive: true,
  },
  {
    title: "Arts & Culture Excellence Award",
    slug: "arts-culture-excellence-award",
    track: "Arts & Culture",
    description:
      "Celebrates creators, performers, and cultural preservationists advancing visual arts, literature, music, design, and inclusive storytelling.",
    eligibilityCriteria: [
      "Original body of creative work showcased within the past 24 months",
      "Measurable contribution to public cultural engagement or craft heritage",
      "Mandatory guardian verification applies for all nominees aged 8-17",
    ],
    eligibleAgeGroups: ["8-17", "18-25", "26-35", "36-50", "51+"],
    isActive: true,
  },
  {
    title: "Technology Breakthrough Award",
    slug: "technology-breakthrough-award",
    track: "Technology & Innovation",
    description:
      "Spotlights engineers, researchers, and product architects delivering practical advances in software reliability, accessibility, AI safety, or open tools.",
    eligibilityCriteria: [
      "Deployed system, open-source library, or peer-reviewed technical milestone",
      "Clear evidence of reliability, user adoption, or social benefit",
      "Public repository, documentation, or professional profile URL required",
    ],
    eligibleAgeGroups: ["18-25", "26-35", "36-50", "51+"],
    isActive: true,
  },
  {
    title: "Emerging Entrepreneur Award",
    slug: "emerging-entrepreneur-award",
    track: "Leadership & Business",
    description:
      "Awards ethical founders and small-business builders who combine sustainable unit economics with fair employment and customer trust.",
    eligibilityCriteria: [
      "Venture operational for at least 12 months with active customer traction",
      "Evidence of transparent governance and workplace fairness practices",
      "Open to self-nominations and peer endorsements",
    ],
    eligibleAgeGroups: ["18-25", "26-35", "36-50"],
    isActive: true,
  },
  {
    title: "Sustainability Pioneer Award",
    slug: "sustainability-pioneer-award",
    track: "Social Impact",
    description:
      "Highlights champions of clean energy, water conservation, circular manufacturing, and urban biodiversity projects with measurable ecological gains.",
    eligibilityCriteria: [
      "Documented environmental conservation or waste-reduction metrics",
      "Replicable model suitable for schools, municipalities, or enterprises",
      "Mandatory guardian verification applies for all nominees aged 8-17",
    ],
    eligibleAgeGroups: ["8-17", "18-25", "26-35", "36-50", "51+"],
    isActive: true,
  },
  {
    title: "Civic & Digital Inclusion Award",
    slug: "civic-digital-inclusion-award",
    track: "Technology & Innovation",
    description:
      "Honors teams and individuals expanding multilingual digital literacy, accessible public interfaces, and assistive technology for underserved residents.",
    eligibilityCriteria: [
      "Initiative directly serves rural, senior, or accessibility-focused communities",
      "Observable improvement in digital access or public service usability",
      "Supporting portfolio or initiative profile URL provided",
    ],
    eligibleAgeGroups: ["18-25", "26-35", "36-50", "51+"],
    isActive: true,
  },
  {
    title: "Heritage & Performing Arts Fellowship",
    slug: "heritage-performing-arts-fellowship",
    track: "Arts & Culture",
    description:
      "Seasonal fellowship archive category recognizing senior practitioners mentoring apprentices in classical and folk performance traditions.",
    eligibilityCriteria: [
      "Minimum five years of documented instruction or archival stewardship",
      "Structured mentorship outcomes with emerging regional artists",
    ],
    eligibleAgeGroups: ["26-35", "36-50", "51+"],
    isActive: false,
  },
]

export const SEED_NOMINATIONS: SeedNominationSpec[] = [
  {
    nominationId: "OCAI-2026-0001",
    submittedByEmail: "customer@ocaiawards.example",
    awardSlug: "technology-breakthrough-award",
    nominationType: "self",
    nomineeName: "Aarav Mehta",
    ageGroup: "26-35",
    nomineeMobile: "+919000000011",
    nomineeEmail: "customer@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/aarav-mehta",
    biography:
      "Designed an offline-first screen-reader toolkit for regional primary health clinics, helping community nurses transcribe multilingual immunization records accurately without reliable broadband.",
    status: "Pending",
    adminRemarks: "",
    daysAgoCreated: 2,
  },
  {
    nominationId: "OCAI-2026-0002",
    submittedByEmail: "priya.nair@ocaiawards.example",
    awardSlug: "young-innovator-award",
    nominationType: "someone_else",
    nomineeName: "Diya Nair",
    ageGroup: "8-17",
    nomineeMobile: "+919000000102",
    nomineeEmail: "diya.nair.youth@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/diya-nair-robotics",
    biography:
      "Built a low-cost soil moisture alert sensor kit using recycled enclosures, enabling twenty neighborhood terrace gardens to cut freshwater irrigation usage by thirty percent.",
    guardianInfo: {
      fullName: "Priya Nair",
      relationship: "Parent",
      mobileNumber: "+919000000012",
      email: "priya.nair@ocaiawards.example",
    },
    status: "Accepted",
    adminRemarks:
      "Strong student prototype with clear water-savings documentation and verified parent consent.",
    daysAgoCreated: 8,
  },
  {
    nominationId: "OCAI-2026-0003",
    submittedByEmail: "priya.nair@ocaiawards.example",
    awardSlug: "sustainability-pioneer-award",
    nominationType: "self",
    nomineeName: "Priya Nair",
    ageGroup: "26-35",
    nomineeMobile: "+919000000012",
    nomineeEmail: "priya.nair@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/priya-nair-compost",
    biography:
      "Founded a cooperative residential composting network across fourteen apartment blocks, diverting over twelve tonnes of kitchen organics from landfill into public park soil restoration.",
    status: "Pending",
    adminRemarks: "",
    daysAgoCreated: 1,
  },
  {
    nominationId: "OCAI-2026-0004",
    submittedByEmail: "rohan.kulkarni@ocaiawards.example",
    awardSlug: "community-leader-award",
    nominationType: "self",
    nomineeName: "Rohan Kulkarni",
    ageGroup: "36-50",
    nomineeMobile: "+919000000013",
    nomineeEmail: "rohan.kulkarni@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/rohan-kulkarni",
    biography:
      "Organized weekend reading circles and volunteer homework clinics across three municipal libraries, expanding regular bilingual literacy access for more than four hundred neighborhood students.",
    status: "Accepted",
    adminRemarks:
      "Verified three-year community library record with measurable student attendance gains.",
    daysAgoCreated: 10,
  },
  {
    nominationId: "OCAI-2026-0005",
    submittedByEmail: "meera.krishnan@ocaiawards.example",
    awardSlug: "arts-culture-excellence-award",
    nominationType: "someone_else",
    nomineeName: "Ishaan Varma",
    ageGroup: "8-17",
    nomineeMobile: "+919000000105",
    nomineeEmail: "ishaan.varma.youth@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/ishaan-varma-prints",
    biography:
      "Illustrated a bilingual folk-tale linocut series showcasing vanishing coastal boatbuilding crafts, exhibited at four public school galleries and donated to local reading rooms.",
    guardianInfo: {
      fullName: "Meera Krishnan",
      relationship: "Legal Guardian",
      mobileNumber: "+919000000014",
      email: "meera.krishnan@ocaiawards.example",
    },
    status: "Pending",
    adminRemarks: "",
    daysAgoCreated: 3,
  },
  {
    nominationId: "OCAI-2026-0006",
    submittedByEmail: "kabir.sharma@ocaiawards.example",
    awardSlug: "emerging-entrepreneur-award",
    nominationType: "self",
    nomineeName: "Kabir Sharma",
    ageGroup: "18-25",
    nomineeMobile: "+919000000015",
    nomineeEmail: "kabir.sharma@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/kabir-sharma-packaging",
    biography:
      "Started a student-led reusable tiffin logistics service partnering with local campus cafeterias to replace single-use food containers with sanitized stainless-steel carriers.",
    status: "Rejected",
    adminRemarks:
      "Supporting showcase link returned a private access gate during verification; please resubmit with public impact metrics.",
    daysAgoCreated: 6,
  },
  {
    nominationId: "OCAI-2026-0007",
    submittedByEmail: "zoya.siddiqui@ocaiawards.example",
    awardSlug: "civic-digital-inclusion-award",
    nominationType: "someone_else",
    nomineeName: "Prof. Raghu Menon",
    ageGroup: "51+",
    nomineeMobile: "+919000000107",
    nomineeEmail: "raghu.menon@ocaiawards.example",
    socialProfileUrl: "https://example.org/profiles/raghu-menon-civic",
    biography:
      "Developed plain-language audio primers helping senior cooperative members navigate online municipal pension renewals and public transit concession cards safely.",
    status: "Rejected",
    adminRemarks:
      "Nomination did not attach verifiable participant outcomes for the 2025-2026 evaluation cycle.",
    daysAgoCreated: 5,
  },
]
