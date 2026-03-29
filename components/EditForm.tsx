'use client';

import { useState } from 'react';
import { updateResult, finalizeResult } from '@/lib/api';
import type { Result } from '@/lib/types';

interface EditFormProps {
  result: Result;
  onSave: (updated: Result) => void;
  onCancel: () => void;
}

export default function EditForm({ result, onSave, onCancel }: EditFormProps) {
  const [jsonText, setJsonText] = useState(
    JSON.stringify(
      {
        title: result.title,
        category: result.category,
        summary: result.summary,
        keywords: result.keywords,
      },
      null,
      2
    )
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setLoading(true);
    setError(null);

    try {
      // Parse JSON
      const parsed = JSON.parse(jsonText);

      if (!parsed.title || !parsed.category || !parsed.summary || !Array.isArray(parsed.keywords)) {
        throw new Error('Invalid format: must have title, category, summary, and keywords array');
      }

      const updated = await updateResult(result.document_id, {
        title: parsed.title,
        category: parsed.category,
        summary: parsed.summary,
        keywords: parsed.keywords,
      });

      console.log('[EditForm] Result updated:', updated);
      onSave(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save changes';
      console.error('[EditForm] Save error:', message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalize = async () => {
    if (
      !confirm(
        'Finalizing will lock this document. You will not be able to edit it afterwards. Continue?'
      )
    ) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('[EditForm] Finalizing document:', result.document_id);
      const finalized = await finalizeResult(result.document_id);
      console.log('[EditForm] Document finalized:', finalized);
      onSave(finalized);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to finalize result';
      console.error('[EditForm] Finalize error:', message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Edit Result (JSON Format)</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          <p className="font-semibold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Result Data (JSON)
        </label>
        <textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          rows={16}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 font-mono text-sm focus:outline-none focus:border-blue-500 bg-white text-gray-900"
          placeholder="Edit JSON data here..."
        />
      </div>

      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          onClick={onCancel}
          disabled={loading}
          className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-900 font-semibold py-3 rounded-lg transition disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition"
        >
          {loading ? '💾 Saving...' : '💾 Save Changes'}
        </button>
        <button
          onClick={handleFinalize}
          disabled={loading}
          className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition"
        >
          {loading ? '⏳ Finalizing...' : '✓ Finalize'}
        </button>
      </div>
    </div>
  );
}
