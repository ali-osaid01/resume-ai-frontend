"use client"

import { Brain, FileText, Users, Sparkles, TrendingUp, Shield, CheckCircle, Star, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

export function LandingHero() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-muted">
      <div className="container mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="relative">
              <div className="p-4 bg-primary rounded-2xl shadow-lg">
                <Brain className="h-10 w-10 text-primary-foreground" />
              </div>
              <div className="absolute -top-1 -right-1 p-1 bg-accent rounded-full">
                <Sparkles className="h-4 w-4 text-accent-foreground" />
              </div>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ResumeAI
            </h1>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6 leading-tight">
            Elevate Your Career with
            <span className="text-primary"> AI-Powered</span> Resume Insights
          </h2>

          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
            Transform your resume into a career-advancing asset. Our intelligent AI analyzes, optimizes, and provides
            personalized recommendations to help you land your dream job.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              asChild
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Link href="/register" className="flex items-center gap-2">
                Analyze My Resume <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8 py-6 text-lg font-semibold rounded-xl transition-all duration-300 bg-transparent"
            >
              <Link href="/login">Sign In</Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span>Free Analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <span>100% Secure</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-primary" />
              <span>AI-Powered</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-2">
            <CardContent className="p-8 text-center">
              <div className="p-4 bg-primary/10 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                <FileText className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-foreground">Smart Upload</h3>
              <p className="text-muted-foreground leading-relaxed">
                Securely upload your resume in any format. Our AI instantly processes and understands your career story.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-2">
            <CardContent className="p-8 text-center">
              <div className="p-4 bg-accent/10 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:bg-accent/20 transition-colors duration-300">
                <Brain className="h-10 w-10 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-foreground">AI Analysis</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get comprehensive insights about your skills, experience, and areas for improvement with cutting-edge
                AI.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-2">
            <CardContent className="p-8 text-center">
              <div className="p-4 bg-primary/10 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                <TrendingUp className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-foreground">Career Growth</h3>
              <p className="text-muted-foreground leading-relaxed">
                Receive personalized recommendations and actionable insights to accelerate your career advancement.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="max-w-6xl mx-auto">
          <Card className="border-0 shadow-2xl bg-gradient-to-br from-card to-muted/50">
            <CardContent className="p-12">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-foreground mb-4">Why Choose ResumeAI?</h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Join thousands of professionals who have transformed their careers with our AI-powered insights
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl flex-shrink-0">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 text-foreground">Intelligent Analysis</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        Our advanced AI comprehensively analyzes your resume, providing deep insights on skills,
                        experience, formatting, and industry alignment.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="p-3 bg-accent/10 rounded-xl flex-shrink-0">
                      <Users className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 text-foreground">Interactive Consultation</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        Chat directly with our AI about your resume and career goals. Get instant, intelligent responses
                        tailored to your industry.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl flex-shrink-0">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 text-foreground">Personalized Recommendations</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        Receive tailored suggestions and strategic improvements specific to your career goals, target
                        roles, and industry standards.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="p-3 bg-accent/10 rounded-xl flex-shrink-0">
                      <Shield className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 text-foreground">Secure & Private</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        Your resume data is processed with enterprise-grade security and complete privacy. Your
                        information stays protected and confidential.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center mt-12">
                <Button
                  asChild
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Link href="/register" className="flex items-center gap-2">
                    Start Your Career Transformation <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
