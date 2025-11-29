import { SignJWT, importPKCS8 } from 'jose';
import fetch from 'node-fetch';

const getAccessToken = async () => {
  const clientEmail = process.env.VITE_GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.VITE_GOOGLE_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    throw new Error('Missing Google Service Account credentials');
  }

  const formattedKey = privateKey.replace(/\\n/g, '\n');

  try {
    const alg = 'RS256';
    const pkcs8 = await importPKCS8(formattedKey, alg);

    const jwt = await new SignJWT({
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

export const processImageWithOCR = async (base64Image) => {
  try {
    const accessToken = await getAccessToken();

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
      return data.responses[0].fullTextAnnotation.text;
    } else if (data.error) {
      throw new Error(data.error.message);
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error processing OCR:', error);
    throw error;
  }
};
