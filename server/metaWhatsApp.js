import 'dotenv/config';
import fetch from 'node-fetch';

const WHATSAPP_API_URL = 'https://graph.facebook.com/v18.0';
const PHONE_NUMBER_ID = process.env.META_WHATSAPP_PHONE_ID;
const ACCESS_TOKEN = process.env.META_WHATSAPP_TOKEN;

// Enviar mensagem de texto
export async function sendTextMessage(to, message) {
  try {
    const response = await fetch(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to,
          type: 'text',
          text: { body: message }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Erro ao enviar mensagem');
    }

    console.log('✅ Mensagem enviada:', data.messages[0].id);
    return data;

  } catch (error) {
    console.error('❌ Erro ao enviar mensagem:', error.message);
    throw error;
  }
}

// Enviar imagem
export async function sendImage(to, imageUrl, caption = '') {
  try {
    const response = await fetch(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to,
          type: 'image',
          image: {
            link: imageUrl,
            caption: caption
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Erro ao enviar imagem');
    }

    console.log('✅ Imagem enviada:', data.messages[0].id);
    return data;

  } catch (error) {
    console.error('❌ Erro ao enviar imagem:', error.message);
    throw error;
  }
}

// Fazer download de mídia recebida
export async function downloadMedia(mediaId) {
  try {
    // 1. Pegar URL da mídia
    const mediaResponse = await fetch(
      `${WHATSAPP_API_URL}/${mediaId}`,
      {
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`
        }
      }
    );

    const mediaData = await mediaResponse.json();

    if (!mediaResponse.ok) {
      throw new Error(mediaData.error?.message || 'Erro ao buscar mídia');
    }

    const mediaUrl = mediaData.url;

    // 2. Fazer download da mídia
    const downloadResponse = await fetch(mediaUrl, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`
      }
    });

    if (!downloadResponse.ok) {
      throw new Error('Erro ao fazer download da mídia');
    }

    const buffer = await downloadResponse.buffer();

    return {
      buffer,
      mimeType: mediaData.mime_type,
      fileSize: mediaData.file_size
    };

  } catch (error) {
    console.error('❌ Erro ao baixar mídia:', error.message);
    throw error;
  }
}

// Marcar mensagem como lida
export async function markAsRead(messageId) {
  try {
    await fetch(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          status: 'read',
          message_id: messageId
        })
      }
    );

    console.log('✅ Mensagem marcada como lida');

  } catch (error) {
    console.error('⚠️ Erro ao marcar como lida:', error.message);
  }
}
