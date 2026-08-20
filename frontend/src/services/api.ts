import axios from 'axios';
import { UploadResponse, StatusResponse, ProcessingMode } from '../types';

const envApiUrl = import.meta.env.VITE_API_URL;
const API_BASE = envApiUrl
  ? `${envApiUrl.replace(/\/$/, '')}/api`
  : '/api';


export const api = {
  async getHealth() {
    const res = await axios.get(`${API_BASE}/health`);
    return res.data;
  },

  async uploadVideo(file: File, onUploadProgress?: (progressEvent: any) => void): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await axios.post<UploadResponse>(`${API_BASE}/videos/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return res.data;
  },

  async startProcessing(jobId: string, mode: ProcessingMode) {
    const res = await axios.post(`${API_BASE}/videos/${jobId}/process`, { mode });
    return res.data;
  },

  async getStatus(jobId: string): Promise<StatusResponse> {
    const res = await axios.get<StatusResponse>(`${API_BASE}/videos/${jobId}/status`);
    return res.data;
  },

  async cancelJob(jobId: string) {
    const res = await axios.post(`${API_BASE}/videos/${jobId}/cancel`);
    return res.data;
  },

  getDownloadUrl(jobId: string) {
    return `${API_BASE}/videos/${jobId}/download`;
  },

  getOriginalVideoStreamUrl(jobId: string) {
    return `${API_BASE}/videos/${jobId}/stream/original`;
  },

  getCleanedVideoStreamUrl(jobId: string) {
    return `${API_BASE}/videos/${jobId}/stream/cleaned`;
  }
};
