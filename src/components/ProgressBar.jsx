import React from 'react';

const ProgressBar = ({ progress, status }) => {
    if (!status) return null;

    return (
        <div className="progress-bar-container" style={{ marginTop: '20px' }}>
            <p>{status}</p>
            <div style={{
                width: '100%',
                backgroundColor: '#e0e0e0',
                borderRadius: '5px',
                height: '10px'
            }}>
                <div style={{
                    width: `${progress * 100}%`,
                    backgroundColor: '#76c7c0',
                    height: '100%',
                    borderRadius: '5px',
                    transition: 'width 0.3s ease-in-out'
                }}></div>
            </div>
        </div>
    );
};

export default ProgressBar;
