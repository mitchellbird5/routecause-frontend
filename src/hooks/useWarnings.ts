import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";

interface getRouteWarningProps {
  stops: Stops;
  routeValid: boolean;
  loading: boolean;
}

interface getVehicleWarningProps {
  selectedVehicle: Vehicle | undefined;
  stops: Stops;
}

export function getRouteWarning({
  stops,
  routeValid,
  loading,
}: getRouteWarningProps) {

  const shouldShowRouteWarning =
    stops.length >= 2 &&
    stops[0].coords[0] !== 0 &&
    stops[0].coords[1] !== 0 &&
    stops[stops.length - 1].coords[0] !== 0 &&
    stops[stops.length - 1].coords[1] !== 0 &&
    !routeValid &&
    !loading;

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