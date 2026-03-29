'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAllDocuments } from '@/lib/api';
import type { Document } from '@/lib/types';

export default function Dashboard() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const docs = await getAllDocuments();
        setDocuments(docs);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load documents'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <p className="text-gray-600">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Documents Dashboard
        </h1>
        <p className="text-gray-600">
          Track your document processing jobs and view results
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {documents.length === 0 ? (
        <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
          <p className="text-gray-600 mb-4">No documents yet</p>
          <Link
            href="/upload"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
          >
            Upload Your First Document
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <Link
              key={doc.id}
              href={`/jobs/${doc.id}`}
              className="block border border-gray-200 rounded-lg p-6 hover:shadow-lg transition hover:border-blue-400"
            >
              <h3 className="font-semibold text-lg text-gray-900 truncate">
                {doc.filename}
              </h3>
              <p className="text-sm text-gray-600">
                Created: {new Date(doc.created_at).toLocaleDateString()}
              </p>
              <div className="mt-4">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    doc.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : doc.status === 'processing'
                      ? 'bg-blue-100 text-blue-800'
                      : doc.status === 'failed'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
