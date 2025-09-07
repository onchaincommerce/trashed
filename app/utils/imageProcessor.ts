import { GarmentData, Theme } from '../types';

export interface ProcessedImageData {
  imageUrl: string;
  theme: string;
  garmentName: string;
}

export async function processImageForPost(
  imageFile: File,
  garmentData: GarmentData,
  theme: Theme
): Promise<ProcessedImageData> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      console.log('Image loaded, processing...', { 
        garmentData, 
        theme,
        imageWidth: img.width,
        imageHeight: img.height
      });
      
      try {
        // Set canvas size for Instagram square format
        const size = 1080;
        canvas.width = size;
        canvas.height = size;

        if (!ctx) {
          console.error('Canvas context not available');
          resolve({
            imageUrl: URL.createObjectURL(imageFile),
            theme: theme.name,
            garmentName: garmentData.name,
          });
          return;
        }

        // Create gradient background based on theme
        const gradient = ctx.createLinearGradient(0, 0, size, size);
        gradient.addColorStop(0, theme.colors.primary);
        gradient.addColorStop(0.5, theme.colors.secondary);
        gradient.addColorStop(1, theme.colors.accent);

        // Fill background
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);

        // Calculate image dimensions to fit in the center
        const imageSize = size * 0.6;
        const imageX = (size - imageSize) / 2;
        const imageY = (size - imageSize) / 2 - 50; // Slightly higher for text space

        // Draw image with rounded corners (fallback for older browsers)
        ctx.save();
        ctx.beginPath();
        // Use manual rounded rectangle instead of roundRect for better browser support
        const radius = 20;
        ctx.moveTo(imageX + radius, imageY);
        ctx.lineTo(imageX + imageSize - radius, imageY);
        ctx.quadraticCurveTo(imageX + imageSize, imageY, imageX + imageSize, imageY + radius);
        ctx.lineTo(imageX + imageSize, imageY + imageSize - radius);
        ctx.quadraticCurveTo(imageX + imageSize, imageY + imageSize, imageX + imageSize - radius, imageY + imageSize);
        ctx.lineTo(imageX + radius, imageY + imageSize);
        ctx.quadraticCurveTo(imageX, imageY + imageSize, imageX, imageY + imageSize - radius);
        ctx.lineTo(imageX, imageY + radius);
        ctx.quadraticCurveTo(imageX, imageY, imageX + radius, imageY);
        ctx.clip();
        ctx.drawImage(img, imageX, imageY, imageSize, imageSize);
        ctx.restore();

        // Add text overlay
        const textY = imageY + imageSize + 60;
        const textPadding = 40;

        // Garment name
        ctx.fillStyle = theme.colors.primary;
        ctx.font = `bold ${theme.style.fontSize} ${theme.style.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        
        // Add text shadow if specified
        if (theme.style.textShadow) {
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 2;
        }

        // Wrap text if too long
        const maxWidth = size - (textPadding * 2);
        const words = garmentData.name.split(' ');
        let line = '';
        let y = textY;

        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const metrics = ctx.measureText(testLine);
          const testWidth = metrics.width;
          
          if (testWidth > maxWidth && n > 0) {
            ctx.fillText(line, size / 2, y);
            line = words[n] + ' ';
            y += 40;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, size / 2, y);

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // Price and brand
        y += 60;
        ctx.font = `bold 24px ${theme.style.fontFamily}`;
        ctx.fillStyle = theme.colors.secondary;
        ctx.fillText(garmentData.price, size / 2, y);

        if (garmentData.brand) {
          y += 40;
          ctx.font = `18px ${theme.style.fontFamily}`;
          ctx.fillStyle = theme.colors.accent;
          ctx.fillText(garmentData.brand, size / 2, y);
        }

        // Condition
        y += 40;
        ctx.font = `16px ${theme.style.fontFamily}`;
        ctx.fillStyle = '#666';
        ctx.fillText(garmentData.condition, size / 2, y);

        // Theme indicator
        ctx.fillStyle = theme.colors.primary;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(theme.name, size - 20, 30);

        // Convert canvas to blob
        canvas.toBlob((blob) => {
          if (blob) {
            const imageUrl = URL.createObjectURL(blob);
            console.log('Image processed successfully:', imageUrl);
            resolve({
              imageUrl,
              theme: theme.name,
              garmentName: garmentData.name,
            });
          } else {
            console.log('Blob creation failed, using original image');
            resolve({
              imageUrl: URL.createObjectURL(imageFile),
              theme: theme.name,
              garmentName: garmentData.name,
            });
          }
        }, 'image/png', 0.9);
      } catch (error) {
        console.error('Error processing image:', error);
        resolve({
          imageUrl: URL.createObjectURL(imageFile),
          theme: theme.name,
          garmentName: garmentData.name,
        });
      }
    };

    img.onerror = (error) => {
      console.error('Error loading image:', error);
      reject(error);
    };

    img.src = URL.createObjectURL(imageFile);
  });
}
