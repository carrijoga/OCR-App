import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { processImageWithOCR } from './ocrService.js';
import { parseReceiptWithGemini } from './geminiService.js';
import { sendTextMessage, downloadMedia, markAsRead } from './metaWhatsApp.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Webhook verification (Meta WhatsApp)
app.get('/webhook/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const VERIFY_TOKEN = process.env.META_VERIFY_TOKEN || 'meu-token-secreto';

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('✅ Webhook verificado com sucesso!');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Falha na verificação do webhook');
    res.sendStatus(403);
  }
});

// Webhook para receber mensagens (Meta WhatsApp)
app.post('/webhook/whatsapp', async (req, res) => {
  try {
    const body = req.body;

    // Responder rapidamente para evitar timeout
    res.sendStatus(200);

    // Verificar se é uma mensagem
    if (body.object !== 'whatsapp_business_account') {
      return;
    }

    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;

    if (!value?.messages) {
      return;
    }

    // Processar cada mensagem
    for (const message of value.messages) {
      await handleIncomingMessage(message, value.metadata);
    }

  } catch (error) {
    console.error('❌ Erro no webhook:', error);
  }
});

// Handler para mensagens recebidas
async function handleIncomingMessage(message, metadata) {
  try {
    const from = message.from; // Número do remetente
    const messageId = message.id;
    const type = message.type;

    console.log(`📩 Mensagem recebida de ${from} | Tipo: ${type}`);

    // Marcar como lida
    await markAsRead(messageId);

    // Processar conforme o tipo
    if (type === 'text') {
      const text = message.text.body.toLowerCase();

      if (text.includes('oi') || text.includes('olá') || text.includes('hello')) {
        await sendTextMessage(from, '👋 Olá! Envie uma foto do seu recibo que eu processo para você! 📸');
      }

    } else if (type === 'image') {
      console.log('📷 Imagem recebida, processando...');

      // Enviar feedback
      await sendTextMessage(from, '⏳ Processando sua imagem... Aguarde um momento!');

      // Baixar imagem
      const mediaId = message.image.id;
      const { buffer, mimeType } = await downloadMedia(mediaId);

      console.log(`📥 Imagem baixada (${mimeType})`);

      // Converter para base64
      const base64Image = buffer.toString('base64');

      // Processar com OCR
      await sendTextMessage(from, '🔍 Extraindo texto da imagem...');
      const ocrText = await processImageWithOCR(base64Image);

      if (!ocrText) {
        await sendTextMessage(from, '❌ Não consegui extrair texto da imagem. Certifique-se de que está clara e legível.');
        return;
      }

      console.log('✅ Texto extraído');

      // Processar com Gemini
      await sendTextMessage(from, '🤖 Analisando dados com IA...');
      const parsedData = await parseReceiptWithGemini(ocrText);

      console.log('✅ Dados parseados');

      // Formatar e enviar resposta
      const formattedMessage = formatReceiptMessage(parsedData);
      await sendTextMessage(from, formattedMessage);

      // Enviar JSON
      const jsonString = JSON.stringify(parsedData, null, 2);
      await sendTextMessage(from, `📋 *JSON Completo:*\n\`\`\`${jsonString.substring(0, 4000)}\`\`\``);

      console.log('✅ Resposta enviada!');

    } else {
      await sendTextMessage(from, '⚠️ Por favor, envie apenas imagens de recibos.');
    }

  } catch (error) {
    console.error('❌ Erro ao processar mensagem:', error);
    try {
      await sendTextMessage(message.from, `❌ Erro ao processar: ${error.message}`);
    } catch (sendError) {
      console.error('❌ Erro ao enviar mensagem de erro:', sendError);
    }
  }
}

// Formatar mensagem do recibo
function formatReceiptMessage(data) {
  let message = '📊 *RECIBO PROCESSADO*\n\n';

  if (data.estabelecimento) {
    message += `🏪 *Estabelecimento:* ${data.estabelecimento}\n`;
  }

  if (data.cnpj) {
    message += `📄 *CNPJ:* ${data.cnpj}\n`;
  }

  if (data.data) {
    message += `📅 *Data:* ${new Date(data.data).toLocaleDateString('pt-BR')}\n`;
  }

  if (data.hora) {
    message += `🕐 *Hora:* ${data.hora}\n`;
  }

  message += '\n💰 *VALORES*\n';

  if (data.subtotal !== null && data.subtotal !== undefined) {
    message += `Subtotal: R$ ${Number(data.subtotal).toFixed(2)}\n`;
  }

  if (data.desconto !== null && data.desconto !== undefined) {
    message += `Desconto: R$ ${Number(data.desconto).toFixed(2)}\n`;
  }

  if (data.taxa_servico !== null && data.taxa_servico !== undefined) {
    message += `Taxa de Serviço: R$ ${Number(data.taxa_servico).toFixed(2)}\n`;
  }

  if (data.total !== null && data.total !== undefined) {
    message += `*TOTAL: R$ ${Number(data.total).toFixed(2)}*\n`;
  }

  if (data.forma_pagamento) {
    message += `\n💳 *Forma de Pagamento:* ${data.forma_pagamento}\n`;
  }

  if (data.categoria_sugerida) {
    message += `🏷️ *Categoria:* ${data.categoria_sugerida}\n`;
  }

  if (data.itens && data.itens.length > 0) {
    message += '\n🛒 *ITENS*\n';
    data.itens.forEach((item, index) => {
      message += `${index + 1}. ${item.produto || 'Item'}\n`;

      const qtd = item.quantidade !== null && item.quantidade !== undefined ? item.quantidade : '?';
      const unidade = item.unidade || '';
      const valorUnit = item.valor_unitario !== null && item.valor_unitario !== undefined
        ? `R$ ${Number(item.valor_unitario).toFixed(2)}`
        : 'N/A';
      const valorTotal = item.valor_total !== null && item.valor_total !== undefined
        ? `R$ ${Number(item.valor_total).toFixed(2)}`
        : 'N/A';

      message += `   Qtd: ${qtd} ${unidade} | ${valorUnit} | Total: ${valorTotal}\n`;
    });
  }

  if (data.observacoes) {
    message += `\n📝 *Observações:* ${data.observacoes}\n`;
  }

  message += '\n_Processado automaticamente via OCR Bot_ 🤖';

  return message;
}

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📱 Webhook: http://localhost:${PORT}/webhook/whatsapp`);
  console.log(`🔗 Use ngrok para expor: npx ngrok http ${PORT}`);
});
