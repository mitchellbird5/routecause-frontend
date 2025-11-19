export interface ApiRateLimit {
  limitFreq: "minute" | "daily";
  timeToResetMs: number;
}

export interface ErrorMessage {
  error: string;
  message: string;
}