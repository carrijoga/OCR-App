import React, { useState, useEffect } from 'react';
import * as jose from 'jose';
import ImageUploader from './components/ImageUploader';
import OCRResult from './components/OCRResult';
import ProgressBar from './components/ProgressBar';
import ParsedReceipt from './components/ParsedReceipt';
import WhatsAppButton from './components/WhatsAppButton';
import { parseReceiptWithGemini } from './services/geminiService';
import './App.css';

function App() {
  const [text, setText] = useState('');
  const [confidence, setConfidence] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [readings, setReadings] = useState([]);
  const [parsedReceipt, setParsedReceipt] = useState(null);
  const [isParsingWithGemini, setIsParsingWithGemini] = useState(false);

  useEffect(() => {
    const storedReadings = localStorage.getItem('ocr_readings');
    if (storedReadings) {
      setReadings(JSON.parse(storedReadings));
    }
  }, []);

  const saveReading = (newText, parsedData = null) => {
    const newReading = {
      id: Date.now(),
      text: newText,
      timestamp: new Date().toLocaleString(),
      parsedData: parsedData
    };
    const updatedReadings = [newReading, ...readings];
    setReadings(updatedReadings);
    localStorage.setItem('ocr_readings', JSON.stringify(updatedReadings));
  };

  const clearHistory = () => {
    setReadings([]);
    localStorage.removeItem('ocr_readings');
    localStorage.removeItem('parsed_receipts');
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const getAccessToken = async () => {
    const clientEmail = import.meta.env.VITE_GOOGLE_CLIENT_EMAIL;
    const privateKey = import.meta.env.VITE_GOOGLE_PRIVATE_KEY;

    if (!clientEmail || !privateKey) {
      throw new Error('Missing Google Service Account credentials in .env file');
    }

    // Validate that credentials are from a Service Account
    if (!clientEmail.includes('iam.gserviceaccount.com')) {
      throw new Error(
        'Invalid Service Account email. Must be in format: name@project.iam.gserviceaccount.com\n' +
        'Current value looks like an OAuth Client ID. Please create a Service Account instead.\n' +
        'See README.md for instructions.'
      );
    }

    if (!privateKey.includes('BEGIN PRIVATE KEY')) {
      throw new Error(
        'Invalid private key format. Must be a PKCS#8 key starting with -----BEGIN PRIVATE KEY-----\n' +
        'Current value looks like an OAuth Client Secret. Please use the private_key from Service Account JSON.\n' +
        'See README.md for instructions.'
      );
    }

    // Fix newline characters in private key if they are escaped
    const formattedKey = privateKey.replace(/\\n/g, '\n');

    try {
      const alg = 'RS256';
      const pkcs8 = await jose.importPKCS8(formattedKey, alg);

      const jwt = await new jose.SignJWT({
        iss: clientEmail,
        scope: 'https://www.googleapis.com/auth/cloud-platform',
        aud: 'https://oauth2.googleapis.com/token',
      })
        .setProtectedHeader({ alg, typ: 'JWT' })
        .setIssuedAt()
        .setExpirationTime('1h')
        .sign(pkcs8);

      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: jwt,
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error_description || data.error);
      }
      return data.access_token;
    } catch (error) {
      console.error('Error generating access token:', error);
      throw new Error('Failed to generate access token. Check your credentials.');
    }
  };

  const handleImageUpload = async (file) => {
    setIsLoading(true);
    setText('');
    setConfidence(null);
    setParsedReceipt(null);
    setStatus('Authenticating...');

    try {
      const accessToken = await getAccessToken();

      setStatus('Processing image...');
      const base64Image = await convertToBase64(file);

      const response = await fetch('https://vision.googleapis.com/v1/images:annotate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Image,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                },
              ],
            },
          ],
        }),
      });

      const data = await response.json();

      if (data.responses && data.responses[0] && data.responses[0].fullTextAnnotation) {
        const fullText = data.responses[0].fullTextAnnotation.text;
        setText(fullText);
        // Google Vision doesn't give a single confidence score for the whole block easily,
        // but we can assume success if we got text.
        // We could average the confidence of pages/blocks if needed, but for now let's leave it null or 100.
        setConfidence(null);
        setStatus('Processing with Gemini AI...');

        // Processar com Gemini API
        let parsed = null;
        try {
          setIsParsingWithGemini(true);
          parsed = await parseReceiptWithGemini(fullText);
          setParsedReceipt(parsed);
          setStatus('Done! Receipt parsed successfully.');
        } catch (geminiError) {
          console.error('Gemini parsing error:', geminiError);
          setStatus('OCR Done, but failed to parse with Gemini');
        } finally {
          setIsParsingWithGemini(false);
        }

        // Salvar no localStorage com os dados parseados
        saveReading(fullText, parsed);
      } else if (data.error) {
        throw new Error(data.error.message);
      } else {
        setText('No text found.');
        setStatus('Done (No text)');
      }
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Google Vision OCR Demo</h1>
      <p>Service Account Auth (JWT)</p>

      <p>Upload an image to extract text.</p>

      <ImageUploader onImageUpload={handleImageUpload} />

      {isLoading && <ProgressBar progress={0.5} status={status} />}

      {isParsingWithGemini && (
        <div style={{
          padding: '20px',
          backgroundColor: '#fff3cd',
          borderRadius: '8px',
          border: '1px solid #ffc107',
          marginTop: '20px',
          textAlign: 'center'
        }}>
          <p style={{ margin: 0, color: '#856404' }}>
            ⚙️ Processando recibo com Gemini AI...
          </p>
        </div>
      )}

      {!isLoading && text && <OCRResult text={text} confidence={confidence} />}

      {parsedReceipt && <ParsedReceipt parsedData={parsedReceipt} />}

      {parsedReceipt && <WhatsAppButton parsedData={parsedReceipt} />}

      {readings.length > 0 && (
        <div style={{ marginTop: '40px', borderTop: '1px solid #ccc', paddingTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>History</h2>
            <button
              onClick={clearHistory}
              style={{
                padding: '8px 16px',
                backgroundColor: '#ff4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Clear History
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {readings.map((reading) => (
              <div key={reading.id} style={{
                padding: '15px',
                backgroundColor: '#f5f5f5',
                color: '#333',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}>
                <div style={{ fontSize: '0.85em', color: '#666', marginBottom: '5px' }}>
                  {reading.timestamp}
                </div>
                <div style={{ whiteSpace: 'pre-wrap', marginBottom: reading.parsedData ? '10px' : '0' }}>
                  {reading.text}
                </div>
                {reading.parsedData && (
                  <div style={{
                    marginTop: '10px',
                    padding: '10px',
                    backgroundColor: '#e8f4f8',
                    borderRadius: '4px',
                    border: '1px solid #007bff'
                  }}>
                    <div style={{ fontSize: '0.9em', fontWeight: 'bold', marginBottom: '5px', color: '#007bff' }}>
                      📊 Dados Parseados
                    </div>
                    <div style={{ fontSize: '0.85em' }}>
                      <strong>Estabelecimento:</strong> {reading.parsedData.estabelecimento || 'N/A'}<br />
                      <strong>Total:</strong> {reading.parsedData.total ?
                        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(reading.parsedData.total)
                        : 'N/A'}<br />
                      <strong>Categoria:</strong> {reading.parsedData.categoria_sugerida || 'N/A'}<br />
                      <strong>Data:</strong> {reading.parsedData.data ?
                        new Date(reading.parsedData.data).toLocaleDateString('pt-BR')
                        : 'N/A'}
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(reading.parsedData, null, 2));
                        alert('JSON copiado para a área de transferência!');
                      }}
                      style={{
                        marginTop: '8px',
                        padding: '6px 12px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.85em'
                      }}
                    >
                      📋 Copiar JSON
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

