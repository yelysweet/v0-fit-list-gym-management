"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dumbbell } from "lucide-react"

export default function MemberLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulación de login - cuando se agregue Supabase, aquí irá la autenticación real
    setTimeout(() => {
      // Mock: cualquier email/password funciona para demo
      if (email && password) {
        // Guardar sesión mock
        localStorage.setItem("member_session", JSON.stringify({ email, id: "1" }))
        router.push("/member/dashboard")
      }
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-accent/5 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Logo with enhanced styling */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 card-hover">
            <div className="relative">
              <Dumbbell className="h-12 w-12 text-primary pulse-glow" />
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md -z-10"></div>
            </div>
            <h1 className="text-4xl font-bold text-black">FitList</h1>
          </div>
          <p className="text-muted-foreground text-lg font-medium">Portal del Socio</p>
          <div className="w-24 h-1 bg-gradient-to-r from-primary to-accent rounded-full"></div>
        </div>

        {/* Login Card with enhanced styling */}
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm card-hover glow-primary">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-foreground">Iniciar Sesión</CardTitle>
            <CardDescription className="text-base">Accede a tu cuenta de socio</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-sm font-semibold text-foreground">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 text-base border-border/50 focus:border-primary focus:ring-primary/20 transition-all duration-300"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="password" className="text-sm font-semibold text-foreground">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 text-base border-border/50 focus:border-primary focus:ring-primary/20 transition-all duration-300"
                />
              </div>
              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold btn-glow glow-accent bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground border-0 transition-all duration-300"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                    Iniciando sesión...
                  </div>
                ) : (
                  "Iniciar Sesión"
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link href="/member/forgot-password" className="text-primary hover:text-accent font-medium transition-colors duration-300">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link href="/admin" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary/70 text-secondary-foreground font-medium transition-all duration-300 border border-border/50">
            <span>¿Eres administrador?</span>
            <span className="text-primary font-semibold">Accede aquí</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
