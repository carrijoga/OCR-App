import { GoogleGenerativeAI } from '@google/generative-ai';

const PARSING_PROMPT = `Você é um especialista em parsing de recibos e orçamentos brasileiros. Sua tarefa é analisar o texto extraído via OCR de uma imagem de recibo/nota fiscal/orçamento e estruturar os dados em um JSON válido.

REGRAS IMPORTANTES:
1. Retorne APENAS um JSON válido, sem markdown, sem explicações, sem backticks
2. Se não conseguir extrair um campo, use null (nunca string vazia)
3. Valores monetários SEMPRE como números (ex: 83.90, não "R$ 83,90")
4. Datas SEMPRE no formato ISO (YYYY-MM-DD). Se encontrar dd/mm/yy ou dd/mm/yyyy, converta
5. Valores com vírgula decimal → use ponto (83,90 → 83.90)
6. Categorize automaticamente baseado no estabelecimento e produtos
7. Se houver desconto explícito, deduza do total
8. Se houver taxa de serviço, adicione ao total se não estiver incluída

CATEGORIAS DISPONÍVEIS (escolha a mais apropriada):
- "Alimentação" (supermercado, restaurante, padaria, bar, etc)
- "Transporte" (uber, táxi, combustível, estacionamento, etc)
- "Moradia" (aluguel, condomínio, água, luz, gás, internet, etc)
- "Saúde" (farmácia, médico, dentista, hospital, etc)
- "Educação" (escola, cursinho, livros, etc)
- "Higiene" (farmácia, higiene pessoal)
- "Limpeza" (detergentes, desinfetantes, produtos de limpeza)
- "Vestuário" (roupas, sapatos, acessórios)
- "Diversão" (cinema, shows, parques, etc)
- "Assinaturas" (streaming, gym, apps, etc)
- "Serviços" (salão, barbeiro, conserto, limpeza, etc)
- "Investimentos" (compras futuras, itens caros)
- "Outros"

FORMA DE PAGAMENTO (se disponível):
- "Débito", "Crédito", "Dinheiro", "PIX", "Cheque", "Outro"

TEXTO DO RECIBO:
---
{OCR_TEXT}
---

Retorne EXATAMENTE este JSON (sem nada mais):

{
  "estabelecimento": "nome ou CNPJ se disponível",
  "cnpj": "string ou null",
  "data": "YYYY-MM-DD ou null se não encontrar",
  "hora": "HH:MM:SS ou null",
  "total": número (valor final a pagar),
  "subtotal": número ou null (antes de impostos/descontos),
  "desconto": número ou null (valor do desconto se houver),
  "taxa_servico": número ou null (taxa de serviço se houver),
  "forma_pagamento": "Débito|Crédito|Dinheiro|PIX|Cheque|Outro|null",
  "categoria_sugerida": "Alimentação|Transporte|Moradia|Saúde|Educação|Higiene|Limpeza|Vestuário|Diversão|Assinaturas|Serviços|Investimentos|Outros",
  "numero_documento": "NFe, orçamento, nota - número ou null",
  "tipo_documento": "Nota Fiscal|Orçamento|Recibo|Ticket|Outro|null",
  "endereco": "string ou null",
  "telefone": "string ou null",
  "itens": [
    {
      "produto": "nome/descrição do produto",
      "quantidade": número,
      "unidade": "UN|KG|ML|L|CX|PAC|etc ou null",
      "valor_unitario": número,
      "valor_total": número
    }
  ],
  "observacoes": "string com observações do recibo ou null"
}`;

export const parseReceiptWithGemini = async (ocrText) => {
  const apiKey = import.meta.env.VITE_GOOGLE_AI_KEY;

  if (!apiKey) {
    throw new Error('GOOGLE_AI_KEY not found in environment variables');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash-lite',
    generationConfig: {
      temperature: 0.1,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  });

  const prompt = PARSING_PROMPT.replace('{OCR_TEXT}', ocrText);

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Remove possíveis markdown wrappers
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Parse JSON
    const parsedData = JSON.parse(text);
    return parsedData;
  } catch (error) {
    console.error('Error parsing receipt with Gemini:', error);
    throw new Error(`Failed to parse receipt: ${error.message}`);
  }
};
