import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const status = searchParams.get("status")
    const operatorId = searchParams.get("operatorId")

    let query = supabase
      .from("saes")
      .select(`
        *,
        operator:profiles!operator_id(id, first_name, last_name),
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
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const body = await request.json()
    const { relato_tecnico, ordem_producao, linha_producao_id, produto_id, setor_id, media } = body

    if (!relato_tecnico) {
      return NextResponse.json({ error: "Relato técnico é obrigatório" }, { status: 400 })
    }

    // Criar SAE
    const { data: sae, error: saeError } = await supabase
      .from("saes")
      .insert({
        operator_id: user.id,
        relato_tecnico,
        ordem_producao,
        linha_producao_id,
        produto_id,
        setor_id,
        status: "aberto",
      })
      .select()
      .single()

    if (saeError) {
      console.error("[v0] Erro ao criar SAE:", saeError)
      return NextResponse.json({ error: saeError.message }, { status: 500 })
    }

    // Adicionar mídias se existirem
    if (media && media.length > 0) {
      const mediaInserts = media.map((m: { url: string; type: string }) => ({
        sae_id: sae.id,
        media_url: m.url,
        media_type: m.type,
      }))

      const { error: mediaError } = await supabase.from("sae_media").insert(mediaInserts)

      if (mediaError) {
        console.error("[v0] Erro ao adicionar mídias:", mediaError)
      }
    }

    return NextResponse.json(sae)
  } catch (error) {
    console.error("[v0] Erro no POST /api/saes:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
