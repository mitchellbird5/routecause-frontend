interface MapWarningProps {
  message: string
}

export default function MapWarning({message}: MapWarningProps) {
  return (
    <div className="map-warnings">
      <div className="route-warning">{message}</div>
    </div>
  );
};