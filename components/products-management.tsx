"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Plus, Search, Edit, Trash2, Box, Loader2 } from "lucide-react"
import { useNotification } from "@/hooks/use-notification"
import { NotificationToast } from "@/components/notification-toast"

interface ProductsManagementProps {
  onNavigate: (screen: Screen) => void
}

interface Product {
  id: string
  nome: string
  sku: string | null
  categoria: string | null
}

export function ProductsManagement({ onNavigate }: ProductsManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const { notification, showSuccess, showError, hideNotification, showInfo } = useNotification()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/products")
      if (!response.ok) throw new Error("Erro ao buscar produtos")
      const data = await response.json()
      setProducts(data)
    } catch (err) {
      console.error("[v0] Erro ao buscar produtos:", err)
      showError("Erro ao carregar produtos", "Tente novamente")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string, nome: string) => {
    if (!confirm(`Deseja realmente excluir o produto "${nome}"?`)) return

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Erro ao excluir produto")

      setProducts(products.filter((p) => p.id !== id))
      showSuccess("Produto excluído", `"${nome}" foi removido com sucesso`)
    } catch (err) {
      console.error("[v0] Erro ao excluir produto:", err)
      showError("Erro ao excluir produto", "Tente novamente")
    }
  }

  const filteredProducts = products.filter(
    (product) =>
      product.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen px-4 py-6">
      {notification && (
        <NotificationToast
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={hideNotification}
        />
      )}

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate("manager-dashboard")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Produtos</h1>
            <p className="text-xs text-[#94a3b8]">Cadastro de produtos</p>
          </div>
        </div>
        <button
          onClick={() => showInfo("Em desenvolvimento", "Formulário de criação em breve")}
          className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Novo
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar produto ou SKU..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>
      </div>

      {/* Products List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#94a3b8]" />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#a855f7]/20">
                  <Box className="h-6 w-6 text-[#a855f7]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{product.nome}</h3>
                  <p className="text-sm text-[#94a3b8]">
                    {product.sku || "Sem SKU"} • {product.categoria || "Sem categoria"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => showInfo("Em desenvolvimento", "Edição em breve")}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(product.id, product.nome)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition-colors hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <p className="py-12 text-center text-[#64748b]">Nenhum produto encontrado</p>
          )}
        </div>
      )}
    </div>
  )
}
