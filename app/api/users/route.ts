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
    console.log("[v0] Dados recebidos para criar usuário:", { ...body, password: "***" })

    const { email, password, first_name, last_name, role } = body

    if (!email || !password || !first_name) {
      console.log("[v0] Validação falhou - campos obrigatórios faltando")
      return NextResponse.json({ error: "Email, senha e nome são obrigatórios" }, { status: 400 })
    }

    if (password.length < 6) {
      console.log("[v0] Validação falhou - senha muito curta")
      return NextResponse.json({ error: "A senha deve ter no mínimo 6 caracteres" }, { status: 400 })
    }

    console.log("[v0] Criando usuário no Supabase Auth...")

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        first_name,
        last_name: last_name || "",
        role: role || "operador",
      },
    })

    if (authError) {
      console.error("[v0] Erro ao criar usuário auth:", authError)
      if (authError.message.includes("already registered")) {
        return NextResponse.json({ error: "Este email já está cadastrado" }, { status: 400 })
      }
      return NextResponse.json({ error: authError.message }, { status: 500 })
    }

    console.log("[v0] Usuário criado no Auth, ID:", authData.user.id)
    console.log("[v0] Garantindo que perfil existe...")

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: authData.user.id,
        first_name,
        last_name: last_name || null,
        role: role || "operador",
      },
      {
        onConflict: "id",
      },
    )

    if (profileError) {
      console.error("[v0] Erro ao criar/atualizar perfil:", profileError)
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: `Erro ao criar perfil: ${profileError.message}` }, { status: 500 })
    }

    console.log("[v0] Perfil criado/atualizado com sucesso!")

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
