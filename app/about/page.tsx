import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { Brain, Target, Users, Zap } from "lucide-react"

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <div className="container mx-auto px-4 py-16">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">ResumeAI</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              We&apos;re on a mission to help job seekers land their dream careers by leveraging the power of artificial
              intelligence to create compelling, optimized resumes.
            </p>
          </div>

          {/* Mission Section */}
          <div className="mb-20">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
                <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                  In today&apos;s competitive job market, having a standout resume is crucial. We believe everyone deserves
                  access to professional-grade resume optimization, regardless of their background or budget.
                </p>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  ResumeAI combines cutting-edge AI technology with industry best practices to help you create resumes
                  that not only pass through applicant tracking systems but also impress hiring managers.
                </p>
              </div>
              <div className="flex justify-center">
                <div className="p-8 bg-primary/10 rounded-2xl">
                  <Brain className="h-24 w-24 text-primary mx-auto" />
                </div>
              </div>
            </div>
          </div>

          {/* Values Section */}
          <div className="mb-20">
            <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="bg-card/50 backdrop-blur-sm border-primary/20">
                <CardContent className="p-8 text-center">
                  <Target className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-4">Precision</h3>
                  <p className="text-muted-foreground">
                    We provide accurate, data-driven insights to help you craft the perfect resume for your target role.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card/50 backdrop-blur-sm border-primary/20">
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-4">Accessibility</h3>
                  <p className="text-muted-foreground">
                    Professional resume optimization should be available to everyone, which is why we offer a robust
                    free tier.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card/50 backdrop-blur-sm border-primary/20">
                <CardContent className="p-8 text-center">
                  <Zap className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-4">Innovation</h3>
                  <p className="text-muted-foreground">
                    We continuously improve our AI algorithms to stay ahead of industry trends and hiring practices.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Story Section */}
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-8">Our Story</h2>
            <div className="max-w-4xl mx-auto">
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                ResumeAI was born from the frustration of seeing talented individuals struggle to get noticed by
                employers due to poorly formatted or unoptimized resumes. Our founders, experienced in both technology
                and recruitment, recognized the gap between what job seekers were submitting and what employers actually
                wanted to see.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Today, we&apos;re proud to help thousands of job seekers improve their resumes and land interviews at top
                companies. Our AI-powered platform continues to evolve, incorporating the latest insights from hiring
                managers and industry trends to give you the competitive edge you need.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
