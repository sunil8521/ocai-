declare namespace Express {
  interface Request {
    user?: {
      id: string
      role: import("../constants/domain.js").UserRole
      email: string
      fullName: string
    }
  }
}
