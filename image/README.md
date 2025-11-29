# 📁 Pasta de Imagens

Coloque aqui as imagens de recibos/notas fiscais que você quer testar.

## 📸 Formatos Aceitos

- JPG / JPEG
- PNG
- GIF

## 📏 Tamanho

- Máximo: 5MB (após compressão)
- Recomendado: < 2MB para envio mais rápido

## 🚀 Como Usar

1. Coloque suas imagens nesta pasta
2. Execute:
   ```bash
   node send-local-image.js
   ```

Ou escolha uma imagem específica:
```bash
node send-local-image.js 1   # Envia a primeira imagem
node send-local-image.js 2   # Envia a segunda imagem
```

## ✨ O que o script faz:

1. 📂 Lista todas as imagens desta pasta
2. 🗜️ Comprime e otimiza a imagem
3. ☁️ Faz upload para Imgur
4. 📱 Envia para WhatsApp via Twilio

Simples e automático! 🎉
