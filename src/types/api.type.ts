export interface OrsApiRateLimit {
  limitFreq: "minute" | "daily";
  timeToResetMs: number;
}