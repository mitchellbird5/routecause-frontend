export interface ApiRateLimit {
  limitFreq: "minute" | "daily";
  timeToResetMs: number;
}

export interface ErrorMessage {
  status: number;
  message: string;
}