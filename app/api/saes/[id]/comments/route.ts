import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createAdminClient()
    const body = await request.json()
    const { comment } = body

    if (!comment) {
      return NextResponse.json({ error: "Comentário é obrigatório" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("sae_comments")
      .insert({
        sae_id: id,
        comment,
      })
      .select()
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
