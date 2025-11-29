import 'dotenv/config';
import { sendTextMessage } from './metaWhatsApp.js';

const TEST_PHONE_NUMBER = ''; // Number from the setup guide

async function test() {
    console.log('🚀 Iniciando teste de envio...');
    console.log('📱 Phone ID:', process.env.META_WHATSAPP_PHONE_ID ? 'Definido' : 'NÃO DEFINIDO');
    console.log('🔑 Token:', process.env.META_WHATSAPP_TOKEN ? 'Definido' : 'NÃO DEFINIDO');

    try {
        const result = await sendTextMessage(TEST_PHONE_NUMBER, '🤖 Teste de conexão do Bot OCR! Se você recebeu isso, o envio está funcionando.');
        console.log('✅ Sucesso! Resultado:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('❌ Falha no teste:', error.message);
        if (error.message.includes('expired')) {
            console.log('💡 DICA: Seu token pode ter expirado. Gere um novo no painel da Meta.');
        }
    }
}

test();
