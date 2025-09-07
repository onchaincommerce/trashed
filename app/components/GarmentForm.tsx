'use client';

import { useState, useEffect } from 'react';
import { GarmentData } from '../types';

interface GarmentFormProps {
  onDataChange: (data: GarmentData) => void;
}

export default function GarmentForm({ onDataChange }: GarmentFormProps) {
  const [formData, setFormData] = useState<GarmentData>({
    name: '',
    price: '',
    brand: '',
    size: '',
    condition: 'excellent',
    description: '',
    era: '',
    style: '',
  });

  useEffect(() => {
    onDataChange(formData);
  }, [formData, onDataChange]);

  const handleChange = (field: keyof GarmentData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Item Name & Description *
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="e.g., Vintage bell bottom jeans, perfect for festivals. Size M, great condition despite wrinkles in photo!"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Don&apos;t worry about the photo quality - our AI will make it look professional! Just describe what you&apos;re selling.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Price *
        </label>
        <input
          type="text"
          value={formData.price}
          onChange={(e) => handleChange('price', e.target.value)}
          placeholder="e.g., $25"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        />
      </div>
    </div>
  );
}
