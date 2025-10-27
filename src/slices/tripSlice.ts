import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";
import { TripStore } from "@/stores/useTripStore";

export interface TripSlice {
  tripResult: any | null;
  loading: boolean;
  emissionsLoaded: Record<string, boolean>;
  setEmissionsLoaded: (
    val: Record<string, boolean> | ((prev: Record<string, boolean>) => Record<string, boolean>)
  ) => void;
  setLoading: (loading: boolean) => void;
  planTripIfValid: (stops: Stops, vehicle?: Vehicle) => void;
  clearTrip: () => void;
  setPlanTrip: (fn: (stops: Stops, vehicle: Vehicle) => void) => void;
  planTripFn?: (stops: Stops, vehicle: Vehicle) => void;
}

export const createTripSlice = (
  set: (partial: Partial<TripSlice> | ((state: TripSlice) => Partial<TripSlice>)) => void,
  get: () => TripStore
): TripSlice => {

  return {
    tripResult: null,
    loading: false,
    emissionsLoaded: { Food: false, Travel: false, Appliance: false },
    planTripFn: undefined,

    setEmissionsLoaded: (val) => {
      if (typeof val === "function") {
        set((state) => ({ emissionsLoaded: val(state.emissionsLoaded) }));
      } else {
        set({ emissionsLoaded: val });
      }
    },

    setLoading: (loading) => set({ loading }),

    planTripIfValid: async (stops, vehicle) => {
    const { planTripFn } = get();
    if (!vehicle || !planTripFn) return;

    const allValid = stops.every((s) => s.coords[0] !== 0 && s.coords[1] !== 0);
    if (!allValid) return;

    set({ loading: true });
    try {
      await planTripFn(stops, vehicle);
    } catch (err) {
      console.error("Trip planning failed:", err);
    } finally {
      set({ loading: false });
    }
  },


    clearTrip: () => {
      set({
        tripResult: null,
        loading: false,
        emissionsLoaded: { Food: false, Travel: false, Appliance: false },
      });
    },

    setPlanTrip: (fn) => {
      set({ planTripFn: fn });
    },
  };
};
