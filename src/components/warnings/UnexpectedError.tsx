"use client";

interface UnexpectedErrorWarningProps {
  onClose: () => void;
}

export function UnexpectedErrorWarning({
  onClose,
}: UnexpectedErrorWarningProps) {

  return (
    <div className="emission-popup-overlay">
      <div className="emission-popup-card">
        <div className="emission-popup-header">
          <h3 className="emission-popup-title">Unexpected Error</h3>
          <button
            className="close-btn emission-popup-close-btn"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="emission-popup-body">
          <p className="emission-popup-description">An unexpected error has occurred.</p>
        </div>
      </div>
    </div>
  );
}
