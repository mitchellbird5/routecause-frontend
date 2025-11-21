import { Coordinates } from "./distance.types";
import { ApiRateLimit } from "@/types/error.types";
import { ErrorMessage } from "@/types/error.types";

export type Stop = {
  address: string;
  coords: Coordinates;
};

export type Stops = Stop[];

export type OsrmRoute = Coordinates[];

export type TripResult = { 
  hours: number;
  minutes: number;
  distance_km: number;
  route: OsrmRoute;
  rateLimit?: ApiRateLimit;
  error?: ErrorMessage;
};
