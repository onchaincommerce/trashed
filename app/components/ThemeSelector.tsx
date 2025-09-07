'use client';

import { useState } from 'react';
import { THEMES, Theme } from '../types';
import { Check } from 'lucide-react';

interface ThemeSelectorProps {
  onThemeSelect: (theme: Theme) => void;
}

export default function ThemeSelector({ onThemeSelect }: ThemeSelectorProps) {
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);

  const handleThemeClick = (theme: Theme) => {
    setSelectedThemeId(theme.id);
    onThemeSelect(theme);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {THEMES.map((theme) => (
        <div
          key={theme.id}
          onClick={() => handleThemeClick(theme)}
          className={`
            relative cursor-pointer rounded-xl p-4 border-2 transition-all duration-200 hover:scale-105
            ${selectedThemeId === theme.id 
              ? 'border-purple-500 bg-purple-50 shadow-lg' 
              : 'border-gray-200 hover:border-purple-300'
            }
          `}
        >
          {selectedThemeId === theme.id && (
            <div className="absolute top-2 right-2">
              <div className="bg-purple-500 rounded-full p-1">
                <Check className="h-3 w-3 text-white" />
              </div>
            </div>
          )}
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{theme.name}</h3>
            </div>
            
            <p className="text-sm text-gray-600">{theme.description}</p>
            
            <div className="flex space-x-2">
              <div 
                className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: theme.colors.primary }}
              />
              <div 
                className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: theme.colors.secondary }}
              />
              <div 
                className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: theme.colors.accent }}
              />
            </div>
            
            <div 
              className="h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ 
                background: theme.colors.background,
                fontFamily: theme.style.fontFamily,
                fontSize: theme.style.fontSize,
                fontWeight: theme.style.fontWeight,
                textShadow: theme.style.textShadow,
              }}
            >
              Sample Text
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
