'use client';

import { useState } from 'react';
import { exportResultJSON, exportResultCSV } from '@/lib/api';

interface ExportButtonProps {
  documentId: number;
  format: 'json' | 'csv';
  className?: string;
}

export default function ExportButton({
  documentId,
  format,
  className = '',
}: ExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log(`[ExportButton] Starting ${format.toUpperCase()} export for document:`, documentId);
      
      const exportFn = format === 'json' ? exportResultJSON : exportResultCSV;
      const blob = await exportFn(documentId);
      
      console.log(`[ExportButton] Received blob:`, blob.size, 'bytes');

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `document-${documentId}-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log(`[ExportButton] Export complete`);
    } catch (err) {
      const message = err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}`;
      console.error(`[ExportButton] Export error:`, message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleExport}
        disabled={loading}
        className={`bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition ${className}`}
      >
        {loading ? `⏳ Exporting...` : `📥 Export ${format.toUpperCase()}`}
      </button>
      {error && (
        <div className="text-sm text-red-600 mt-2 bg-red-50 p-3 rounded border border-red-200">
          ❌ {error}
        </div>
      )}
    </>
  );
}
