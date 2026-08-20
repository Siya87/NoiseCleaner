export type ProcessingMode = 'light' | 'balanced' | 'strong';

export type JobStatus = 'idle' | 'uploading' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface VideoFileMetadata {
  file: File;
  name: string;
  sizeBytes: number;
  durationSeconds?: number;
  hasAudio?: boolean;
}

export interface UploadResponse {
  job_id: string;
  status: string;
  filename: string;
  file_size_bytes: number;
  duration_seconds?: number;
  has_audio: boolean;
  audio_codec?: string;
  message?: string;
}

export interface StatusResponse {
  job_id: string;
  status: JobStatus;
  stage: string;
  stage_description: string;
  progress: number;
  error?: string;
  filename?: string;
  cleaned_filename?: string;
}
