import { Coordinates } from "./distance.types";
import { ApiRateLimit } from "@/types/api.type";

export type Stop = {
  address: string;
  coords: Coordinates;
};

export type Stops = Stop[];

export type OsrmRoute = Coordinates[];

export type TripResult = { 
  [key: string]: any; 
  route: OsrmRoute;
  rateLimit?: ApiRateLimit;
  snapError?: any;
};
