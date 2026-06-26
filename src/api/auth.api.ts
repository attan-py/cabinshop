import { http } from './http'
import type { AuthTokens, User } from '@/types'

interface LoginPayload {
  email: string
  password: string
}

interface LoginResponse extends AuthTokens {
  user: User
}

const USE_MOCK_FALLBACK = true

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  try {
    const response = await http.post<LoginResponse>('/auth/login', payload)
    return response.data
  } catch (error) {
    if (USE_MOCK_FALLBACK) {
      // Local mock login: any non-empty credentials succeed.
      if (payload.email && payload.password) {
        return {
          user: { id: 1, name: payload.email.split('@')[0] ?? 'Guest', email: payload.email },
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
        }
      }
    }
    throw error
  }
}

export async function logout(): Promise<void> {
  try {
    await http.post('/auth/logout')
  } catch {
    // Ignore network errors on logout; client state is cleared regardless.
  }
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await http.get<User>('/auth/me')
  return response.data
}
