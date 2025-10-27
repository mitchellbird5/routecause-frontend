import { useTripStore } from "./useTripStore";

export const useStopsStore = () => ({
  stops: useTripStore((state) => state.stops),
  updateStop: useTripStore((state) => state.updateStop),
  addStop: useTripStore((state) => state.addStop),
  removeStop: useTripStore((state) => state.removeStop),
  clearStop: useTripStore((state) => state.clearStop),
  reorderStops: useTripStore((state) => state.reorderStops),
  clearTripInputs: useTripStore((state) => state.clearTripInputs),
});
