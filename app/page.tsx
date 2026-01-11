"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { SplashScreen } from "@/components/splash-screen"
import { RoleSelection } from "@/components/role-selection"
import { OperatorMenu } from "@/components/operator-menu"
import { OpenSaeForm } from "@/components/open-sae-form"
import { ConsultSae } from "@/components/consult-sae"
import { ManagerDashboard } from "@/components/manager-dashboard"
import { ManageSaes } from "@/components/manage-saes"
import { ProductsManagement } from "@/components/products-management"
import { SectorsManagement } from "@/components/sectors-management"
import { LinesManagement } from "@/components/lines-management"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { SaeDetail } from "@/components/sae-detail"
import { UsersManagement } from "@/components/users-management"

export type Screen =
  | "role-selection"
  | "operator-menu"
  | "open-sae"
  | "consult-sae"
  | "manager-dashboard"
  | "manage-saes"
  | "products"
  | "sectors"
  | "lines"
  | "analytics"
  | "sae-detail"
  | "users"

const AUTH_TIMEOUT_MS = 5000

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("role-selection")
  const [showSplash, setShowSplash] = useState(true)
  const [splashMessage, setSplashMessage] = useState("Verificando credenciais...")
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()
  const hasRedirected = useRef(false)

  useEffect(() => {
    const timeoutTimer = setTimeout(() => {
      if (loading && !hasRedirected.current) {
        hasRedirected.current = true
        setSplashMessage("Tempo esgotado. Redirecionando...")
        setTimeout(() => {
          router.replace("/auth/login")
        }, 500)
      }
    }, AUTH_TIMEOUT_MS)

    return () => clearTimeout(timeoutTimer)
  }, [loading, router])

  useEffect(() => {
    if (!loading && !hasRedirected.current) {
      if (!isAuthenticated) {
        // Não está logado - redireciona para login
        hasRedirected.current = true
        setSplashMessage("Redirecionando para login...")
        const timer = setTimeout(() => {
          router.replace("/auth/login")
        }, 800)
        return () => clearTimeout(timer)
      } else {
        // Está logado - mostra splash de "Acessando" e depois libera
        setSplashMessage("Acessando Sistema...")
        const timer = setTimeout(() => {
          setShowSplash(false)
        }, 1000)
        return () => clearTimeout(timer)
      }
    }
  }, [isAuthenticated, loading, router])

  if (loading || showSplash) {
    return <SplashScreen message={splashMessage} />
  }

  // Se não está autenticado, não renderiza nada (será redirecionado)
  if (!isAuthenticated) {
    return <SplashScreen message="Redirecionando para login..." />
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case "role-selection":
        return <RoleSelection onNavigate={setCurrentScreen} />
      case "operator-menu":
        return <OperatorMenu onNavigate={setCurrentScreen} />
      case "open-sae":
        return <OpenSaeForm onNavigate={setCurrentScreen} />
      case "consult-sae":
        return <ConsultSae onNavigate={setCurrentScreen} />
      case "manager-dashboard":
        return <ManagerDashboard onNavigate={setCurrentScreen} />
      case "manage-saes":
        return <ManageSaes onNavigate={setCurrentScreen} />
      case "products":
        return <ProductsManagement onNavigate={setCurrentScreen} />
      case "sectors":
        return <SectorsManagement onNavigate={setCurrentScreen} />
      case "lines":
        return <LinesManagement onNavigate={setCurrentScreen} />
      case "analytics":
        return <AnalyticsDashboard onNavigate={setCurrentScreen} />
      case "sae-detail":
        return <SaeDetail onNavigate={setCurrentScreen} />
      case "users":
        return <UsersManagement onNavigate={setCurrentScreen} />
      default:
        return <RoleSelection onNavigate={setCurrentScreen} />
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628]">{renderScreen()}</main>
  )
}
