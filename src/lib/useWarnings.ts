import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";

interface getRouteWarningProps {
  stops: Stops;
  routeValid: boolean;
  tripLoading: boolean;
}

interface getVehicleWarningProps {
  selectedVehicle: Vehicle | undefined;
  stops: Stops;
}

export function getRouteWarning({
  stops,
  routeValid,
  tripLoading,
}: getRouteWarningProps) {

  const shouldShowRouteWarning =
    stops.length >= 2 &&
    stops[0].coords.latitude !== 0 &&
    stops[0].coords.longitude !== 0 &&
    stops[stops.length - 1].coords.latitude !== 0 &&
    stops[stops.length - 1].coords.longitude !== 0 &&
    !routeValid &&
    !tripLoading;

  return shouldShowRouteWarning

};

export function getVehicleWarning({
  selectedVehicle,
  stops
}: getVehicleWarningProps) {
  const shouldShowVehicleWarning =
    !selectedVehicle &&
    stops.filter((s) => s.address.trim() !== "").length > 1;

  return shouldShowVehicleWarning
}