import React, { useState, useEffect } from 'react';

const WhatsAppButton = ({ parsedData }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappStatus, setWhatsappStatus] = useState({ ready: false, qrCode: null });
  const [isSending, setIsSending] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);

  useEffect(() => {
    checkWhatsAppStatus();
    const interval = setInterval(checkWhatsAppStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkWhatsAppStatus = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/whatsapp/status');
      const data = await response.json();
      setWhatsappStatus(data);
    } catch (error) {
      console.error('Erro ao verificar status do WhatsApp:', error);
    }
  };

  const handleSendToWhatsApp = async () => {
    if (!phoneNumber) {
      alert('Por favor, insira um número de telefone!');
      return;
    }

    if (!whatsappStatus.ready) {
      alert('WhatsApp não está conectado. Escaneie o QR Code primeiro!');
      setShowQRCode(true);
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch('http://localhost:3001/api/whatsapp/send-receipt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          number: phoneNumber,
          parsedData: parsedData
        })
      });

      const result = await response.json();

      if (result.success) {
        alert('✅ Recibo enviado com sucesso via WhatsApp!');
        setPhoneNumber('');
      } else {
        alert(`❌ Erro ao enviar: ${result.error}`);
      }
    } catch (error) {
      alert(`❌ Erro ao enviar mensagem: ${error.message}`);
    } finally {
      setIsSending(false);
    }
  };

  if (!parsedData) {
    return null;
  }

  return (
    <div style={{
      marginTop: '20px',
      padding: '20px',
      backgroundColor: '#25D366',
      borderRadius: '8px',
      color: 'white'
    }}>
      <h3 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '1.5em' }}>📱</span>
        Enviar via WhatsApp
      </h3>

      <div style={{
        padding: '10px',
        backgroundColor: whatsappStatus.ready ? '#128C7E' : '#FFA500',
        borderRadius: '4px',
        marginBottom: '15px',
        fontSize: '0.9em'
      }}>
        Status: {whatsappStatus.ready ? '✅ Conectado' : '⚠️ Não conectado'}
        {!whatsappStatus.ready && (
          <button
            onClick={() => setShowQRCode(!showQRCode)}
            style={{
              marginLeft: '10px',
              padding: '5px 10px',
              backgroundColor: 'white',
              color: '#25D366',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85em'
            }}
          >
            {showQRCode ? 'Ocultar QR Code' : 'Mostrar QR Code'}
          </button>
        )}
      </div>

      {showQRCode && whatsappStatus.qrCode && (
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '15px',
          textAlign: 'center'
        }}>
          <p style={{ color: '#333', marginBottom: '10px' }}>
            Escaneie o QR Code com seu WhatsApp:
          </p>
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(whatsappStatus.qrCode)}`}
            alt="QR Code WhatsApp"
            style={{ maxWidth: '250px', border: '2px solid #25D366', borderRadius: '8px' }}
          />
          <p style={{ color: '#666', fontSize: '0.85em', marginTop: '10px' }}>
            Abra o WhatsApp {'>'} Menu {'>'} Aparelhos conectados {'>'} Conectar um aparelho
          </p>
        </div>
      )}

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9em' }}>
          Número do WhatsApp (com DDD):
        </label>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="5511999999999"
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '4px',
            border: 'none',
            fontSize: '1em',
            boxSizing: 'border-box'
          }}
          disabled={isSending}
        />
        <small style={{ display: 'block', marginTop: '5px', fontSize: '0.8em' }}>
          Exemplo: 5511999999999 (código do país + DDD + número)
        </small>
      </div>

      <button
        onClick={handleSendToWhatsApp}
        disabled={isSending || !whatsappStatus.ready}
        style={{
          width: '100%',
          padding: '12px',
          backgroundColor: whatsappStatus.ready ? 'white' : '#ccc',
          color: whatsappStatus.ready ? '#25D366' : '#666',
          border: 'none',
          borderRadius: '4px',
          fontSize: '1em',
          fontWeight: 'bold',
          cursor: whatsappStatus.ready ? 'pointer' : 'not-allowed',
          opacity: isSending ? 0.7 : 1
        }}
      >
        {isSending ? '📤 Enviando...' : '📨 Enviar Recibo'}
      </button>
    </div>
  );
};

export default WhatsAppButton;
