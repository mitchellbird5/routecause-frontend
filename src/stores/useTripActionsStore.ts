import { useTripStore } from "./useTripStore";

export const useTripActionsStore = () => ({
  tripResult: useTripStore((state) => state.tripResult),
  loading: useTripStore((state) => state.loading),
  setLoading: useTripStore((state) => state.setLoading),
  emissionsLoaded: useTripStore((state) => state.emissionsLoaded),
  setEmissionsLoaded: useTripStore((state) => state.setEmissionsLoaded),
  planTripIfValid: useTripStore((state) => state.planTripIfValid),
  clearTrip: useTripStore((state) => state.clearTrip),
});
