export interface FileUpload {
  file: File;
  previewUrl: string;
  base64?: string;
  mimeType: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  ANALYZING_MOTION = 'ANALYZING_MOTION',
  GENERATING_VIDEO = 'GENERATING_VIDEO',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface GenerationResult {
  videoUri?: string;
  videoUrl?: string; // Signed/Keyed URL for playback
  promptUsed: string;
}

export interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
