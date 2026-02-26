export interface FileMetadata {
  id: string;
  user_id: string;
  file_url: string;
  file_type: 'image' | 'video' | 'document' | 'audio' | string;
  name: string;
  description?: string;
  tags?: string[];
  topics?: string[];
  embedding?: number[];
  processing_status?: 'uploading' | 'analyzing' | 'ready' | 'failed';
  created_at: string;
  size?: number;
}

export type { FileMetadata as File };

// AI Analysis Response Type
export interface AIAnalysisResult {
  short_description: string;
  tags: string[];
  topics: string[];
}

// Upload API Response Types
export interface UploadSuccessResponse {
  success: true;
  file: FileMetadata;
  message: string;
}

export interface UploadErrorResponse {
  success: false;
  error: string;
}

export type UploadResponse = UploadSuccessResponse | UploadErrorResponse;
