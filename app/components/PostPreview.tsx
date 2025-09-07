'use client';

import { GarmentData, Theme } from '../types';
import { Instagram, Download } from 'lucide-react';

const downloadImage = (imageUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

interface PostPreviewProps {
  uploadedImage: File | null;
  garmentData: GarmentData | null;
  selectedTheme: Theme | null;
  generatedPost: string | null;
  isGenerating: boolean;
}

export default function PostPreview({ 
  uploadedImage, 
  garmentData, 
  selectedTheme, 
  generatedPost, 
  isGenerating 
}: PostPreviewProps) {
  const renderPreview = () => {
    if (isGenerating) {
      return (
        <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Generating your post...</p>
          </div>
        </div>
      );
    }

    if (generatedPost) {
      return (
        <div className="space-y-4">
          <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-lg relative">
            <img
              src={generatedPost}
              alt="Generated Instagram post"
              className="w-full h-full object-cover"
              onLoad={() => console.log('Generated image loaded successfully')}
              onError={(e) => {
                console.error('Error loading generated image:', e);
                console.log('Generated post URL:', generatedPost);
                e.currentTarget.style.display = 'none';
                // Show fallback content
                const fallback = document.createElement('div');
                fallback.className = 'absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-500';
                fallback.innerHTML = '<div class="text-center"><p class="text-lg font-medium">Image processing failed</p><p class="text-sm">Check console for details</p></div>';
                e.currentTarget.parentNode?.appendChild(fallback);
              }}
            />
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={() => downloadImage(generatedPost, `closetsauce-${garmentData?.name?.replace(/[^a-zA-Z0-9]/g, '-') || 'post'}.png`)}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-2 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>
            <button className="flex-1 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold py-2 px-4 rounded-lg hover:from-pink-600 hover:to-orange-600 transition-all duration-200 flex items-center justify-center space-x-2">
              <Instagram className="h-4 w-4" />
              <span>Post to IG</span>
            </button>
          </div>
        </div>
      );
    }

    if (uploadedImage && garmentData && selectedTheme) {
      return (
        <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-lg relative">
          {/* Background with theme colors */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{ background: selectedTheme.colors.background }}
          />
          
          {/* Original image */}
          <div className="absolute inset-4 rounded-xl overflow-hidden">
            <img
              src={URL.createObjectURL(uploadedImage)}
              alt="Uploaded garment"
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Text overlay with theme styling */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-black bg-opacity-50">
            <div 
              className="text-white font-bold mb-1"
              style={{
                fontFamily: selectedTheme.style.fontFamily,
                fontSize: '1.2rem',
                fontWeight: selectedTheme.style.fontWeight,
                textShadow: selectedTheme.style.textShadow,
              }}
            >
              {garmentData.name}
            </div>
            <div className="text-white text-sm opacity-90">
              {garmentData.price} • {garmentData.condition}
            </div>
            {garmentData.brand && (
              <div className="text-white text-xs opacity-75 mt-1">
                {garmentData.brand}
              </div>
            )}
          </div>
          
          {/* Theme indicator */}
          <div className="absolute top-4 right-4">
            <div 
              className="px-3 py-1 rounded-full text-white text-xs font-semibold"
              style={{ backgroundColor: selectedTheme.colors.primary }}
            >
              {selectedTheme.name}
            </div>
          </div>
        </div>
      );
    }

    if (uploadedImage) {
      return (
        <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center">
          <div className="text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Image uploaded!</p>
            <p className="text-sm">Fill in the details to see your preview</p>
          </div>
        </div>
      );
    }

    return (
      <div className="aspect-square bg-gray-100 rounded-2xl flex items-center justify-center">
        <div className="text-center text-gray-500">
          <Instagram className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium mb-2">Upload an image to get started</p>
          <p className="text-sm">Your Instagram post preview will appear here</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {renderPreview()}
      
      {garmentData && selectedTheme && (
        <div className="bg-gray-50 rounded-xl p-4 space-y-2">
          <h3 className="font-semibold text-gray-900">Post Details</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p><span className="font-medium">Theme:</span> {selectedTheme.name}</p>
            <p><span className="font-medium">Garment:</span> {garmentData.name}</p>
            <p><span className="font-medium">Price:</span> {garmentData.price}</p>
            {garmentData.brand && (
              <p><span className="font-medium">Brand:</span> {garmentData.brand}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
