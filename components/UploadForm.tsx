'use client';

import { useState } from 'react';
import { uploadDocument } from '@/lib/api';

export default function UploadForm({
  onSuccess,
}: {
  onSuccess: (documentId: number, jobId: number) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await uploadDocument(file);
      setFile(null);
      setFileName('');
      onSuccess(result.document_id, result.job_id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to upload document'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <input
          type="file"
          onChange={handleFileChange}
          disabled={loading}
          className="hidden"
          id="file-input"
          accept=".pdf,.docx,.xlsx,.csv,.json,.txt"
        />
        <label
          htmlFor="file-input"
          className="cursor-pointer text-center block"
        >
          {fileName ? (
            <div>
              <p className="text-lg font-semibold text-blue-600">{fileName}</p>
              <p className="text-sm text-gray-600">Click to change file</p>
            </div>
          ) : (
            <div>
              <p className="text-lg font-semibold text-gray-700">
                Click to select a file
              </p>
              <p className="text-sm text-gray-600">
                Supported: PDF, DOCX, XLSX, CSV, JSON, TXT
              </p>
            </div>
          )}
        </label>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!file || loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition"
      >
        {loading ? 'Uploading...' : 'Upload Document'}
      </button>
    </form>
  );
}
