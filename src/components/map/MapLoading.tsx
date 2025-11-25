interface MapLoadingProps {
  loading: boolean;
}

export default function MapLoading({
  loading
} : MapLoadingProps) {
  if (!loading) return;
  return (
    <>
      {loading && (
        <div className="map-loading-overlay">
          <div className="map-spinner" aria-label="Map Section Spinner"></div>
          <p className="text-black !important text-center">
            This can sometimes take a few minutes...
          </p>
        </div>
      )}
    </>
  )
}