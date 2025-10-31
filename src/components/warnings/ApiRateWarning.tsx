"use client";

interface ApiRateWarningProps {
  freq: "minute" | "daily" | null;
  exceeded: boolean;
  onClose: () => void;
}

export function ApiRateWarning({
  freq,
  exceeded,
  onClose
}: ApiRateWarningProps) {
  if (!exceeded) return null;

  const message =
    freq === "minute"
      ? "You are sending requests too quickly. Please wait a minute."
      : "Daily API limit reached. Please try again tomorrow.";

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
