import { Stops } from "@/types/trip.types";
import { Coordinates } from "@/types/distance.types";
import { fetchGeocode } from "@/services/geocodeService";

export interface StopsSlice {
  stops: Stops;
  updateStop: (index: number, address: string, coords?: Coordinates) => Promise<void>;
  addStop: () => void;
  removeStop: (index: number) => void;
  clearStop: (index: number) => void;
  reorderStops: (oldIndex: number, newIndex: number) => void;
  clearTripInputs: () => void;
}

export const createStopsSlice = (set: any, get: any): StopsSlice => ({
  stops: [
    { address: "", coords: [0, 0] },
    { address: "", coords: [0, 0] },
  ],

  updateStop: async (index, address, coords) => {
    set((state: { stops: Stops }) => {
      const newStops = [...state.stops];
      newStops[index] = { ...newStops[index], address };
      if (coords) newStops[index].coords = coords;
      return { stops: newStops };
    });

    if (!coords && address) {
      try {
        const newCoords = await fetchGeocode(address);
        set((state: { stops: Stops }) => {
          const newStops = [...state.stops];
          newStops[index] = { address, coords: newCoords };
          return { stops: newStops };
        });
      } catch (err) {
        console.error("Geocode failed", err);
      }
    }
  },

  addStop: () =>
    set((state: { stops: Stops }) => {
      const newStops = [...state.stops];
      newStops.splice(newStops.length - 1, 0, { address: "", coords: [0, 0] });
      return { stops: newStops };
    }),

  removeStop: (index: number) =>
    set((state: { stops: Stops }) => {
      if (state.stops.length <= 2) {
        alert("Start and End point required.");
        return state;
      }
      return { stops: state.stops.filter((_, i) => i !== index) };
    }),

  clearStop: (index: number) =>
    set((state: { stops: Stops }) => {
      const newStops = [...state.stops];
      newStops[index] = { address: "", coords: [0, 0] };
      return { stops: newStops };
    }),

  reorderStops: (oldIndex: number, newIndex: number) =>
    set((state: { stops: Stops }) => {
      const newStops = [...state.stops];
      const [moved] = newStops.splice(oldIndex, 1);
      newStops.splice(newIndex, 0, moved);
      return { stops: newStops };
    }),

  clearTripInputs: () =>
    set({
      stops: [
        { address: "", coords: [0, 0] },
        { address: "", coords: [0, 0] },
      ],
    }),
});
