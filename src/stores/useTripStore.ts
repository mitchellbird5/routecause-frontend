// store/useTripStore.ts
import { create } from "zustand";
import { StopsSlice, createStopsSlice } from "../slices/stopsSlice";
import { VehicleSlice, createVehicleSlice } from "../slices/vehicleSlice";
import { MapSlice, createMapSlice } from "../slices/mapSlice";
import { TripSlice, createTripSlice } from "../slices/tripSlice";

export type TripStore = StopsSlice & VehicleSlice & MapSlice & TripSlice;

export const useTripStore = create<TripStore>((set, get) => ({
  ...createStopsSlice(set, get),
  ...createVehicleSlice(set),
  ...createMapSlice(set),
  ...createTripSlice(set, get),
}));
