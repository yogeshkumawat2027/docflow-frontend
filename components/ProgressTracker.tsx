'use client';

import { useEffect, useState } from 'react';
import { getJobProgress } from '@/lib/api';
import type { ProgressUpdate } from '@/lib/types';

interface ProgressTrackerProps {
  jobId: number;
  onComplete?: () => void;
}

export default function ProgressTracker({
  jobId,
  onComplete,
}: ProgressTrackerProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('pending');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    console.log('[ProgressTracker] Component mounted with jobId:', jobId);
    
    if (!jobId) {
      console.error('[ProgressTracker] No jobId provided!');
      return;
    }
    
    const startTracking = async () => {
      try {
        console.log('[ProgressTracker] Starting progress tracking');
        await getJobProgress(jobId, (update: ProgressUpdate) => {
          console.log('[ProgressTracker] Progress update received:', update);
          setProgress(update.progress);
          setStatus(update.status);

          if (update.progress >= 100 || update.status === 'job_completed') {
            console.log('[ProgressTracker] Job complete');
            setIsComplete(true);
            onComplete?.();
          }
        });
      } catch (error) {
        console.error('[ProgressTracker] Progress tracking error:', error);
      }
    };

    startTracking();
  }, [jobId, onComplete]);

  const getStatusDisplay = () => {
    const statusMap: Record<string, string> = {
      parsing_started: 'Reading file...',
      parsing_completed: 'File parsed',
      extraction_started: 'Extracting data...',
      extraction_completed: 'Data extracted',
      job_completed: 'Processing complete!',
      job_failed: 'Processing failed',
    };
    return statusMap[status] || 'Processing...';
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">
            {getStatusDisplay()}
          </span>
          <span className="text-sm font-semibold text-gray-900">
            {progress}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${
              isComplete ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {isComplete && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          ✓ Document processing complete! Check the results below.
        </div>
      )}
    </div>
  );
}
