import OpenAI from "openai"

export const maxDuration = 30

export async function POST(req: Request) {
  console.log("[v0] Iniciando extração de campos...")

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    console.log("[v0] OPENAI_API_KEY não encontrada")
    return Response.json(
      { error: "Chave da OpenAI não configurada. Adicione OPENAI_API_KEY nas variáveis de ambiente." },
      { status: 400 },
    )
  }

  console.log("[v0] Chave API encontrada, criando cliente OpenAI...")

  const openai = new OpenAI({
    apiKey: apiKey,
  })

  try {
    const body = await req.json()
    const { relatoTecnico } = body

    console.log("[v0] Relato técnico recebido:", relatoTecnico?.substring(0, 100))

    if (!relatoTecnico || relatoTecnico.trim().length < 10) {
      console.log("[v0] Texto muito curto, retornando campos vazios")
      return Response.json({
        ordemProducao: null,
        linhaProducao: null,
        produto: null,
        setor: null,
      })
    }

    console.log("[v0] Chamando API da OpenAI...")

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Você é um assistente que analisa relatos técnicos de operadores de fábrica e extrai informações estruturadas.
          
Extraia as seguintes informações do texto (se presentes):
- ordemProducao: Número da Ordem de Produção (OP), formato OP-XXX ou apenas números
- linhaProducao: Nome da linha de produção ou posto de trabalho
- produto: Nome do produto, modelo ou SKU
- setor: Setor responsável (montagem, qualidade, engenharia ou producao)

Responda APENAS com um JSON válido, sem markdown. Se alguma informação não estiver presente, use null.
Seja conservador: só extraia informações claramente mencionadas.

Exemplo de resposta:
{"ordemProducao": "OP-123", "linhaProducao": "Linha 1", "produto": "Motor X500", "setor": "montagem"}`,
        },
        {
          role: "user",
          content: `Relato Técnico:\n"${relatoTecnico}"`,
        },
      ],
      max_tokens: 500,
      temperature: 0.1,
    })

    const responseText = completion.choices[0]?.message?.content || "{}"
    console.log("[v0] Resposta da OpenAI:", responseText)

    try {
      const extracted = JSON.parse(responseText)
      console.log("[v0] Campos extraídos:", extracted)
      return Response.json({
        ordemProducao: extracted.ordemProducao || null,
        linhaProducao: extracted.linhaProducao || null,
        produto: extracted.produto || null,
        setor: extracted.setor || null,
      })
    } catch {
      console.error("[v0] Erro ao parsear resposta da OpenAI:", responseText)
      return Response.json({
        ordemProducao: null,
        linhaProducao: null,
        produto: null,
        setor: null,
      })
    }
  } catch (error) {
    console.error("[v0] Erro na extração de campos:", error)

    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido"
    console.log("[v0] Mensagem de erro:", errorMessage)

    if (errorMessage.includes("API key") || errorMessage.includes("Incorrect API key")) {
      return Response.json(
        { error: "Chave da OpenAI inválida. Verifique OPENAI_API_KEY nas variáveis de ambiente." },
        { status: 401 },
      )
    }

    if (errorMessage.includes("quota") || errorMessage.includes("billing")) {
      return Response.json(
        { error: "Sem créditos na conta OpenAI. Verifique seu saldo em platform.openai.com" },
        { status: 402 },
      )
    }

    return Response.json({ error: `Erro ao processar: ${errorMessage}` }, { status: 500 })
  }
}
