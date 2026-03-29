// TypeScript types for document processing API

export interface Document {
  id: number;
  filename: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  file_path: string;
  created_at: string;
}

export interface Job {
  id: number;
  document_id: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
  created_at: string;
}

export interface Result {
  id: number;
  document_id: number;
  title: string;
  category: string;
  summary: string;
  keywords: string[];
  finalized: boolean;
  created_at: string;
  updated_at: string;
}

export interface UploadResponse {
  document_id: number;
  job_id: number;
  filename: string;
}

export interface ProgressUpdate {
  status: string;
  progress: number;
}

export interface ExportResponse {
  filename: string;
  content_type: string;
}
