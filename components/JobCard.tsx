'use client';

import Link from 'next/link';
import type { Document, Job } from '@/lib/types';

interface JobCardProps {
  document: Document;
  job: Job;
}

export default function JobCard({ document, job }: JobCardProps) {
  const getStatusColor = (
    status: 'pending' | 'processing' | 'completed' | 'failed'
  ) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress < 50) return 'bg-red-500';
    if (progress < 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <Link href={`/jobs/${job.id}`}>
      <div className="block border border-gray-200 rounded-lg p-6 hover:shadow-lg transition hover:border-blue-400">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900 truncate">
              {document.filename}
            </h3>
            <p className="text-sm text-gray-600">
              Created: {new Date(document.created_at).toLocaleDateString()}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              job.status
            )}`}
          >
            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Progress</span>
            <span className="font-semibold">{job.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(
                job.progress
              )}`}
              style={{ width: `${job.progress}%` }}
            />
          </div>
        </div>

        {job.error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            Error: {job.error}
          </div>
        )}
      </div>
    </Link>
  );
}
