export interface ApiRateLimit {
  limitFreq: "minute" | "daily";
  timeToResetMs: number;
}