import { apiClient } from "@/lib/apiClient"
import type { ApiResponse } from "@/types/api"
import type { AuthMePayload, AuthSessionPayload } from "@/types/auth"

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  fullName: string
  email: string
  mobileNumber: string
  password: string
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthSessionPayload> {
    const res = await apiClient.post<ApiResponse<AuthSessionPayload>>(
      "/auth/login",
      payload
    )
    return res.data.data
  },

  async register(payload: RegisterPayload): Promise<AuthSessionPayload> {
    const res = await apiClient.post<ApiResponse<AuthSessionPayload>>(
      "/auth/register",
      payload
    )
    return res.data.data
  },

  async fetchMe(): Promise<AuthMePayload> {
    const res = await apiClient.get<ApiResponse<AuthMePayload>>("/auth/me")
    return res.data.data
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout")
  },
}
