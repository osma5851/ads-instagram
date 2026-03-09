export type BackgroundMode = "original" | "solid" | "remove";

export interface BackgroundSettings {
  mode: BackgroundMode;
  color: string; // hex color for "solid" mode
}

export interface SlideData {
  imageFile: File | null;
  caption: string;
  previewUrl?: string;
}

export interface GenerateReelRequest {
  images: File[];
  captions: string[];
}

export interface GenerateReelResponse {
  videoId: string;
  duration: number;
}

export interface ReelProgress {
  stage: "uploading" | "processing" | "assembling" | "encoding" | "done" | "error";
  percent: number;
  message: string;
}

export interface InstagramAuthState {
  isAuthenticated: boolean;
  userId?: string;
  accessToken?: string;
}

export interface PublishResult {
  success: boolean;
  mediaId?: string;
  error?: string;
}
