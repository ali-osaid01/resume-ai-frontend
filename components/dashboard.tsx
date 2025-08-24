"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Brain,
  Upload,
  CheckCircle,
  AlertCircle,
  X,
  TrendingUp,
  Award,
  Target,
  Lightbulb,
  Send,
  MessageCircle,
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useAuth } from "./auth-provider"
import { useRouter } from "next/navigation"
import { resumeApi } from "@/lib/api"
import { toast } from "sonner"

interface ResumeAnalysis {
  overallScore?: number
  strengths: string[]
  improvements: string[]
  skills: { name: string; level: number }[]
  suggestions: string[]
  keyInsights: {
    experience: string
    education: string
    skills: string
    formatting: string
  }
}

interface BackendAnalysisResponse {
  success: boolean
  message: string
  data: {
    analysis: {
      strengths: string[]
      areas_for_improvement: string[]
      skills_analysis: { [skillName: string]: number }
      ai_suggestions: string[]
      key_insights: {
        experience: string
        education: string
        skills: string
        formatting: string
      }
    }
    user_id: string
    analysis_type: string
  }
}

interface ChatMessage {
  id: string
  type: "user" | "ai"
  content: string
  timestamp: Date
}

interface User {
  email: string
  name: string
}

export function Dashboard({ user }: { user: User }) {
  const { logout } = useAuth()
  const router = useRouter()
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle")
  const [uploadError, setUploadError] = useState<string>("")
  const [isDragOver, setIsDragOver] = useState(false)
  const [analysisStatus, setAnalysisStatus] = useState<"idle" | "analyzing" | "complete">("idle")
  const [analysisResults, setAnalysisResults] = useState<ResumeAnalysis | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [currentQuestion, setCurrentQuestion] = useState("")
  const [isAiTyping, setIsAiTyping] = useState(false)
  const [existingResume, setExistingResume] = useState<{id: string, filename: string, created_at?: string} | null>(null)
  const chatScrollRef = useRef<HTMLDivElement>(null)

  // Format AI response text with newlines and basic markdown
  const formatAIResponse = (text: string) => {
    const lines = text.split('\n')
    const elements: React.ReactElement[] = []
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      
      if (line === '') {
        // Add spacing for empty lines
        elements.push(<div key={i} className="h-2"></div>)
      } else if (line.startsWith('## ')) {
        // Header level 2
        elements.push(
          <h3 key={i} className="font-semibold text-base mb-2 mt-4 text-gray-800">
            {line.substring(3)}
          </h3>
        )
      } else if (line.startsWith('### ')) {
        // Header level 3
        elements.push(
          <h4 key={i} className="font-medium text-sm mb-1 mt-2 text-gray-700">
            {line.substring(4)}
          </h4>
        )
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        // Bullet points
        elements.push(
          <div key={i} className="flex items-start gap-2 mb-1">
            <span className="text-gray-600 mt-1">•</span>
            <span>{line.substring(2)}</span>
          </div>
        )
      } else {
        // Regular text with bold and italic formatting
        const formattedLine = line
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.+?)\*/g, '<em>$1</em>')
        
        elements.push(
          <p key={i} className="mb-2" dangerouslySetInnerHTML={{ __html: formattedLine }}></p>
        )
      }
    }
    
    return <div className="space-y-1">{elements}</div>
  }

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom()
  }, [chatMessages, isAiTyping])

  // Check for existing resume
  const checkExistingResume = async () => {
    try {
      const existingResumeData = await resumeApi.getExistingResume()
      setExistingResume(existingResumeData)
      
      if (existingResumeData) {
        console.log('Found existing resume:', existingResumeData)
        // If user has an existing resume, set it as uploaded
        if (existingResumeData.filename) {
          const mockFile = new File([""], existingResumeData.filename, { type: "application/pdf" })
          setUploadedFile(mockFile)
          setUploadStatus("success")
          
        }
      }
    } catch (error) {
      console.error('Error checking existing resume:', error)
      // Don't show error to user, just continue normally
    }
  }

  // Transform backend response to frontend format
  const transformBackendResponse = (backendResponse: BackendAnalysisResponse): ResumeAnalysis => {
    const analysis = backendResponse.data.analysis
    
    // Convert skills_analysis object to array format
    const skills = Object.entries(analysis.skills_analysis).map(([name, level]) => ({
      name,
      level
    }))

    // Calculate overall score based on average of all skills
    const overallScore = Math.round(
      Object.values(analysis.skills_analysis).reduce((sum, score) => sum + score, 0) / 
      Object.values(analysis.skills_analysis).length
    )

    return {
      overallScore,
      strengths: analysis.strengths,
      improvements: analysis.areas_for_improvement,
      skills,
      suggestions: analysis.ai_suggestions,
      keyInsights: analysis.key_insights
    }
  }

  const generateMockAnalysis = (): ResumeAnalysis => {
    const mockAnalyses = [
      {
        overallScore: 85,
        strengths: [
          "Strong technical skills in modern frameworks",
          "Clear and concise work experience descriptions",
          "Good educational background",
          "Well-organized layout and formatting",
        ],
        improvements: [
          "Add more quantifiable achievements",
          "Include relevant certifications",
          "Expand on leadership experience",
          "Add a professional summary section",
        ],
        skills: [
          { name: "JavaScript", level: 90 },
          { name: "React", level: 85 },
          { name: "Node.js", level: 80 },
          { name: "Python", level: 75 },
          { name: "SQL", level: 70 },
          { name: "Project Management", level: 65 },
        ],
        suggestions: [
          "Consider adding metrics to demonstrate impact (e.g., 'Increased efficiency by 30%')",
          "Include relevant keywords for your target industry",
          "Add a brief professional summary at the top",
          "Consider obtaining industry-relevant certifications",
        ],
        keyInsights: {
          experience: "5+ years of relevant experience with strong progression",
          education: "Solid educational foundation with relevant degree",
          skills: "Strong technical skill set with room for soft skills development",
          formatting: "Professional layout with good use of white space",
        },
      },
      {
        overallScore: 78,
        strengths: [
          "Diverse work experience across industries",
          "Strong communication and interpersonal skills",
          "Good use of action verbs",
          "Relevant volunteer experience included",
        ],
        improvements: [
          "Tailor content more specifically to target roles",
          "Add more technical skills",
          "Include professional development activities",
          "Optimize for ATS systems",
        ],
        skills: [
          { name: "Communication", level: 95 },
          { name: "Leadership", level: 80 },
          { name: "Data Analysis", level: 70 },
          { name: "Microsoft Office", level: 85 },
          { name: "Customer Service", level: 90 },
          { name: "Problem Solving", level: 85 },
        ],
        suggestions: [
          "Add specific software proficiencies relevant to your field",
          "Include measurable outcomes from your achievements",
          "Consider a skills-based resume format",
          "Add relevant online courses or certifications",
        ],
        keyInsights: {
          experience: "Diverse background with transferable skills",
          education: "Good educational foundation with continuous learning",
          skills: "Strong soft skills with opportunity to add technical skills",
          formatting: "Clean format but could benefit from better keyword optimization",
        },
      },
    ]

    return mockAnalyses[Math.floor(Math.random() * mockAnalyses.length)]
  }

  const generateAiResponse = (question: string): string => {
    const responses = {
      skills: [
        "Based on your resume analysis, your strongest skills are in technical areas like JavaScript and React. I'd recommend highlighting these prominently and adding specific projects where you've used them.",
        "Your skill set shows great technical depth. Consider adding soft skills like leadership and communication to make your profile more well-rounded.",
        "The skills analysis shows you have strong foundations. I'd suggest adding certifications in your top skill areas to validate your expertise.",
      ],
      experience: [
        "Your work experience shows good progression and growth. To make it even stronger, try adding specific metrics and achievements to quantify your impact.",
        "Your experience demonstrates versatility across different roles. Consider tailoring your experience descriptions to match the specific job you're applying for.",
        "The experience section is well-structured. Adding more action verbs and specific outcomes would make it even more compelling.",
      ],
      improvements: [
        "The main areas for improvement I see are adding more quantifiable achievements and including relevant certifications. These changes could boost your resume score significantly.",
        "Focus on optimizing for ATS systems by including relevant keywords for your target industry. Also consider adding a professional summary at the top.",
        "Your resume would benefit from more specific metrics and outcomes. Instead of saying 'improved efficiency,' try 'improved efficiency by 30%' with concrete numbers.",
      ],
      general: [
        "Your resume shows strong potential! The analysis indicates good technical skills and clear formatting. Focus on adding more quantifiable achievements to make it even stronger.",
        "Based on the AI analysis, you have a solid foundation. The key areas to focus on are adding metrics to your achievements and ensuring your skills match your target roles.",
        "Your resume demonstrates good experience and skills. To take it to the next level, consider adding a professional summary and more industry-specific keywords.",
      ],
    }

    const lowerQuestion = question.toLowerCase()

    if (lowerQuestion.includes("skill")) {
      return responses.skills[Math.floor(Math.random() * responses.skills.length)]
    } else if (lowerQuestion.includes("experience") || lowerQuestion.includes("work")) {
      return responses.experience[Math.floor(Math.random() * responses.experience.length)]
    } else if (lowerQuestion.includes("improve") || lowerQuestion.includes("better") || lowerQuestion.includes("fix")) {
      return responses.improvements[Math.floor(Math.random() * responses.improvements.length)]
    } else {
      return responses.general[Math.floor(Math.random() * responses.general.length)]
    }
  }

  const handleSendQuestion = async () => {
    if (!currentQuestion.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: currentQuestion,
      timestamp: new Date(),
    }

    setChatMessages((prev) => [...prev, userMessage])
    const questionToSend = currentQuestion
    setCurrentQuestion("")
    setIsAiTyping(true)

    try {
      // Call the real API
      const response = await resumeApi.askQuestion(questionToSend)
      console.log('Question API response:', response); // Debug log
      
      // Extract the answer from the response
      const aiResponseText = response.answer || 
                            response.response || 
                            response.data?.answer || 
                            response.data?.response || 
                            'I received your question but encountered an issue generating a response.'

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: aiResponseText,
        timestamp: new Date(),
      }

      setChatMessages((prev) => [...prev, aiMessage])
      setIsAiTyping(false)

      // Save to localStorage
      const updatedMessages = [...chatMessages, userMessage, aiMessage]
      localStorage.setItem(`resumeAgent_chat_${user.email}`, JSON.stringify(updatedMessages))
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      console.error('Failed to get AI response:', errorMessage)
      
      // Fallback to mock response if API fails
      const fallbackResponse = generateAiResponse(questionToSend)
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: `${fallbackResponse}\n\n*Note: This is a fallback response as the AI service is temporarily unavailable.*`,
        timestamp: new Date(),
      }

      setChatMessages((prev) => [...prev, aiMessage])
      setIsAiTyping(false)

      const updatedMessages = [...chatMessages, userMessage, aiMessage]
      localStorage.setItem(`resumeAgent_chat_${user.email}`, JSON.stringify(updatedMessages))
    }
  }

  const handleAnalyzeResume = async () => {
    // No need to check resumeId since the API uses user_id from localStorage
    setAnalysisStatus("analyzing")

    try {
      // Call the analyze API
      const backendResponse = await resumeApi.analyze()
      console.log('Analysis response:', backendResponse); // Debug log
      
      let analysis: ResumeAnalysis
      
      // Check if we got the expected backend response format
      if (backendResponse.success && backendResponse.data?.analysis) {
        analysis = transformBackendResponse(backendResponse)
        console.log('Transformed analysis:', analysis); // Debug log
      } else {
        // Fallback to mock data if response format is unexpected
        console.warn('Unexpected response format, using mock data')
        analysis = generateMockAnalysis()
      }
      
      setAnalysisResults(analysis)
      setAnalysisStatus("complete")

      localStorage.setItem(`resumeAgent_analysis_${user.email}`, JSON.stringify(analysis))

      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        type: "ai",
        content:
          "Hi! I've finished analyzing your resume. Feel free to ask me any questions about your skills, experience, or how to improve your resume. I'm here to help!",
        timestamp: new Date(),
      }
      setChatMessages([welcomeMessage])
      localStorage.setItem(`resumeAgent_chat_${user.email}`, JSON.stringify([welcomeMessage]))
    } catch (error: unknown) {
      // If API fails, fallback to mock analysis for demo purposes
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      console.error("Analysis failed, using mock data:", errorMessage)
      
      const analysis = generateMockAnalysis()
      setAnalysisResults(analysis)
      setAnalysisStatus("complete")

      localStorage.setItem(`resumeAgent_analysis_${user.email}`, JSON.stringify(analysis))

      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        type: "ai",
        content:
          "Hi! I've finished analyzing your resume. Feel free to ask me any questions about your skills, experience, or how to improve your resume. I'm here to help!",
        timestamp: new Date(),
      }
      setChatMessages([welcomeMessage])
      localStorage.setItem(`resumeAgent_chat_${user.email}`, JSON.stringify([welcomeMessage]))
    }
  }

  const handleFileSelect = async (file: File) => {
    const allowedTypes = [
      "application/pdf",
    ]

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Please upload a PDF file (.pdf)")
      setUploadStatus("error")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size must be less than 10MB")
      setUploadStatus("error")
      return
    }

    setUploadStatus("uploading")
    setUploadError("")
    setAnalysisStatus("idle")
    setAnalysisResults(null)

    try {
      // Upload the file to the server
      const response = await resumeApi.upload(file)
      
      setUploadedFile(file)
      setUploadStatus("success")
      
      // Save the resume ID from the response
      if (response.resume_id) {
        localStorage.setItem(`resumeAgent_resumeId_${user.email}`, response.resume_id)
      }

      const fileInfo = {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadDate: new Date().toISOString(),
        resumeId: response.resume_id,
      }
      localStorage.setItem(`resumeAgent_file_${user.email}`, JSON.stringify(fileInfo))
    } catch (error: unknown) {
      setUploadStatus("error")
      const errorMessage = error instanceof Error ? error.message : "Failed to upload resume. Please try again."
      setUploadError(errorMessage)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const removeFile = () => {
    // Don't allow removing if it's an existing resume from server
    if (existingResume) {
      toast.error('Cannot remove resume on free tier. Upgrade to premium for resume management.');
      return;
    }
    
    setUploadedFile(null)
    setUploadStatus("idle")
    setUploadError("")
    setAnalysisStatus("idle")
    setAnalysisResults(null)
    localStorage.removeItem(`resumeAgent_file_${user.email}`)
    localStorage.removeItem(`resumeAgent_analysis_${user.email}`)
    localStorage.removeItem(`resumeAgent_resumeId_${user.email}`)
  }

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  useEffect(() => {
    // First check for existing resume from the server
    checkExistingResume()
    
    // Then load any saved local data
    const savedFileInfo = localStorage.getItem(`resumeAgent_file_${user.email}`)
    if (savedFileInfo && !existingResume) { // Only load local data if no server resume exists
      const fileInfo = JSON.parse(savedFileInfo)
      const mockFile = new File([""], fileInfo.name, { type: fileInfo.type })
      setUploadedFile(mockFile)
      setUploadStatus("success")
      
    }
    

    const savedAnalysis = localStorage.getItem(`resumeAgent_analysis_${user.email}`)
    if (savedAnalysis) {
      setAnalysisResults(JSON.parse(savedAnalysis))
      setAnalysisStatus("complete")
    }

    const savedChat = localStorage.getItem(`resumeAgent_chat_${user.email}`)
    if (savedChat) {
      const messages = JSON.parse(savedChat)
      setChatMessages(
        messages.map((msg: {id: string, type: string, content: string, timestamp: string}) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      )
    }
  }, [user.email, existingResume])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">ResumeAI</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">Welcome, {user.name}</span>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Resume Dashboard</h2>
          <p className="text-gray-600">Upload your resume to get started with AI-powered analysis</p>
        </div>

        <div
          className={`mx-auto space-y-6 ${((analysisResults && analysisStatus === "complete") || existingResume) ? "max-w-full" : "max-w-4xl"}`}
        >
          <div className={`${((analysisResults && analysisStatus === "complete") || existingResume) ? "grid lg:grid-cols-5 gap-6" : ""}`}>
            <div className={`space-y-6 ${((analysisResults && analysisStatus === "complete") || existingResume) ? "lg:col-span-3" : ""}`}>
              <Card>
                <CardHeader>
                  <CardTitle>Upload Resume</CardTitle>
                  <CardDescription>
                    {existingResume 
                      ? "You have already uploaded a resume (Free tier: 1 resume limit)" 
                      : "Upload your resume in PDF format (max 10MB)"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {existingResume ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="font-medium text-blue-900">{existingResume.filename || 'Existing Resume.pdf'}</p>
                            <p className="text-sm text-blue-700">
                              Uploaded: {existingResume.created_at ? new Date(existingResume.created_at).toLocaleDateString() : 'Previously'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          <strong>Free Tier Limitation:</strong> You can only have one resume. To upload a new resume, you would need to upgrade to a premium plan.
                        </p>
                      </div>
                      <Button onClick={handleAnalyzeResume} className="w-full bg-green-600 hover:bg-green-700">
                        <Brain className="h-4 w-4 mr-2" />
                        Analyze My Resume
                      </Button>
                    </div>
                  ) : uploadStatus === "success" && uploadedFile ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="font-medium text-green-900">{uploadedFile.name}</p>
                            <p className="text-sm text-green-700">
                              {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB • Uploaded successfully
                            </p>
                          </div>
                        </div>
                        {!existingResume && (
                          <Button variant="ghost" size="sm" onClick={removeFile}>
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      {analysisStatus === "analyzing" ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                            <Brain className="h-5 w-5 text-green-600 animate-pulse" />
                            <span className="text-green-900 font-medium">Analyzing your resume...</span>
                          </div>
                          <Progress value={66} className="w-full" />
                          <p className="text-sm text-gray-600 text-center">
                            Our AI is reviewing your resume content, skills, and formatting
                          </p>
                        </div>
                      ) : analysisStatus === "complete" ? (
                        <Button onClick={handleAnalyzeResume} className="w-full bg-green-600 hover:bg-green-700">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Re-analyze Resume
                        </Button>
                      ) : (
                        <Button onClick={handleAnalyzeResume} className="w-full bg-green-600 hover:bg-green-700">
                          <Brain className="h-4 w-4 mr-2" />
                          Analyze Resume with AI
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {uploadError && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>{uploadError}</AlertDescription>
                        </Alert>
                      )}

                      <div
                        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                          isDragOver
                            ? "border-green-400 bg-green-50"
                            : uploadStatus === "error"
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300 hover:border-gray-400"
                        }`}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                      >
                        {uploadStatus === "uploading" ? (
                          <div className="space-y-4">
                            <Upload className="h-12 w-12 text-green-600 mx-auto animate-pulse" />
                            <p className="text-green-600 font-medium">Uploading your resume...</p>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-600 h-2 rounded-full animate-pulse"
                                style={{ width: "60%" }}
                              ></div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                            <div>
                              <p className="text-gray-600 mb-2">
                                {isDragOver
                                  ? "Drop your resume here"
                                  : "Drag and drop your resume here, or click to browse"}
                              </p>
                              <p className="text-sm text-gray-500">Supports PDF files only</p>
                            </div>
                            <div>
                              <input
                                type="file"
                                id="resume-upload"
                                className="hidden"
                                accept=".pdf"
                                onChange={handleFileChange}
                              />
                              <Button asChild className="bg-green-600 hover:bg-green-700">
                                <label htmlFor="resume-upload" className="cursor-pointer">
                                  Choose File
                                </label>
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {analysisResults && analysisStatus === "complete" && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                        Resume Analysis Results
                      </CardTitle>
                      <CardDescription>AI-powered insights about your resume</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-green-600">{analysisResults?.overallScore || 0}</div>
                          <div className="text-sm text-gray-600">Overall Score</div>
                        </div>
                        <div className="flex-1">
                          <Progress value={analysisResults?.overallScore || 0} className="h-3" />
                          <p className="text-sm text-gray-600 mt-2">
                            {(analysisResults?.overallScore || 0) >= 80
                              ? "Excellent resume!"
                              : (analysisResults?.overallScore || 0) >= 70
                                ? "Good resume with room for improvement"
                                : "Consider significant improvements"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-green-700">
                          <Award className="h-5 w-5" />
                          Strengths
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysisResults?.strengths?.map((strength, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{strength}</span>
                            </li>
                          )) || <li className="text-sm text-gray-500">No strengths data available</li>}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-700">
                          <Target className="h-5 w-5" />
                          Areas for Improvement
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysisResults?.improvements?.map((improvement, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{improvement}</span>
                            </li>
                          )) || <li className="text-sm text-gray-500">No improvement suggestions available</li>}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="h-5 w-5 text-purple-600" />
                        Skills Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        {analysisResults?.skills?.map((skill, index) => (
                          <div key={index} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium">{skill.name}</span>
                              <Badge variant="secondary">{skill.level}%</Badge>
                            </div>
                            <Progress value={skill.level} className="h-2" />
                          </div>
                        )) || <div className="text-sm text-gray-500">No skills analysis available</div>}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-yellow-600" />
                        AI Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {analysisResults?.suggestions?.map((suggestion, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                          >
                            <Lightbulb className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{suggestion}</span>
                          </div>
                        )) || <div className="text-sm text-gray-500">No AI suggestions available</div>}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Key Insights</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium text-gray-900">Experience</h4>
                            <p className="text-sm text-gray-600">{analysisResults?.keyInsights?.experience || 'No experience insights available'}</p>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Education</h4>
                            <p className="text-sm text-gray-600">{analysisResults?.keyInsights?.education || 'No education insights available'}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium text-gray-900">Skills</h4>
                            <p className="text-sm text-gray-600">{analysisResults?.keyInsights?.skills || 'No skills insights available'}</p>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">Formatting</h4>
                            <p className="text-sm text-gray-600">{analysisResults?.keyInsights?.formatting || 'No formatting insights available'}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {uploadStatus !== "success" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Tips</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Use a recent version of your resume for best results</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Ensure your resume is well-formatted and readable</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>PDF format typically provides the best analysis results</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>

            {((analysisResults && analysisStatus === "complete") || existingResume) && (
              <div className="lg:col-span-2">
                <Card className="h-[800px] flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="h-5 w-5 text-purple-600" />
                      Ask AI About Your Resume
                    </CardTitle>
                    <CardDescription>Get personalized advice and answers about your resume</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col p-0">
                    <div className="flex-1 flex flex-col p-4">
                      <div 
                        ref={chatScrollRef}
                        className="flex-1 overflow-y-auto pr-2 max-h-[600px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                      >
                        <div className="space-y-6 p-2">
                          {chatMessages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-[85%] p-4 rounded-lg ${
                                  message.type === "user" 
                                    ? "bg-green-600 text-white" 
                                    : "bg-gray-100 text-gray-900 border border-gray-200"
                                }`}
                              >
                                <div className="text-sm leading-relaxed">
                                  {message.type === "ai" ? (
                                    formatAIResponse(message.content)
                                  ) : (
                                    <p className="whitespace-pre-wrap">{message.content}</p>
                                  )}
                                </div>
                                <p
                                  className={`text-xs mt-3 ${
                                    message.type === "user" ? "text-green-100" : "text-gray-500"
                                  }`}
                                >
                                  {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </p>
                              </div>
                            </div>
                          ))}
                          {isAiTyping && (
                            <div className="flex justify-start">
                              <div className="bg-gray-100 text-gray-900 p-4 rounded-lg border border-gray-200">
                                <div className="flex items-center gap-1">
                                  <span className="text-xs text-gray-500 mr-2">AI is thinking</span>
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                  <div
                                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                    style={{ animationDelay: "0.1s" }}
                                  ></div>
                                  <div
                                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                    style={{ animationDelay: "0.2s" }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Input section with proper container */}
                    <div className="border-t border-gray-200 p-4 bg-gray-50">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Ask about your skills, experience, or improvements..."
                          value={currentQuestion}
                          onChange={(e) => setCurrentQuestion(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && !isAiTyping && handleSendQuestion()}
                          disabled={isAiTyping}
                          className="bg-white"
                        />
                        <Button
                          onClick={handleSendQuestion}
                          disabled={!currentQuestion.trim() || isAiTyping}
                          className="bg-purple-600 hover:bg-purple-700 flex-shrink-0"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="mt-2">
                        <p className="text-xs text-gray-500">
                          Try asking: &quot;How can I improve my skills?&quot; or &quot;What are my resume&apos;s strengths?&quot;
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
