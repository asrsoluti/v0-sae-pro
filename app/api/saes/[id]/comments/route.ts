import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const body = await request.json()
    const { comment } = body

    if (!comment) {
      return NextResponse.json({ error: "Comentário é obrigatório" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("sae_comments")
      .insert({
        sae_id: id,
        user_id: user.id,
        comment,
      })
      .select(`
        *,
        user:profiles(id, first_name, last_name)
      `)
      .single()

    if (error) {
      console.error("[v0] Erro ao criar comentário:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Erro no POST /api/saes/[id]/comments:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
