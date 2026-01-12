"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Grid3X3, LogOut, UserPlus, Users, Trash2, Search, Shield, Eye, EyeOff } from "lucide-react"
import { useAuth, type UserRole } from "@/hooks/use-auth"
import { useNotification } from "@/hooks/use-notification"

interface User {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: UserRole
  created_at: string
  last_login: string | null
}

interface UsersManagementProps {
  onNavigate: (screen: Screen) => void
}

export function UsersManagement({ onNavigate }: UsersManagementProps) {
  const { profile, signOut, hasRole } = useAuth()
  const { notification, showSuccess, showError, NotificationToast } = useNotification()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [newUser, setNewUser] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    role: "operador" as UserRole,
  })
  const [editUserData, setEditUserData] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    role: "operador" as UserRole,
  })
  const [saving, setSaving] = useState(false)

  // Verificar se tem permissão para acessar
  const canManageUsers = hasRole("administrador", "gestor")

  useEffect(() => {
    if (canManageUsers) {
      fetchUsers()
    }
  }, [canManageUsers])

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users")
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("Erro ao buscar usuários:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.password || !newUser.first_name) {
      showError("Preencha os campos obrigatórios")
      return
    }

    console.log("[v0] Iniciando criação de usuário:", { email: newUser.email, role: newUser.role })
    setSaving(true)

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      })

      console.log("[v0] Status da resposta:", response.status)

      const data = await response.json()
      console.log("[v0] Dados da resposta:", data)

      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar usuário")
      }

      showSuccess("Usuário cadastrado com sucesso!")
      setShowModal(false)
      setNewUser({ email: "", password: "", first_name: "", last_name: "", role: "operador" })
      fetchUsers()
    } catch (error: any) {
      console.error("[v0] Erro ao criar usuário:", error)
      showError(error.message || "Erro ao criar usuário")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return

    try {
      const response = await fetch(`/api/users/${userId}`, { method: "DELETE" })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Erro ao excluir usuário")
      }

      showSuccess("Usuário excluído com sucesso!")
      fetchUsers()
    } catch (error: any) {
      showError(error.message || "Erro ao excluir usuário")
    }
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setEditUserData({
      email: user.email,
      password: "",
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      role: user.role,
    })
    setShowEditModal(true)
  }

  const handleUpdateUser = async () => {
    if (!editingUser || !editUserData.email || !editUserData.first_name) {
      showError("Preencha os campos obrigatórios")
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editUserData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao atualizar usuário")
      }

      showSuccess("Usuário atualizado com sucesso!")
      setShowEditModal(false)
      setEditingUser(null)
      setEditUserData({ email: "", password: "", first_name: "", last_name: "", role: "operador" })
      fetchUsers()
    } catch (error: any) {
      console.error("[v0] Erro ao atualizar usuário:", error)
      showError(error.message || "Erro ao atualizar usuário")
    } finally {
      setSaving(false)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "administrador":
        return "bg-red-500/20 text-red-300"
      case "gestor":
        return "bg-green-500/20 text-green-300"
      case "supervisor":
        return "bg-yellow-500/20 text-yellow-300"
      case "operador":
        return "bg-blue-500/20 text-blue-300"
      default:
        return "bg-gray-500/20 text-gray-300"
    }
  }

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case "administrador":
        return "Administrador"
      case "gestor":
        return "Gestor"
      case "supervisor":
        return "Supervisor"
      case "operador":
        return "Operador"
      default:
        return role
    }
  }

  // Se não tem permissão, mostrar mensagem de acesso negado
  if (!canManageUsers) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <Shield className="h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Acesso Negado</h2>
        <p className="text-[#94a3b8] text-center mb-6">
          Você não tem permissão para gerenciar usuários.
          <br />
          Apenas Administradores e Gestores podem acessar esta área.
        </p>
        <button
          onClick={() => onNavigate("role-selection")}
          className="rounded-lg bg-blue-500 px-6 py-2 text-white hover:bg-blue-600"
        >
          Voltar ao Menu
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-6">
      <NotificationToast />

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate("manager-dashboard")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3">
            <Grid3X3 className="h-6 w-6 text-[#2563eb]" />
            <div>
              <h1 className="text-xl font-bold">
                <span className="text-white">SAE</span> <span className="text-[#60a5fa]">PRO</span>
              </h1>
              <p className="text-xs text-[#94a3b8]">
                {profile?.first_name} - <span className="capitalize">{profile?.role}</span>
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-red-500/20"
          title="Sair"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      {/* Title */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Users className="h-7 w-7 text-[#60a5fa]" />
          Gerenciar Usuários
        </h2>
        <p className="text-sm text-[#94a3b8] mt-1">Cadastre e gerencie os usuários do sistema</p>
      </div>

      {/* Search and Add */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
          <input
            type="text"
            placeholder="Buscar usuários..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
          />
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-4 py-3 font-medium text-white transition-colors hover:bg-[#1d4ed8]"
        >
          <UserPlus className="h-5 w-5" />
          Novo Usuário
        </button>
      </div>

      {/* Users List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <Users className="mx-auto h-12 w-12 text-[#64748b] mb-3" />
          <p className="text-[#94a3b8]">{searchTerm ? "Nenhum usuário encontrado" : "Nenhum usuário cadastrado"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/20 text-blue-300 font-semibold text-lg">
                  {user.first_name?.charAt(0)?.toUpperCase() || user.email.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-white">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-sm text-[#94a3b8]">{user.email}</p>
                  {user.last_login && (
                    <p className="text-xs text-[#64748b]">
                      Último acesso: {new Date(user.last_login).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getRoleColor(user.role)}`}>
                  {getRoleLabel(user.role)}
                </span>
                {user.id !== profile?.id && (
                  <>
                    <button
                      onClick={() => handleEditUser(user)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 transition-colors hover:bg-blue-500/20"
                      title="Editar usuário"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                        <path d="m15 5 4 4" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition-colors hover:bg-red-500/20"
                      title="Excluir usuário"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal - Novo Usuário */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d2847] p-6">
            <h3 className="mb-6 text-xl font-bold text-white flex items-center gap-2">
              <UserPlus className="h-6 w-6 text-[#60a5fa]" />
              Novo Usuário
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm text-[#94a3b8]">Nome *</label>
                  <input
                    type="text"
                    value={newUser.first_name}
                    onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                    placeholder="Nome"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-[#94a3b8]">Sobrenome</label>
                  <input
                    type="text"
                    value={newUser.last_name}
                    onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                    placeholder="Sobrenome"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Email *</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                  placeholder="email@exemplo.com"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Senha *</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-12 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Nível de Acesso *</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="operador" className="bg-[#0d2847]">
                    Operador
                  </option>
                  <option value="supervisor" className="bg-[#0d2847]">
                    Supervisor
                  </option>
                  <option value="gestor" className="bg-[#0d2847]">
                    Gestor
                  </option>
                  {profile?.role === "administrador" && (
                    <option value="administrador" className="bg-[#0d2847]">
                      Administrador
                    </option>
                  )}
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-white transition-colors hover:bg-white/10"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateUser}
                disabled={saving}
                className="flex-1 rounded-xl bg-[#2563eb] py-3 font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Cadastrar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal - Editar Usuário */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d2847] p-6">
            <h3 className="mb-6 text-xl font-bold text-white flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#60a5fa]"
              >
                <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                <path d="m15 5 4 4" />
              </svg>
              Editar Usuário
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm text-[#94a3b8]">Nome *</label>
                  <input
                    type="text"
                    value={editUserData.first_name}
                    onChange={(e) => setEditUserData({ ...editUserData, first_name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                    placeholder="Nome"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-[#94a3b8]">Sobrenome</label>
                  <input
                    type="text"
                    value={editUserData.last_name}
                    onChange={(e) => setEditUserData({ ...editUserData, last_name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                    placeholder="Sobrenome"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Email *</label>
                <input
                  type="email"
                  value={editUserData.email}
                  onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                  placeholder="email@exemplo.com"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">
                  Nova Senha <span className="text-xs text-[#64748b]">(deixe em branco para manter)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={editUserData.password}
                    onChange={(e) => setEditUserData({ ...editUserData, password: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-12 text-white placeholder-[#64748b] focus:border-blue-500 focus:outline-none"
                    placeholder="Nova senha (opcional)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Nível de Acesso *</label>
                <select
                  value={editUserData.role}
                  onChange={(e) => setEditUserData({ ...editUserData, role: e.target.value as UserRole })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="operador" className="bg-[#0d2847]">
                    Operador
                  </option>
                  <option value="supervisor" className="bg-[#0d2847]">
                    Supervisor
                  </option>
                  <option value="gestor" className="bg-[#0d2847]">
                    Gestor
                  </option>
                  {profile?.role === "administrador" && (
                    <option value="administrador" className="bg-[#0d2847]">
                      Administrador
                    </option>
                  )}
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setEditingUser(null)
                }}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-white transition-colors hover:bg-white/10"
              >
                Cancelar
              </button>
              <button
                onClick={handleUpdateUser}
                disabled={saving}
                className="flex-1 rounded-xl bg-[#2563eb] py-3 font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
