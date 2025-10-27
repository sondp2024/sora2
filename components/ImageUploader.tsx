import React, { useState, useCallback } from 'react';
import type { ImageInput } from '../types';

interface ImageUploaderProps {
    title: string;
    inputData: ImageInput;
    onDataChange: (data: ImageInput) => void;
    disclaimer?: string;
}

const resizeAndCompressImage = (file: File, maxSize = 768): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let { width, height } = img;

                if (width > height) {
                    if (width > maxSize) {
                        height = Math.round((height * maxSize) / width);
                        width = maxSize;
                    }
                } else {
                    if (height > maxSize) {
                        width = Math.round((width * maxSize) / height);
                        height = maxSize;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }
                ctx.drawImage(img, 0, 0, width, height);
                
                const dataUrl = canvas.toDataURL(file.type, 0.85); // Nén với chất lượng 85%
                const base64String = dataUrl.split(',')[1];
                resolve(base64String);
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
};


export const ImageUploader: React.FC<ImageUploaderProps> = ({ title, inputData, onDataChange, disclaimer }) => {
    const [preview, setPreview] = useState<string | null>(inputData.method === 'url' ? inputData.url?.href || null : null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleMethodChange = (method: 'upload' | 'url') => {
        onDataChange({ ...inputData, method, upload: {}, url: {} });
        setPreview(null);
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setIsProcessing(true);
            try {
                const objectUrl = URL.createObjectURL(file);
                setPreview(objectUrl);
                const data_base64 = await resizeAndCompressImage(file);
                onDataChange({
                    ...inputData,
                    method: 'upload',
                    upload: {
                        filename: file.name,
                        mime_type: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
                        data_base64
                    },
                    url: {}
                });
            } catch (error) {
                console.error("Lỗi xử lý hình ảnh:", error);
                setPreview(null);
            } finally {
                setIsProcessing(false);
            }
        }
    };
    
    const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const href = event.target.value;
        onDataChange({
            ...inputData,
            method: 'url',
            url: { href },
            upload: {}
        });
        setPreview(href);
    };


    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4 text-purple-300">{title}</h3>
            <div className="flex border border-gray-600 rounded-md mb-4">
                <button onClick={() => handleMethodChange('upload')} className={`flex-1 p-2 rounded-l-md ${inputData.method === 'upload' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>Tải lên</button>
                <button onClick={() => handleMethodChange('url')} className={`flex-1 p-2 rounded-r-md ${inputData.method === 'url' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>URL</button>
            </div>
            
            {inputData.method === 'upload' ? (
                 <div className="relative">
                    <input type="file" id={`file-upload-${title.replace(/\s+/g, '-')}`} accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-500/20 file:text-purple-300 hover:file:bg-purple-500/30" disabled={isProcessing}/>
                    {isProcessing && <div className="absolute inset-0 bg-gray-800/50 flex items-center justify-center text-xs text-white">Đang xử lý...</div>}
                </div>
            ) : (
                <input type="text" placeholder="https://example.com/image.jpg" value={inputData.url?.href || ''} onChange={handleUrlChange} className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"/>
            )}
            
            {disclaimer && <p className="text-xs text-gray-500 mt-3 italic">{disclaimer}</p>}

            {(preview || (inputData.method === 'upload' && inputData.upload?.data_base64)) && (
                <div className="mt-4 border-2 border-dashed border-gray-600 rounded-lg p-2">
                    <img 
                        src={preview || `data:${inputData.upload?.mime_type};base64,${inputData.upload?.data_base64}`} 
                        alt="Xem trước" 
                        className="w-full h-40 object-contain rounded-md"
                        onError={() => setPreview(null)}
                    />
                </div>
            )}
        </div>
    );
};