import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types'

// Detect a browser environment so the client stays SSR-safe (no window on server).
const isBrowser = typeof window !== 'undefined'

const ACCESS_TOKEN_KEY = 'cabin.accessToken'
const REFRESH_TOKEN_KEY = 'cabin.refreshToken'

export function getAccessToken(): string | null {
  if (!isBrowser) return null
  return window.localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (!isBrowser) return null
  return window.localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (!isBrowser) return
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens(): void {
  if (!isBrowser) return
  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: attach JWT (client-only).
http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

// A single in-flight refresh promise to avoid stampedes on parallel 401s.
let refreshPromise: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('No refresh token available')
  }

  const response = await axios.post<{ accessToken: string; refreshToken: string }>(
    `${import.meta.env.VITE_API_URL ?? '/api'}/auth/refresh`,
    { refreshToken },
  )

  setTokens(response.data.accessToken, response.data.refreshToken)
  return response.data.accessToken
}

// Response interceptor: normalize errors + auto-refresh on 401.
http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined

    if (error.response?.status === 401 && original && !original._retry && isBrowser) {
      original._retry = true
      try {
        refreshPromise = refreshPromise ?? refreshAccessToken()
        const newToken = await refreshPromise
        refreshPromise = null
        original.headers.set('Authorization', `Bearer ${newToken}`)
        return http(original)
      } catch (refreshError) {
        refreshPromise = null
        clearTokens()
        return Promise.reject(normalizeError(error))
      }
    }

    return Promise.reject(normalizeError(error))
  },
)

export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined
    return {
      status: error.response?.status ?? 0,
      message: data?.message ?? error.message ?? 'Request failed',
      details: error.response?.data,
    }
  }
  return { status: 0, message: 'Unexpected error', details: error }
}
