export type ProcessingMode = 'light' | 'balanced' | 'strong';

export type JobStatus = 'idle' | 'uploading' | 'processing' | 'completed' | 'failed' | 'cancelled';

export type MediaType = 'video' | 'audio';

export interface VideoFileMetadata {
  file: File;
  name: string;
  sizeBytes: number;
  durationSeconds?: number;
  hasAudio?: boolean;
  mediaType?: MediaType;
}

export interface UploadResponse {
  job_id: string;
  status: string;
  filename: string;
  file_size_bytes: number;
  duration_seconds?: number;
  has_audio: boolean;
  has_video?: boolean;
  media_type?: MediaType;
  audio_codec?: string;
  message?: string;
}

export interface StatusResponse {
  job_id: string;
  status: JobStatus;
  stage: string;
  stage_description: string;
  progress: number;
  media_type?: MediaType;
  has_video?: boolean;
  error?: string;
  filename?: string;
  cleaned_filename?: string;
}

