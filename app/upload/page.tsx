'use client';

import { useRouter } from 'next/navigation';
import UploadForm from '@/components/UploadForm';

export default function UploadPage() {
  const router = useRouter();

  const handleUploadSuccess = (documentId: number, jobId: number) => {
    // Redirect to job detail page
    router.push(`/jobs/${documentId}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Upload Document
        </h1>
        <p className="text-gray-600">
          Select a document to process. Supported formats: PDF, DOCX, XLSX, CSV,
          JSON, TXT
        </p>
      </div>

      <UploadForm onSuccess={handleUploadSuccess} />
    </div>
  );
}
