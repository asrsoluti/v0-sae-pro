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
import { SaeEditForm } from "@/components/sae-edit-form"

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
  | "edit-sae" // Adicionada nova tela de edição de SAE

export interface AppState {
  screen: Screen
  saeId?: string
}

const AUTH_TIMEOUT_MS = 5000

export default function Home() {
  const [appState, setAppState] = useState<AppState>({ screen: "role-selection" })
  const [showSplash, setShowSplash] = useState(true)
  const [splashMessage, setSplashMessage] = useState("Verificando credenciais...")
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()
  const hasRedirected = useRef(false)

  const handleNavigate = (screen: Screen, data?: { saeId?: string }) => {
    setAppState({ screen, ...data })
  }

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
        hasRedirected.current = true
        setSplashMessage("Redirecionando para login...")
        const timer = setTimeout(() => {
          router.replace("/auth/login")
        }, 800)
        return () => clearTimeout(timer)
      } else {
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

  if (!isAuthenticated) {
    return <SplashScreen message="Redirecionando para login..." />
  }

  const renderScreen = () => {
    switch (appState.screen) {
      case "role-selection":
        return <RoleSelection onNavigate={(screen) => handleNavigate(screen)} />
      case "operator-menu":
        return <OperatorMenu onNavigate={(screen) => handleNavigate(screen)} />
      case "open-sae":
        return <OpenSaeForm onNavigate={(screen) => handleNavigate(screen)} />
      case "consult-sae":
        return <ConsultSae onNavigate={(screen) => handleNavigate(screen)} />
      case "manager-dashboard":
        return <ManagerDashboard onNavigate={(screen) => handleNavigate(screen)} />
      case "manage-saes":
        return <ManageSaes onNavigate={handleNavigate} />
      case "products":
        return <ProductsManagement onNavigate={(screen) => handleNavigate(screen)} />
      case "sectors":
        return <SectorsManagement onNavigate={(screen) => handleNavigate(screen)} />
      case "lines":
        return <LinesManagement onNavigate={(screen) => handleNavigate(screen)} />
      case "analytics":
        return <AnalyticsDashboard onNavigate={(screen) => handleNavigate(screen)} />
      case "sae-detail":
        return <SaeDetail onNavigate={(screen) => handleNavigate(screen)} />
      case "users":
        return <UsersManagement onNavigate={(screen) => handleNavigate(screen)} />
      case "edit-sae":
        return appState.saeId ? (
          <SaeEditForm saeId={appState.saeId} onNavigate={(screen) => handleNavigate(screen)} />
        ) : (
          <RoleSelection onNavigate={(screen) => handleNavigate(screen)} />
        )
      default:
        return <RoleSelection onNavigate={(screen) => handleNavigate(screen)} />
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628]">{renderScreen()}</main>
  )
}
