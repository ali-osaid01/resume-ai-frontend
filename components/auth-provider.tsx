"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { authApi } from "@/lib/api"

interface User {
  email: string
  name: string
  username?: string
}

interface AuthContextType {
  user: User | null
  isLoggedIn: boolean
  loading: boolean
  logout: () => void
  checkAuth: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)

  const checkAuth = () => {
    // Check if token exists in localStorage
    const token = localStorage.getItem("access_token")
    const savedUser = localStorage.getItem("user")
    
    if (token) {
      if (savedUser) {
        try {
          const userData = JSON.parse(savedUser)
          setUser(userData)
        } catch {
          // If user data is invalid, create a default user
          setUser({ email: "user@example.com", name: "User" })
        }
      } else {
        // If no user data but token exists, create a default user
        setUser({ email: "user@example.com", name: "User" })
      }
      setIsLoggedIn(true)
    } else {
      setUser(null)
      setIsLoggedIn(false)
    }
    setLoading(false)
  }

  useEffect(() => {
    checkAuth()
  }, [])

  const logout = () => {
    authApi.logout()
    setUser(null)
    setIsLoggedIn(false)
  }

  return <AuthContext.Provider value={{ user, isLoggedIn, loading, logout, checkAuth }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
