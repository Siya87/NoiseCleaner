import { useState, useRef, useCallback, useEffect } from 'react';
import { api } from '../services/api';
import { JobStatus, ProcessingMode, StatusResponse, MediaType } from '../types';

export function useVideoProcessing() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [fileDuration, setFileDuration] = useState<number | null>(null);
  const [hasAudio, setHasAudio] = useState<boolean | null>(null);
  
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<JobStatus>('idle');
  const [stageDescription, setStageDescription] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [mode, setMode] = useState<ProcessingMode>('balanced');
  const [error, setError] = useState<string | null>(null);
  const [cleanedFilename, setCleanedFilename] = useState<string>('');

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  const selectFile = useCallback((file: File | null) => {
    setSelectedFile(file);
    setError(null);
    setHasAudio(null);
    setFileDuration(null);

    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isAudio = ['wav', 'mp3'].includes(ext);
      const calculatedType: MediaType = isAudio ? 'audio' : 'video';
      setMediaType(calculatedType);

      if (isAudio) {
        setHasAudio(true);
        const url = URL.createObjectURL(file);
        const audio = document.createElement('audio');
        audio.preload = 'metadata';
        const timeoutId = setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 2500);
        audio.onloadedmetadata = () => {
          clearTimeout(timeoutId);
          if (audio.duration && !isNaN(audio.duration)) {
            setFileDuration(audio.duration);
          }
          URL.revokeObjectURL(url);
        };
        audio.onerror = () => {
          clearTimeout(timeoutId);
          URL.revokeObjectURL(url);
        };
        audio.src = url;
      } else {
        // Validate HTML5 video metadata to check audio presence locally before upload
        const url = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.preload = 'metadata';
        const timeoutId = setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 2500);
        video.onloadedmetadata = () => {
          clearTimeout(timeoutId);
          if (video.duration && !isNaN(video.duration)) {
            setFileDuration(video.duration);
          }
          const audioTracks = (video as any).audioTracks;
          if (audioTracks && audioTracks.length > 0) {
            setHasAudio(true);
          } else if (audioTracks && audioTracks.length === 0) {
            setHasAudio(false);
          } else {
            setHasAudio(true);
          }
          URL.revokeObjectURL(url);
        };
        video.onerror = () => {
          clearTimeout(timeoutId);
          URL.revokeObjectURL(url);
        };
        video.src = url;
      }
    }
  }, []);

  const startJob = async () => {
    if (!selectedFile) return;

    try {
      setError(null);
      setStatus('uploading');
      setStageDescription(mediaType === 'audio' ? 'Uploading your audio...' : 'Uploading your video...');
      setProgress(5);

      // 1. Upload file
      const uploadRes = await api.uploadVideo(selectedFile, (event) => {
        if (event.total) {
          const percent = Math.round((event.loaded * 100) / event.total);
          setProgress(Math.min(percent, 25));
        }
      });

      setJobId(uploadRes.job_id);
      setHasAudio(uploadRes.has_audio);
      if (uploadRes.duration_seconds && uploadRes.duration_seconds > 0) {
        setFileDuration(uploadRes.duration_seconds);
      }
      if (uploadRes.media_type) {
        setMediaType(uploadRes.media_type);
      }

      if (!uploadRes.has_audio) {
        setStatus('failed');
        setError('This file does not contain an audio track.');
        return;
      }

      // 2. Start processing backend worker
      setStatus('processing');
      await api.startProcessing(uploadRes.job_id, mode);

      // 3. Poll status endpoint every 1.5s
      let pollErrorCount = 0;
      pollIntervalRef.current = setInterval(async () => {
        try {
          const statusRes: StatusResponse = await api.getStatus(uploadRes.job_id);
          pollErrorCount = 0;
          setStatus(statusRes.status);
          setStageDescription(statusRes.stage_description);
          setProgress(statusRes.progress);
          if (statusRes.media_type) {
            setMediaType(statusRes.media_type);
          }

          if (statusRes.cleaned_filename) {
            setCleanedFilename(statusRes.cleaned_filename);
          }

          if (statusRes.status === 'completed') {
            stopPolling();
          } else if (statusRes.status === 'failed') {
            stopPolling();
            setError(statusRes.error || 'Something went wrong while processing your file.');
          } else if (statusRes.status === 'cancelled') {
            stopPolling();
          }
        } catch (err: any) {
          pollErrorCount++;
          logger_client_err(err);
          if (pollErrorCount >= 6) {
            stopPolling();
            setStatus('failed');
            setError('Lost connection to processing server. Please try again.');
          }
        }
      }, 1500);

    } catch (err: any) {
      stopPolling();
      setStatus('failed');
      let msg = err.response?.data?.detail;
      if (typeof msg !== 'string') {
        if (Array.isArray(msg)) {
          msg = msg.map((m: any) => m.msg || m.detail || String(m)).join(', ');
        } else if (msg && typeof msg === 'object') {
          msg = msg.message || msg.detail || JSON.stringify(msg);
        } else {
          msg = null;
        }
      }
      if (!msg) {
        if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
          msg = 'Connection timed out. The backend server may be waking up from cold start. Please try again in a few seconds.';
        } else if (err.response?.status === 502 || err.response?.status === 503) {
          msg = 'Backend server is currently starting up or unavailable. Please wait a moment and try again.';
        } else {
          msg = 'Failed to upload and process file. Please check your connection.';
        }
      }
      setError(msg);
    }

  };

  const cancelProcessing = async () => {
    if (jobId) {
      try {
        await api.cancelJob(jobId);
      } catch (e) {
        console.error('Cancel error:', e);
      }
    }
    stopPolling();
    setStatus('idle');
    setJobId(null);
    setProgress(0);
  };

  const resetAll = () => {
    stopPolling();
    setSelectedFile(null);
    setJobId(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
    setFileDuration(null);
    setHasAudio(null);
    setCleanedFilename('');
    setMediaType('video');
  };

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  return {
    selectedFile,
    mediaType,
    fileDuration,
    hasAudio,
    jobId,
    status,
    stageDescription,
    progress,
    mode,
    setMode,
    error,
    cleanedFilename,
    selectFile,
    startJob,
    cancelProcessing,
    resetAll,
  };
}

function logger_client_err(err: any) {
  console.warn('Polling status warning:', err);
}
