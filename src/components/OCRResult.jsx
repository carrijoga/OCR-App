import React from 'react';

const OCRResult = ({ text, confidence }) => {
    if (!text) return null;

    return (
        <div className="ocr-result" style={{ marginTop: '20px', textAlign: 'left' }}>
            <h3>Result:</h3>
            {confidence !== null && (
                <p><strong>Confidence:</strong> {confidence.toFixed(2)}%</p>
            )}
            <div style={{
                background: '#f4f4f4',
                padding: '15px',
                borderRadius: '5px',
                whiteSpace: 'pre-wrap',
                maxHeight: '300px',
                overflowY: 'auto',
                color: '#333'
            }}>
                {text}
            </div>
        </div>
    );
};

export default OCRResult;
