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

export function RegisterForm() {
  const [fullName, setFullName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    // Check if this device has already registered
    const hasRegistered = localStorage.getItem('device_registered')
    if (hasRegistered) {
      setError('This device has already been used for registration. Please log in instead.')
      return
    }
    
    if (fullName && username && email && password) {
      setIsLoading(true)
      try {
        await authApi.register({
          full_name: fullName,
          username,
          email,
          password
        })
        localStorage.setItem('device_registered', 'true')
        router.push('/dashboard')
      } catch (error: unknown) {
        const apiError = error as {response?: {data?: {detail?: string | {msg: string}[], message?: string}}, message?: string}
        let errorMessage = 'Registration failed. Please try again.'
        
        if (apiError.response?.data?.detail) {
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
        }
        
        // Check for specific error types
        if (errorMessage.toLowerCase().includes('already exist') || 
            errorMessage.toLowerCase().includes('already registered') ||
            errorMessage.toLowerCase().includes('duplicate')) {
          setError('An account with this username or email already exists')
        } else {
          setError(errorMessage)
        }
      } finally {
        setIsLoading(false)
      }
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
        <CardDescription>Join ResumeAI to get started</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading}>
            {isLoading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="text-green-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
