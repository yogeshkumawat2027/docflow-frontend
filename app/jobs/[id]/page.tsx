'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { getDocument, getResult, finalizeResult, retryJob } from '@/lib/api';
import ProgressTracker from '@/components/ProgressTracker';
import DocumentDetail from '@/components/DocumentDetail';
import EditForm from '@/components/EditForm';
import type { Document, Result } from '@/lib/types';

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const documentId = parseInt(id);
  const [document, setDocument] = useState<Document | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [jobId, setJobId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('[JobDetail] Loading data for document:', documentId);
        
        // Load document
        const doc = await getDocument(documentId);
        console.log('[JobDetail] Document loaded:', doc);
        setDocument(doc);

        // Get the job ID for this document
        try {
          const jobUrl = `${process.env.NEXT_PUBLIC_API_URL}/jobs/by-document/${documentId}`;
          console.log('[JobDetail] Fetching job from:', jobUrl);
          
          const jobResponse = await fetch(jobUrl);
          console.log('[JobDetail] Job response status:', jobResponse.status);
          
          if (jobResponse.ok) {
            const jobData = await jobResponse.json();
            console.log('[JobDetail] Job data received:', jobData);
            setJobId(jobData.job_id);
          } else {
            console.error('[JobDetail] Job fetch failed:', jobResponse.statusText);
          }
        } catch (jobErr) {
          console.error('[JobDetail] Exception fetching job ID:', jobErr);
        }

        // Load result
        try {
          const res = await getResult(documentId);
          console.log('[JobDetail] Result loaded:', res);
          setResult(res);
        } catch (err) {
          // Result might not be ready yet
          console.log('[JobDetail] Result not available yet:', err);
        }
      } catch (err) {
        console.error('[JobDetail] Error loading data:', err);
        setError(
          err instanceof Error ? err.message : 'Failed to load document'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [documentId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
        <Link
          href="/"
          className="mt-4 inline-block text-blue-600 hover:text-blue-700"
        >
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <p className="text-gray-600">Document not found</p>
        <Link
          href="/"
          className="mt-4 inline-block text-blue-600 hover:text-blue-700"
        >
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const handleProgressComplete = async () => {
    try {
      console.log('[JobDetail] Job complete, reloading result');
      const res = await getResult(documentId);
      setResult(res);
    } catch (err) {
      console.error('[JobDetail] Failed to reload result:', err);
    }
  };

  const handleFinalize = async () => {
    if (
      !confirm(
        'Are you sure you want to finalize this document? You will not be able to edit it afterwards.'
      )
    ) {
      return;
    }

    try {
      console.log('[JobDetail] Finalizing document:', documentId);
      const res = await finalizeResult(documentId);
      console.log('[JobDetail] Document finalized:', res);
      setResult(res);
      setIsEditing(false);
    } catch (err) {
      console.error('[JobDetail] Failed to finalize:', err);
      alert(`Failed to finalize: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleEditSave = (updated: Result) => {
    console.log('[JobDetail] Result saved:', updated);
    setResult(updated);
    setIsEditing(false);
  };

  const handleRetry = async () => {
    try {
      // Get the job id from document (you might need to adjust this)
      // For now, we'll just reload the page
      window.location.reload();
    } catch (err) {
      console.error('Failed to retry:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link href="/" className="text-blue-600 hover:text-blue-700 mb-6 inline-block">
        ← Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {document.filename}
        </h1>
        <p className="text-gray-600">
          Created: {new Date(document.created_at).toLocaleString()}
        </p>
      </div>

      {/* Progress Section */}
      {document.status === 'processing' && jobId && (
        <div className="mb-8 bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Processing Progress
          </h2>
          <ProgressTracker
            jobId={jobId}
            onComplete={handleProgressComplete}
          />
        </div>
      )}

      {document.status === 'failed' && (
        <div className="mb-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            Processing failed. Please check the error and try again.
          </div>
          <button
            onClick={handleRetry}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
          >
            Retry Processing
          </button>
        </div>
      )}

      {/* Result Section */}
      {result && !isEditing && (
        <div className="space-y-6">
          <DocumentDetail
            result={result}
            onEdit={() => setIsEditing(true)}
            onFinalize={handleFinalize}
          />
        </div>
      )}

      {/* Edit Form */}
      {result && isEditing && (
        <EditForm
          result={result}
          onSave={handleEditSave}
          onCancel={() => setIsEditing(false)}
        />
      )}

      {/* No result yet */}
      {!result && document.status !== 'processing' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
          <p className="text-gray-600 mb-4">Result not available</p>
          <button
            onClick={handleRetry}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
          >
            Reload
          </button>
        </div>
      )}
    </div>
  );
}
