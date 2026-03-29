import type {
  Document,
  Job,
  Result,
  UploadResponse,
  ProgressUpdate,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// API Client Functions

export async function uploadDocument(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  return response.json();
}

export async function getDocument(documentId: number): Promise<Document> {
  const response = await fetch(`${API_URL}/documents/${documentId}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch document: ${response.statusText}`);
  }

  return response.json();
}

export async function getAllDocuments(): Promise<Document[]> {
  const response = await fetch(`${API_URL}/documents`);

  if (!response.ok) {
    throw new Error(`Failed to fetch documents: ${response.statusText}`);
  }

  return response.json();
}

export async function getJob(jobId: number): Promise<Job> {
  const response = await fetch(`${API_URL}/jobs/${jobId}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch job: ${response.statusText}`);
  }

  return response.json();
}

export async function getJobProgress(
  jobId: number,
  onProgress: (update: ProgressUpdate) => void
): Promise<void> {
  console.log('[Progress Tracker] Starting progress tracking for job:', jobId);
  
  // Fallback polling - check every 500ms
  let isComplete = false;
  const pollInterval = setInterval(async () => {
    try {
      const job = await getJob(jobId);
      console.log('[Progress Tracker] Job status:', job);
      
      onProgress({
        status: job.status,
        progress: job.progress
      });
      
      if (job.status === 'completed' || job.status === 'failed' || job.progress >= 100) {
        isComplete = true;
      }
    } catch (error) {
      console.error('[Progress Tracker] Poll error:', error);
    }
  }, 500);
  
  // Also try SSE connection
  try {
    const eventSource = new EventSource(`${process.env.NEXT_PUBLIC_API_URL}/progress/${jobId}`);
    console.log('[Progress Tracker] SSE connection opened');

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('[Progress Tracker] SSE message received:', data);
        onProgress(data);
      } catch (error) {
        console.error('[Progress Tracker] Failed to parse SSE message:', error);
      }
    };

    eventSource.onerror = () => {
      // SSE errors are expected when connection closes - polling fallback handles this
      console.log('[Progress Tracker] SSE connection closed (normal) - using polling fallback');
      eventSource.close();
    };

    // Stop polling once SSE connects or when job is complete
    const sseCleanup = setInterval(() => {
      if (isComplete) {
        clearInterval(pollInterval);
        clearInterval(sseCleanup);
        eventSource.close();
      }
    }, 1000);
  } catch (error) {
    console.error('[Progress Tracker] SSE connection failed:', error);
  }

  // Promise resolves when job completes (via polling)
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      if (isComplete) {
        clearInterval(pollInterval);
        clearInterval(checkInterval);
        resolve();
      }
    }, 500);
    
    // Safety timeout - stop after 10 minutes
    setTimeout(() => {
      clearInterval(pollInterval);
      clearInterval(checkInterval);
      resolve();
    }, 600000);
  });
}

export async function getResult(documentId: number): Promise<Result> {
  const response = await fetch(`${API_URL}/documents/${documentId}/result`);

  if (!response.ok) {
    throw new Error(`Failed to fetch result: ${response.statusText}`);
  }

  return response.json();
}

export async function updateResult(
  documentId: number,
  data: Partial<Result>
): Promise<Result> {
  const response = await fetch(`${API_URL}/documents/${documentId}/result`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Failed to update result: ${response.statusText}`);
  }

  const body = await response.json();
  // Backend returns nested structure: {message, result}
  return body.result || body;
}

export async function finalizeResult(documentId: number): Promise<Result> {
  const response = await fetch(
    `${API_URL}/documents/${documentId}/result/finalize`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to finalize result: ${response.statusText} - ${errorText}`);
  }

  return response.json();
}

export async function exportResultJSON(documentId: number): Promise<Blob> {
  console.log('[API] Exporting JSON for document:', documentId);
  const url = `${API_URL}/export/json/${documentId}`;
  console.log('[API] Export URL:', url);
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[API] Export error:', response.status, errorText);
    throw new Error(`Export failed: ${response.status} ${response.statusText}`);
  }

  const blob = await response.blob();
  console.log('[API] Export successful, blob size:', blob.size);
  return blob;
}

export async function exportResultCSV(documentId: number): Promise<Blob> {
  console.log('[API] Exporting CSV for document:', documentId);
  const url = `${API_URL}/export/csv/${documentId}`;
  console.log('[API] Export URL:', url);
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[API] Export error:', response.status, errorText);
    throw new Error(`Export failed: ${response.status} ${response.statusText}`);
  }

  const blob = await response.blob();
  console.log('[API] Export successful, blob size:', blob.size);
  return blob;
}

export async function retryJob(jobId: number): Promise<Job> {
  const response = await fetch(`${API_URL}/retry/${jobId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to retry job: ${response.statusText}`);
  }

  return response.json();
}
