import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const supabase = createAdminClient()
    const { searchParams } = new URL(request.url)

    const status = searchParams.get("status")
    const operatorId = searchParams.get("operatorId")

    let query = supabase
      .from("saes")
      .select(`
        *,
        linha:production_lines(id, name),
        produto:products(id, name),
        setor:sectors(id, name),
        media:sae_media(id, media_url, media_type)
      `)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    if (operatorId) {
      query = query.eq("operator_id", operatorId)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Erro ao buscar SAEs:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Erro no GET /api/saes:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()

    const body = await request.json()
    const { relato_tecnico, ordem_producao, linha_producao_id, produto_id, setor_id, operator_id } = body

    if (!relato_tecnico) {
      return NextResponse.json({ error: "Relato técnico é obrigatório" }, { status: 400 })
    }

    if (!operator_id) {
      return NextResponse.json({ error: "Usuário não identificado. Faça login novamente." }, { status: 400 })
    }

    const { data: sae, error: saeError } = await supabase
      .from("saes")
      .insert({
        relato_tecnico,
        ordem_producao: ordem_producao || null,
        linha_producao_id: linha_producao_id || null,
        produto_id: produto_id || null,
        setor_id: setor_id || null,
        operator_id,
        status: "aberto", // Status válido conforme constraint do banco
      })
      .select()
      .single()

    if (saeError) {
      console.error("[v0] Erro ao criar SAE:", saeError)
      return NextResponse.json({ error: saeError.message }, { status: 500 })
    }

    const codigo = `SAE-${Date.now().toString(36).toUpperCase()}`

    return NextResponse.json({ ...sae, codigo })
  } catch (error) {
    console.error("[v0] Erro no POST /api/saes:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
