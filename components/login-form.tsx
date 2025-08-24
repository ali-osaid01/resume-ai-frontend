"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { authApi } from "@/lib/api"
import { useAuth } from "@/components/auth-provider"

export function LoginForm() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>("")
  const router = useRouter()
  const { checkAuth } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    if (username && password) {
      setIsLoading(true)
      try {
        const response = await authApi.login({ username, password })
        console.log('Login response:', response) // Debug log to see what we get
        checkAuth() // Update auth context with new login
        router.push('/dashboard')
      } catch (error: unknown) {
        const apiError = error as {response?: {data?: {detail?: string | {msg: string}[], message?: string}}, message?: string}
        console.error('Login error:', apiError); // Debug log
        console.error('Error response:', apiError.response); // Debug log
        
        let errorMessage = 'Invalid username or password'
        
        if (apiError.message?.includes('No authentication token received')) {
          errorMessage = 'Login failed: Server did not return authentication token'
        } else if (apiError.response?.data?.detail) {
          if (typeof apiError.response.data.detail === 'string') {
            errorMessage = apiError.response.data.detail
          } else if (Array.isArray(apiError.response.data.detail)) {
            // Handle validation errors
            const validationErrors = apiError.response.data.detail
              .map((err) => (err as {msg: string}).msg)
              .join(', ')
            errorMessage = validationErrors || errorMessage
          }
        } else if (apiError.response?.data?.message) {
          errorMessage = apiError.response.data.message
        } else if (apiError.message) {
          errorMessage = apiError.message
        }
        
        setError(errorMessage)
      } finally {
        setIsLoading(false)
      }
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Welcome Back</CardTitle>
        <CardDescription>Sign in to your ResumeAI account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading}>
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>
        </form>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-green-600 hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
