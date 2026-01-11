import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("saes")
      .select(`
        *,
        operator:profiles!operator_id(id, first_name, last_name, role),
        linha:production_lines(id, name),
        produto:products(id, name, sku),
        setor:sectors(id, name),
        media:sae_media(id, media_url, media_type),
        comments:sae_comments(
          id,
          comment,
          created_at,
          user:profiles(id, first_name, last_name)
        ),
        status_history:sae_status_history(
          id,
          old_status,
          new_status,
          comment,
          created_at,
          user:profiles(id, first_name, last_name)
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Erro ao buscar SAE:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Erro no GET /api/saes/[id]:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createAdminClient()
    const body = await request.json()

    const { data, error } = await supabase.from("saes").update(body).eq("id", id).select().single()

    if (error) {
      console.error("[v0] Erro ao atualizar SAE:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Erro no PATCH /api/saes/[id]:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = createAdminClient()

    const { error } = await supabase.from("saes").delete().eq("id", id)

    if (error) {
      console.error("[v0] Erro ao deletar SAE:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Erro no DELETE /api/saes/[id]:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
