import { ApiRateLimit } from "./error.types";

export type Latitude = number
export type Longitude = number

export type Coordinates = {
  latitude: Latitude;
  longitude: Longitude;
};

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
  coordinates: Coordinates;
  rateLimit?: ApiRateLimit;
}