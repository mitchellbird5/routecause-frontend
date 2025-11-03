import { OrsApiRateLimit } from "./api.type";

type Latitude = number
type Longitude = number

export type Coordinates = [Latitude, Longitude];

export interface AddressCoordinates {
  address: string;
  coordinates: Coordinates
  rateLimit?: OrsApiRateLimit
}

export interface ReverseGeocodeResult {
  address: string;
  rateLimit?: OrsApiRateLimit;
}

export interface GeocodeResult {
  coordinates: [number, number];
  rateLimit?: OrsApiRateLimit;
}