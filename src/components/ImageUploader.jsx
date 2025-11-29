import React, { useCallback } from 'react';

const ImageUploader = ({ onImageUpload }) => {
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            onImageUpload(file);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
            onImageUpload(file);
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
    };

    return (
        <div
            className="image-uploader"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            style={{
                border: '2px dashed #ccc',
                padding: '20px',
                textAlign: 'center',
                cursor: 'pointer',
                marginBottom: '20px'
            }}
        >
            <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="file-input"
            />
            <label htmlFor="file-input" style={{ cursor: 'pointer' }}>
                <p>Click to select or drag and drop an image here</p>
            </label>
        </div>
    );
};

export default ImageUploader;
