"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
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

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("role-selection")
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/auth/login")
    }
  }, [isAuthenticated, loading, router])

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </main>
    )
  }

  if (!isAuthenticated) {
    return null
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
