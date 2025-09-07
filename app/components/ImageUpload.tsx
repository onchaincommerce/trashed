'use client';

import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X } from 'lucide-react';

interface ImageUploadProps {
  onImageUpload: (file: File) => void;
  reset?: boolean;
  onResetComplete?: () => void;
}

export default function ImageUpload({ onImageUpload, reset, onResetComplete }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // Handle reset from parent component
  useEffect(() => {
    if (reset) {
      setPreview(null);
      setFileName(null);
      onResetComplete?.();
    }
  }, [reset, onResetComplete]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      console.log('File dropped:', file.name, file.type, file.size);
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        console.log('File read successfully, preview set');
        setPreview(result);
        setFileName(file.name);
        onImageUpload(file);
      };
      reader.onerror = (error) => {
        console.error('Error reading file:', error);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const clearImage = () => {
    setPreview(null);
    setFileName(null);
  };

  return (
    <div className="space-y-4">
      {!preview ? (
        <div
          {...getRootProps()}
          className={`
            border border-dashed rounded-xl p-16 text-center cursor-pointer transition-all duration-200
            ${isDragActive 
              ? 'border-gray-400 bg-white/10' 
              : 'border-gray-300 hover:border-gray-400 hover:bg-white/5'
            }
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-6">
            <Upload className="h-8 w-8 text-purple-400" />
            <div>
              <p className="text-lg font-handwritten text-purple-600 mb-2">
                {isDragActive ? 'Drop here' : 'Upload image'}
              </p>
              <p className="text-sm font-handwritten text-purple-600">
                PNG, JPG, WEBP up to 10MB
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative">
          <div className="relative rounded-lg overflow-hidden bg-white/20 border border-white/30">
            <img
              src={preview}
              alt="Uploaded image"
              className="w-full h-64 object-contain"
              onLoad={() => console.log('Image loaded successfully')}
              onError={(e) => {
                console.error('Error loading image preview:', e);
                e.currentTarget.style.display = 'none';
              }}
            />
            <button
              onClick={clearImage}
              className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-white transition-colors"
            >
              <X className="h-4 w-4 text-purple-600" />
            </button>
          </div>
          <div className="mt-2 text-center">
            <span className="text-xs text-purple-600 font-handwritten">{fileName}</span>
          </div>
        </div>
      )}
    </div>
  );
}
