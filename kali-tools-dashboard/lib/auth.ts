// Simple client-side authentication utility
export const AUTH_KEY = "kali_admin_auth"

export interface AuthState {
  isAuthenticated: boolean
  username: string | null
}

export const authService = {
  login: (username: string, password: string): boolean => {
    // Simple demo authentication - in production, this should call an API
    if (username === "admin" && password === "admin123") {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ username, timestamp: Date.now() }))
      return true
    }
    return false
  },

  logout: (): void => {
    localStorage.removeItem(AUTH_KEY)
  },

  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false
    const auth = localStorage.getItem(AUTH_KEY)
    return !!auth
  },

  getUser: (): string | null => {
    if (typeof window === "undefined") return null
    const auth = localStorage.getItem(AUTH_KEY)
    if (!auth) return null
    try {
      const { username } = JSON.parse(auth)
      return username
    } catch {
      return null
    }
  },
}
