import { useTripStore } from "./useTripStore";

export const useVehicleStore = () => ({
  selectedVehicle: useTripStore((state) => state.selectedVehicle),
  setSelectedVehicle: useTripStore((state) => state.setSelectedVehicle),
});
