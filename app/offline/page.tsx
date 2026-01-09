"use client"

import { WifiOff, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto">
          <WifiOff className="w-12 h-12 text-slate-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">Sem Conexão</h1>
          <p className="text-slate-400">Você está offline. Verifique sua conexão com a internet e tente novamente.</p>
        </div>

        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 text-left space-y-2">
          <p className="text-sm text-slate-300 font-medium">Enquanto estiver offline você pode:</p>
          <ul className="text-sm text-slate-400 space-y-1">
            <li>• Visualizar SAEs já carregadas</li>
            <li>• Criar novas SAEs (serão sincronizadas depois)</li>
            <li>• Acessar informações em cache</li>
          </ul>
        </div>

        <Button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700 text-white">
          <RefreshCw className="w-4 h-4 mr-2" />
          Tentar Novamente
        </Button>
      </div>
    </div>
  )
}
