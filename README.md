# OCR App - Google Vision API

Aplicativo para leitura de notas fiscais usando OCR (Optical Character Recognition) com Google Cloud Vision API.

## Configuração

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar Google Cloud Vision API

1. Acesse o [Google Cloud Console](https://console.cloud.google.com)
2. Crie um novo projeto ou selecione um existente
3. Ative a **Cloud Vision API**:
   - Navegue para "APIs & Services" > "Library"
   - Procure por "Cloud Vision API"
   - Clique em "Enable"

4. Crie uma **Service Account**:
   - Vá em "APIs & Services" > "Credentials"
   - Clique em "Create Credentials" > "Service Account"
   - Dê um nome (ex: "ocr-app-service")
   - Clique em "Create and Continue"
   - Não precisa adicionar roles (pode pular essa etapa)
   - Clique em "Done"

5. Gere a **chave JSON**:
   - Clique na service account que você criou
   - Vá na aba "Keys"
   - Clique em "Add Key" > "Create new key"
   - Escolha formato "JSON"
   - O arquivo será baixado automaticamente

### 3. Configurar variáveis de ambiente

1. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```

2. Abra o arquivo JSON da service account que você baixou

3. Copie os valores do JSON para o arquivo `.env`:
   - `client_email` → `VITE_GOOGLE_CLIENT_EMAIL`
   - `private_key` → `VITE_GOOGLE_PRIVATE_KEY`

Exemplo do arquivo `.env`:
```
VITE_GOOGLE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
VITE_GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhk...\n-----END PRIVATE KEY-----\n"
VITE_GOOGLE_AI_KEY=your-gemini-api-key-here
```

**IMPORTANTE**:
- Mantenha as aspas ao redor da `VITE_GOOGLE_PRIVATE_KEY`
- Mantenha os `\n` no texto da chave (não quebre em múltiplas linhas)
- Nunca comite o arquivo `.env` no git

### 4. Configurar Google Gemini API

1. Acesse [Google AI Studio](https://ai.google.dev/)
2. Clique em "Get API Key"
3. Crie uma nova API key ou use uma existente
4. Adicione a key no arquivo `.env` como `VITE_GOOGLE_AI_KEY`

### 5. Rodar o app

```bash
npm run dev
```

O app estará disponível em `http://localhost:5173`

## Como usar

1. Clique ou arraste uma imagem de nota fiscal
2. O app vai processar a imagem usando Google Vision API para extrair o texto
3. O texto extraído será enviado para o Google Gemini API para parsing
4. Os dados estruturados serão exibidos na tela em formato JSON
5. Você pode copiar o JSON clicando no botão "Copiar JSON"

## Tecnologias

- **React** - Framework frontend
- **Vite** - Build tool
- **Google Cloud Vision API** - OCR (extração de texto)
- **Google Gemini API** - Parsing e estruturação de dados
- **jose** - Biblioteca para JWT (autenticação)

## Notas

- O Google Vision API tem melhor precisão que o Tesseract.js para textos em português e notas fiscais
- A autenticação é feita client-side usando JWT com Service Account
- O Google Gemini API processa o texto extraído e retorna dados estruturados em JSON
- Os dados incluem: estabelecimento, valores, itens, categoria sugerida, forma de pagamento, etc.
- Para produção, considere fazer a autenticação no backend por segurança

## Fluxo de Processamento

1. **Upload da Imagem** → O usuário faz upload de uma foto do recibo
2. **Google Vision API** → Extrai o texto da imagem (OCR)
3. **Google Gemini API** → Analisa o texto e estrutura em JSON
4. **Exibição** → Mostra tanto o texto bruto quanto os dados estruturados
5. **WhatsApp** → (Opcional) Envia o recibo formatado via WhatsApp
6. **Histórico** → Armazena as leituras no localStorage do navegador

## 🤖 Bot WhatsApp - NOVO!

O app agora funciona como um **bot do WhatsApp**! Você envia uma foto do recibo pelo WhatsApp e o bot processa automaticamente.

**Como usar:**
1. Inicie o servidor: `npm run server`
2. Escaneie o QR Code no terminal com seu WhatsApp
3. Envie uma foto de recibo para o seu próprio número
4. O bot processa e responde com os dados estruturados!

**Fluxo automático:**
- 📸 Você envia foto pelo WhatsApp
- 🔍 Bot extrai texto (Google Vision OCR)
- 🤖 Bot analisa dados (Gemini AI)
- 📊 Bot responde com recibo formatado + JSON

Veja mais detalhes em [README-BOT-WHATSAPP.md](./README-BOT-WHATSAPP.md)
