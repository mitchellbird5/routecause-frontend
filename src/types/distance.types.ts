import { ApiRateLimit } from "./api.type";

type Latitude = number
type Longitude = number

export type Coordinates = [Latitude, Longitude];

export interface AddressCoordinates {
  address: string;
  coordinates: Coordinates
  rateLimit?: ApiRateLimit
}

export interface ReverseGeocodeResult {
  address: string;
  rateLimit?: ApiRateLimit;
}

export interface GeocodeResult {
  coordinates: [number, number];
  rateLimit?: ApiRateLimit;
}