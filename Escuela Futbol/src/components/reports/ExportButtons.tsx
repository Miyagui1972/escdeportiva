// src/components/reports/ExportButtons.tsx
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface ExportButtonsProps {
  type: 'students' | 'attendance' | 'payments';
  filters?: Record<string, string>;
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({ type, filters = {} }) => {
  const [loading, setLoading] = useState(false);

  const handleExport = async (format: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ format, ...filters });
      const response = await fetch(`/api/export/${type}?${params}`);

      if (!response.ok) throw new Error('Error al exportar');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error:', error);
      alert('Error al exportar los datos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex space-x-2">
      <Button
        variant="outline"
        onClick={() => handleExport('csv')}
        disabled={loading}
      >
        {loading ? 'Exportando...' : '📊 Exportar CSV'}
      </Button>
      <Button
        variant="outline"
        onClick={() => handleExport('json')}
        disabled={loading}
      >
        {loading ? 'Exportando...' : '📄 Exportar JSON'}
      </Button>
    </div>
  );
};