'use client';

import { useState, useEffect } from 'react';
import ImageUpload from './components/ImageUpload';

// Style presets with colors, model preferences, and styling instructions
const stylePresets = {
  boho: {
    name: 'Boho',
    emoji: '🌸',
    colors: ['#E8D5B7', '#B08D57', '#D2B48C'],
    modelSize: 'medium',
    modelEthnicity: 'white',
    description: 'Earthy, free-spirited, natural',
    styleInstructions: 'bohemian aesthetic, earthy natural tones, free-spirited styling, organic textures, flowing fabrics, natural poses'
  },
  y2k: {
    name: 'Y2K',
    emoji: '✨',
    colors: ['#FF69B4', '#00FFFF', '#C0C0C0'],
    modelSize: 'small',
    modelEthnicity: 'asian',
    description: 'Futuristic cyber glamour',
    styleInstructions: 'Y2K aesthetic, metallic textures, futuristic styling, cyber fashion, holographic effects, tech-wear vibes, confident poses'
  },
  vintage: {
    name: 'Vintage',
    emoji: '📸',
    colors: ['#F4E4BC', '#D4A574', '#C19A6B'],
    modelSize: 'medium',
    modelEthnicity: 'white',
    description: 'Classic retro charm',
    styleInstructions: 'vintage aesthetic, warm film photography style, classic poses, timeless fashion, nostalgic mood, soft lighting'
  },
  nineties: {
    name: '90s Minimal',
    emoji: '🖤',
    colors: ['#F5F5F5', '#E0E0E0', '#CCCCCC'],
    modelSize: 'medium',
    modelEthnicity: 'black',
    description: 'Clean, understated elegance',
    styleInstructions: '1990s minimalist aesthetic, clean lines, neutral tones, understated styling, effortless poses, soft natural lighting'
  },
  street: {
    name: 'Skate/Street',
    emoji: '🛹',
    colors: ['#2C2C2C', '#FF4500', '#FFD700'],
    modelSize: 'medium',
    modelEthnicity: 'hispanic',
    description: 'Urban edge and attitude',
    styleInstructions: 'street style aesthetic, urban fashion, skate culture vibes, edgy poses, confident attitude, high contrast lighting'
  }
};

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [productShot, setProductShot] = useState<string | null>(null);
  const [modelShots, setModelShots] = useState<string[]>([]);
  const [currentModelIndex, setCurrentModelIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isRefining, setIsRefining] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#ffffff');
  const [modelSize, setModelSize] = useState('medium');
  const [modelEthnicity, setModelEthnicity] = useState('white');
  const [refineInstructions, setRefineInstructions] = useState('');
  const [showRefineInput, setShowRefineInput] = useState(false);
  const [selectedImageType, setSelectedImageType] = useState<'product' | 'model' | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [styleInstructions, setStyleInstructions] = useState('');
  const [resetUpload, setResetUpload] = useState(false);
  const [garmentText, setGarmentText] = useState('');
  const [sparkles, setSparkles] = useState<Array<{id: number, x: number, y: number}>>([]);

  // Create sparkle effect
  const createSparkle = (x: number, y: number) => {
    const sparkle = {
      id: Date.now() + Math.random(),
      x: x + (Math.random() - 0.5) * 20, // Random offset
      y: y + (Math.random() - 0.5) * 20
    };
    
    setSparkles(prev => [...prev, sparkle]);
    
    // Remove sparkle after animation
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => s.id !== sparkle.id));
    }, 800);
  };

  // Interactive background effect with warping and sparkles
  useEffect(() => {
    let lastSparkleTime = 0;
    const sparkleInterval = 100; // Create sparkle every 100ms while moving
    
    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      setMousePosition({ x, y });
      
      // Update CSS custom properties for warping effect
      if (typeof window !== 'undefined') {
        document.documentElement.style.setProperty('--mouse-x', `${(x / window.innerWidth) * 100}%`);
        document.documentElement.style.setProperty('--mouse-y', `${(y / window.innerHeight) * 100}%`);
      }
      
      // Create sparkles while moving
      const now = Date.now();
      if (now - lastSparkleTime > sparkleInterval) {
        createSparkle(x, y);
        lastSparkleTime = now;
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handlePresetSelect = (presetKey: string) => {
    const preset = stylePresets[presetKey as keyof typeof stylePresets];
    setSelectedPreset(presetKey);
    setSelectedColor(preset.colors[0]); // Use first color as default
    setModelSize(preset.modelSize);
    setModelEthnicity(preset.modelEthnicity);
    setStyleInstructions(preset.styleInstructions);
  };

  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    setProductShot(null);
    setModelShots([]);
    setCurrentModelIndex(0);
    // Don't auto-generate - wait for user to click generate button
  };

  const handleReset = () => {
    setUploadedImage(null);
    setProductShot(null);
    setModelShots([]);
    setCurrentModelIndex(0);
    setSelectedImageType(null);
    setShowRefineInput(false);
    setRefineInstructions('');
    setGarmentText('');
    setResetUpload(true);
  };

  const handleResetComplete = () => {
    setResetUpload(false);
  };

  const handleGenerate = () => {
    if (uploadedImage) {
      handleGeneratePost(uploadedImage);
    }
  };

  const downloadImage = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    if (productShot) {
      setTimeout(() => downloadImage(productShot, 'trashed-product-shot.png'), 100);
    }
    modelShots.forEach((shot, index) => {
      setTimeout(() => downloadImage(shot, `trashed-model-view-${index + 1}.png`), 300 + (index * 200));
    });
  };

  const handleRefine = async () => {
    if (!uploadedImage || !selectedImageType) return;
    if (!showRefineInput) {
      setShowRefineInput(true);
      return;
    }
    setIsRefining(true);
    // Re-generate only the selected image type with refine instructions
    await handleSelectiveRefine(uploadedImage, selectedImageType, refineInstructions);
    setIsRefining(false);
    setShowRefineInput(false);
    setRefineInstructions('');
    setSelectedImageType(null);
  };

  const handleSelectiveRefine = async (imageFile: File, imageType: 'product' | 'model', instructions: string) => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('refineInstructions', instructions);
      if (garmentText.trim()) formData.append('garmentText', garmentText.trim());
      
      if (imageType === 'model') {
        formData.append('backgroundColor', selectedColor);
        formData.append('modelSize', modelSize);
        formData.append('modelEthnicity', modelEthnicity);
        
        // Add style instructions if preset is selected (only for model shots)
        if (styleInstructions) {
          const combinedInstructions = `${instructions}. ${styleInstructions}`;
          formData.set('refineInstructions', combinedInstructions);
        }
      }
      // Note: Product shots don't get backgroundColor or style instructions - they always use white background

      const endpoint = imageType === 'product' ? '/api/generate-product-shot' : '/api/generate-model-shot';
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (result.success) {
        if (imageType === 'product') {
          setProductShot(result.imageUrl);
        } else {
          // Update the current model shot in the array
          setModelShots(prev => {
            const updated = [...prev];
            updated[currentModelIndex] = result.imageUrl;
            return updated;
          });
        }
      }

      console.log(`${imageType} shot refined:`, result.success);
    } catch (error) {
      console.error(`Error refining ${imageType} shot:`, error);
    }
  };

  const handleGeneratePost = async (imageFile: File, instructions?: string) => {
    if (!imageFile) return;
    
    setIsGenerating(true);
    try {
      const productFormData = new FormData();
      productFormData.append('image', imageFile);
      // Note: Product shots always use white background and don't use style instructions
      if (instructions) productFormData.append('refineInstructions', instructions);
      if (garmentText.trim()) productFormData.append('garmentText', garmentText.trim());

      const modelFormData = new FormData();
      modelFormData.append('image', imageFile);
      modelFormData.append('backgroundColor', selectedColor);
      modelFormData.append('modelSize', modelSize);
      modelFormData.append('modelEthnicity', modelEthnicity);
      if (instructions) modelFormData.append('refineInstructions', instructions);
      if (garmentText.trim()) modelFormData.append('garmentText', garmentText.trim());
      
      // Add style instructions if preset is selected
      if (styleInstructions) {
        const combinedInstructions = instructions 
          ? `${instructions}. ${styleInstructions}` 
          : styleInstructions;
        modelFormData.set('refineInstructions', combinedInstructions);
      }

      // Generate both product shot (single) and model shots (3 angles)
      const [productResponse, modelResponse] = await Promise.all([
        fetch('/api/generate-product-shot', {
          method: 'POST',
          body: productFormData,
        }),
        fetch('/api/generate-model-shots', {
          method: 'POST',
          body: modelFormData,
        })
      ]);
      
      const productResult = await productResponse.json();
      const modelResult = await modelResponse.json();
      
      if (productResult.success) {
        setProductShot(productResult.imageUrl);
      }
      
      if (modelResult.success && modelResult.imageUrls) {
        setModelShots(modelResult.imageUrls);
        setCurrentModelIndex(0);
      }
      
      console.log('Product shot:', productResult.success);
      console.log('Model shot:', modelResult.success);
      
    } catch (error) {
      console.error('Error generating images:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden cursor-warp"
      style={{
        background: `
          radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(255,182,193,0.4) 0%, transparent 40%),
          radial-gradient(circle at ${mousePosition.x * 0.8}px ${mousePosition.y * 1.2}px, rgba(173,216,230,0.3) 0%, transparent 40%),
          radial-gradient(circle at ${mousePosition.x * 1.2}px ${mousePosition.y * 0.7}px, rgba(221,160,221,0.3) 0%, transparent 40%),
          radial-gradient(circle at ${mousePosition.x * 0.6}px ${mousePosition.y * 0.9}px, rgba(255,255,255,0.2) 0%, transparent 30%),
          linear-gradient(135deg, #ffecd2 0%, #fcb69f 25%, #ff9a9e 50%, #fecfef 75%, #ffecd2 100%)
        `,
      }}
    >
      {/* Sparkle Effects */}
      {sparkles.map(sparkle => (
        <div
          key={sparkle.id}
          className="sparkle"
          style={{
            left: sparkle.x - 4,
            top: sparkle.y - 4,
          }}
        />
      ))}
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-pink-300/30 to-purple-300/30 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-1/3 right-20 w-24 h-24 bg-gradient-to-br from-blue-300/30 to-cyan-300/30 rounded-full blur-lg animate-bounce"></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-gradient-to-br from-yellow-300/20 to-orange-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-br from-green-300/10 to-teal-300/10 rounded-full blur-3xl animate-spin-slow"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        <header className="text-center mb-16">
          <div className="flex justify-center items-center mb-8 space-x-6">
            <img 
              src="/trashed-logo.png" 
              alt="Trashed" 
              className="h-24 w-auto drop-shadow-lg"
            />
            <span className="text-4xl font-handwritten text-purple-600 drop-shadow-sm">
              X
            </span>
            <img 
              src="/fairy.png" 
              alt="GutterFairy" 
              className="h-24 w-auto drop-shadow-lg"
            />
          </div>
        </header>

        <div className="max-w-4xl mx-auto">
          {/* Style Presets Section */}
          <div className="backdrop-blur-md bg-gradient-to-br from-white/20 to-purple-200/10 rounded-2xl border-2 border-white/30 shadow-xl p-8 mb-8">
            <p className="text-2xl font-handwritten text-purple-600 mb-8 text-center drop-shadow-sm">Choose Your Vibe</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {Object.entries(stylePresets).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => handlePresetSelect(key)}
                  className={`group relative p-6 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                    selectedPreset === key 
                      ? 'bg-gradient-to-br from-white/40 to-purple-100/30 ring-2 ring-purple-400 shadow-lg' 
                      : 'bg-gradient-to-br from-white/15 to-white/5 hover:from-white/25 hover:to-white/10 border border-white/20'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-3 drop-shadow-sm">{preset.emoji}</div>
                    <div className="text-lg font-handwritten text-purple-600 mb-3 font-bold drop-shadow-sm">{preset.name}</div>
                    <div className="flex justify-center space-x-1 mb-3">
                      {preset.colors.map((color, index) => (
                        <div
                          key={index}
                          className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <div className="text-sm font-handwritten text-purple-600/80 leading-tight">
                      {preset.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Customization Section */}
          <div className="backdrop-blur-md bg-gradient-to-br from-white/15 to-pink-100/10 rounded-2xl border-2 border-white/25 shadow-lg p-8 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Background Color */}
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-white/20 to-white/5 border border-white/20 shadow-sm">
                <p className="text-lg font-handwritten text-purple-600 mb-4 font-bold drop-shadow-sm">Background Color</p>
                <div className="flex items-center justify-center space-x-4">
                  <input
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-12 h-12 rounded-full border-2 border-white/30 cursor-pointer"
                  />
                  <div className="text-xs font-handwritten text-purple-600 bg-white/20 px-3 py-1 rounded">
                    {selectedColor}
                  </div>
                </div>
                {selectedPreset && (
                  <div className="mt-3 flex justify-center space-x-1">
                    {stylePresets[selectedPreset as keyof typeof stylePresets].colors.map((color, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedColor(color)}
                        className="w-6 h-6 rounded-full border-2 border-white/30 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Model Size */}
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-white/20 to-white/5 border border-white/20 shadow-sm">
                <p className="text-lg font-handwritten text-purple-600 mb-4 font-bold drop-shadow-sm">Model Size</p>
                <select
                  value={modelSize}
                  onChange={(e) => setModelSize(e.target.value)}
                  className="w-full px-3 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-sm font-handwritten text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="petite">Petite</option>
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="plus">Plus</option>
                </select>
              </div>

              {/* Model Ethnicity */}
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-white/20 to-white/5 border border-white/20 shadow-sm">
                <p className="text-lg font-handwritten text-purple-600 mb-4 font-bold drop-shadow-sm">Model Ethnicity</p>
                <select
                  value={modelEthnicity}
                  onChange={(e) => setModelEthnicity(e.target.value)}
                  className="w-full px-3 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-sm font-handwritten text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="white">White</option>
                  <option value="black">Black</option>
                  <option value="hispanic">Hispanic</option>
                  <option value="asian">Asian</option>
                  <option value="middle-eastern">Middle Eastern</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Upload Section */}
          <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-8 mb-8">
            <ImageUpload 
              onImageUpload={handleImageUpload} 
              reset={resetUpload}
              onResetComplete={handleResetComplete}
            />
            
            {/* Optional Text Specification */}
            <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20">
              <label className="block text-sm font-handwritten text-purple-600 mb-3 font-bold">
                Text/Branding on Garment (Optional)
              </label>
              <input
                type="text"
                value={garmentText}
                onChange={(e) => setGarmentText(e.target.value)}
                placeholder="e.g., 'Vans Half Cab', 'Nike Air Max', 'Supreme Box Logo'"
                className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-sm font-handwritten text-purple-600 placeholder-purple-400/70 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
              <p className="text-xs font-handwritten text-purple-600/60 mt-2">
                Help the AI accurately recreate any text, logos, or branding visible on your garment
              </p>
            </div>

            {/* Generate Button */}
            {uploadedImage && !productShot && modelShots.length === 0 && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="rainbow-border rounded-xl text-lg font-handwritten text-purple-600 transition-all duration-200 disabled:opacity-50 shadow-lg"
                >
                  <div className="rainbow-border-content px-8 py-4 backdrop-blur-sm bg-white/20 hover:bg-white/30 rounded-xl">
                    {isGenerating ? 'Generating Magic...' : '✨ Generate Photos'}
                  </div>
                </button>
              </div>
            )}
            
            {isGenerating && (
              <div className="mt-8 text-center">
                <div className="inline-flex items-center space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse delay-100"></div>
                  <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse delay-200"></div>
                </div>
                <p className="text-sm font-handwritten text-purple-600 mt-4">
                  {selectedPreset ? `Creating ${stylePresets[selectedPreset as keyof typeof stylePresets].name} magic...` : 'Processing'}
                </p>
              </div>
            )}
          </div>

          {/* Results Section */}
          {(productShot || modelShots.length > 0) && (
            <>
              <div className="flex flex-col items-center space-y-4 mb-8">
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={downloadAll}
                    disabled={!productShot || modelShots.length === 0}
                    className="px-6 py-2 backdrop-blur-sm bg-white/20 rounded-lg text-sm font-handwritten text-purple-600 hover:bg-white/30 transition-all duration-200 disabled:opacity-50 border border-white/30"
                  >
                    Download All
                  </button>
                  
                  <button
                    onClick={handleRefine}
                    disabled={isRefining || isGenerating || !selectedImageType}
                    className="px-6 py-2 backdrop-blur-sm bg-white/20 rounded-lg text-sm font-handwritten text-purple-600 hover:bg-white/30 transition-all duration-200 disabled:opacity-50 border border-white/30"
                  >
                    {isRefining ? 'Refining...' : showRefineInput ? 'Apply Refinement' : selectedImageType ? `Refine ${selectedImageType}` : 'Select image to refine'}
                  </button>
                  
                  <button
                    onClick={handleReset}
                    className="px-6 py-2 backdrop-blur-sm bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-lg text-sm font-handwritten text-purple-600 hover:from-purple-500/30 hover:to-indigo-500/30 transition-all duration-200 border border-purple-400/30 shadow-sm"
                  >
                    🔄 Try Another Photo
                  </button>
                </div>

                {showRefineInput && (
                  <div className="w-full max-w-md">
                    <textarea
                      value={refineInstructions}
                      onChange={(e) => setRefineInstructions(e.target.value)}
                      placeholder="What would you like to change? (e.g., make it brighter, different pose, etc.)"
                      className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-sm font-handwritten text-purple-600 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
                      rows={3}
                    />
                    <div className="flex space-x-2 mt-2">
                      <button
                        onClick={() => {setShowRefineInput(false); setRefineInstructions('');}}
                        className="px-3 py-1 text-xs font-handwritten text-purple-600 hover:text-purple-800 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {!selectedImageType && (
                <div className="text-center mb-4">
                  <p className="text-sm font-handwritten text-purple-600/70">
                    Click on an image to select it for refinement
                  </p>
        </div>
              )}
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="backdrop-blur-sm bg-white/10 rounded-xl border border-white/20 p-4">
                  <p className="text-sm font-handwritten text-purple-600 mb-4">Product</p>
                  {productShot ? (
                    <div className="space-y-4">
                      <div 
                        className={`aspect-square bg-white/20 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${
                          selectedImageType === 'product' 
                            ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-transparent' 
                            : 'hover:ring-1 hover:ring-purple-300'
                        }`}
                        onClick={() => setSelectedImageType(selectedImageType === 'product' ? null : 'product')}
                      >
                        <img
                          src={productShot}
                          alt="Product shot"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <button 
                        onClick={() => downloadImage(productShot, 'product-shot.png')}
                        className="w-full py-2 text-sm font-handwritten text-purple-600 hover:text-purple-800 transition-colors backdrop-blur-sm bg-white/10 rounded-lg border border-white/30"
                      >
                        Download Product
                      </button>
                    </div>
                  ) : (
                    <div className="aspect-square bg-white/10 rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>

                <div className="backdrop-blur-sm bg-white/10 rounded-xl border border-white/20 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-handwritten text-purple-600">Model</p>
                    {modelShots.length > 1 && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setCurrentModelIndex(prev => prev > 0 ? prev - 1 : modelShots.length - 1)}
                          className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-purple-600 hover:bg-white/30 transition-colors"
                        >
                          ←
                        </button>
                        <span className="text-xs font-handwritten text-purple-600">
                          {currentModelIndex + 1}/{modelShots.length}
                        </span>
                        <button
                          onClick={() => setCurrentModelIndex(prev => prev < modelShots.length - 1 ? prev + 1 : 0)}
                          className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-purple-600 hover:bg-white/30 transition-colors"
                        >
                          →
                        </button>
                      </div>
                    )}
                  </div>
                  {modelShots.length > 0 ? (
                    <div className="space-y-4">
                      <div 
                        className={`aspect-square bg-white/20 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${
                          selectedImageType === 'model' 
                            ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-transparent' 
                            : 'hover:ring-1 hover:ring-purple-300'
                        }`}
                        onClick={() => setSelectedImageType(selectedImageType === 'model' ? null : 'model')}
                      >
                        <img
                          src={modelShots[currentModelIndex]}
                          alt={`Model view ${currentModelIndex + 1}`}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => downloadImage(modelShots[currentModelIndex], `model-view-${currentModelIndex + 1}.png`)}
                          className="flex-1 py-2 text-sm font-handwritten text-purple-600 hover:text-purple-800 transition-colors backdrop-blur-sm bg-white/10 rounded-lg border border-white/30"
                        >
                          Download Current
                        </button>
                        {modelShots.length > 1 && (
                          <button 
                            onClick={() => {
                              modelShots.forEach((shot, index) => {
                                setTimeout(() => downloadImage(shot, `model-view-${index + 1}.png`), index * 200);
                              });
                            }}
                            className="flex-1 py-2 text-sm font-handwritten text-purple-600 hover:text-purple-800 transition-colors backdrop-blur-sm bg-white/10 rounded-lg border border-white/30"
                          >
                            Download All
                          </button>
                        )}
                      </div>
                      {modelShots.length > 1 && (
                        <div className="flex justify-center space-x-1 mt-2">
                          {modelShots.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentModelIndex(index)}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                index === currentModelIndex 
                                  ? 'bg-purple-600' 
                                  : 'bg-white/30 hover:bg-white/50'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-square bg-white/10 rounded-lg flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}