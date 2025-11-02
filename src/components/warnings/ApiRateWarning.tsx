"use client";
import { useEffect, useState } from "react";

interface ApiRateWarningProps {
  limitFreq?: "minute" | "daily" | null;
  timeToResetMs?: number;
  onClose: () => void;
}

export function ApiRateWarning({
  limitFreq,
  onClose,
  timeToResetMs
}: ApiRateWarningProps) {
  const [timeLeft, setTimeLeft] = useState<string>("00:00:00");

  useEffect(() => {
    if (!timeToResetMs) return;

    const updateCountdown = () => {
      const now = Date.now();
      const diff = timeToResetMs * 1000 - now;

      if (diff <= 0) {
        setTimeLeft("00:00:00");
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      // Format HH:MM:SS
      const formatted = [
        hours.toString().padStart(2, "0"),
        minutes.toString().padStart(2, "0"),
        seconds.toString().padStart(2, "0")
      ].join(":");

      setTimeLeft(formatted);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [timeToResetMs]);

  if (!limitFreq) return null;

  const message =
    limitFreq === "minute"
      ? `Minute API rate limit exceeded. Please wait ${timeLeft} until it resets.`
      : `Daily API rate limit exceeded. Please wait ${timeLeft} until it resets.`;

  return (
    <div className="emission-popup-overlay">
      <div className="emission-popup-card">
        <div className="emission-popup-header">
          <h3 className="emission-popup-title">API Rate Limit Exceeded</h3>
          <button
            className="close-btn emission-popup-close-btn"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="emission-popup-body">
          <p className="emission-popup-description">{message}</p>
        </div>
      </div>
    </div>
  );
}
