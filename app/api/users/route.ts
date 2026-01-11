import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, role, created_at, last_login")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Erro ao buscar usuários:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Buscar emails dos usuários via Auth Admin API
    const { data: authData } = await supabase.auth.admin.listUsers()

    const usersWithEmail = data.map((profile: any) => {
      const authUser = authData?.users?.find((u: any) => u.id === profile.id)
      return {
        ...profile,
        email: authUser?.email || "Email não disponível",
      }
    })

    return NextResponse.json(usersWithEmail)
  } catch (error) {
    console.error("[v0] Erro no GET /api/users:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()

    const body = await request.json()
    const { email, password, first_name, last_name, role } = body

    if (!email || !password || !first_name) {
      return NextResponse.json({ error: "Email, senha e nome são obrigatórios" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "A senha deve ter no mínimo 6 caracteres" }, { status: 400 })
    }

    // Criar usuário via Auth Admin API
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirma o email
    })

    if (authError) {
      console.error("[v0] Erro ao criar usuário auth:", authError)
      if (authError.message.includes("already registered")) {
        return NextResponse.json({ error: "Este email já está cadastrado" }, { status: 400 })
      }
      return NextResponse.json({ error: authError.message }, { status: 500 })
    }

    // Atualizar perfil com nome e role
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        first_name,
        last_name: last_name || null,
        role: role || "operador",
      })
      .eq("id", authData.user.id)

    if (profileError) {
      console.error("[v0] Erro ao atualizar perfil:", profileError)
      // Mesmo com erro no perfil, o usuário foi criado
    }

    return NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        first_name,
        last_name,
        role,
      },
    })
  } catch (error) {
    console.error("[v0] Erro no POST /api/users:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
