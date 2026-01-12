import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createAdminClient()

    // Deletar usuário via Auth Admin API
    const { error } = await supabase.auth.admin.deleteUser(id)

    if (error) {
      console.error("[v0] Erro ao deletar usuário:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Erro no DELETE /api/users/[id]:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { email, first_name, last_name, role, password } = body

    const supabase = createAdminClient()

    // Atualizar email e/ou senha se fornecidos
    if (email || password) {
      const updateData: any = {}
      if (email) updateData.email = email
      if (password) updateData.password = password

      const { error: authError } = await supabase.auth.admin.updateUserById(id, updateData)

      if (authError) {
        console.error("[v0] Erro ao atualizar auth:", authError)
        return NextResponse.json({ error: authError.message }, { status: 500 })
      }
    }

    // Atualizar perfil no banco
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        first_name,
        last_name,
        role,
      })
      .eq("id", id)

    if (profileError) {
      console.error("[v0] Erro ao atualizar perfil:", profileError)
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Erro no PATCH /api/users/[id]:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
