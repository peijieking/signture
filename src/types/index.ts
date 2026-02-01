export interface Point {
  x: number;
  y: number;
  timestamp: number;
  pressure?: number;
}

export interface SignatureData {
  points: Point[];
  duration: number;
  strokeCount: number;
  totalDistance: number;
}

export interface VerificationResult {
  success: boolean;
  matchScore: number;
  threshold: number;
  mode: VerificationMode;
  message: string;
}

export type VerificationMode = 'dynamic' | 'static' | 'hybrid';

export interface VerificationRecord {
  id?: string;
  time: string;
  passed: boolean;
  matchScore?: number;
}

export interface ToastType {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title?: string;
}

export interface SignatureFeatures {
  strokeSpeed: string;
  strokePressure: string;
  strokeOrder: string;
  signDuration: string;
}
