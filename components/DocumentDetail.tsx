'use client';

import type { Result } from '@/lib/types';
import ExportButton from './ExportButton';

interface DocumentDetailProps {
  result: Result;
  onEdit?: () => void;
  onFinalize?: () => void;
  isEditing?: boolean;
}

export default function DocumentDetail({
  result,
  onEdit,
  onFinalize,
  isEditing = false,
}: DocumentDetailProps) {
  const resultJson = {
    title: result.title,
    category: result.category,
    summary: result.summary,
    keywords: result.keywords,
    finalized: result.finalized,
    created_at: result.created_at,
    updated_at: result.updated_at,
  };

  return (
    <div className="space-y-6">
      {/* JSON Display */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Result Data</h2>
        <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 font-mono text-sm overflow-x-auto">
          <pre className="text-gray-900 whitespace-pre-wrap break-words">
            {JSON.stringify(resultJson, null, 2)}
          </pre>
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {result.title}
            </h2>
            <div className="flex gap-2 flex-wrap">
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                {result.category}
              </span>
              {result.finalized && (
                <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  ✓ Finalized
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 text-lg">
              Summary
            </h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {result.summary}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Keywords</h3>
            <div className="flex flex-wrap gap-2">
              {(result.keywords || []).map((keyword) => (
                <span
                  key={keyword}
                  className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-lg text-sm font-medium"
                >
                  #{keyword}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 text-xs text-gray-600 space-y-1">
            <p>Created: {new Date(result.created_at).toLocaleString()}</p>
            <p>Updated: {new Date(result.updated_at).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {!result.finalized && (
          <button
            onClick={onEdit}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
          >
            📝 Edit
          </button>
        )}

        <ExportButton
          documentId={result.document_id}
          format="json"
          className="flex-1"
        />
        <ExportButton
          documentId={result.document_id}
          format="csv"
          className="flex-1"
        />
      </div>
    </div>
  );
}
