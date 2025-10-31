type Latitude = number
type Longitude = number

export type Coordinates = [Latitude, Longitude];

export interface AddressCoordinates {
  address: string;
  coordinates: Coordinates
  rateLimited?: "minute" | "daily"
}

export interface ReverseGeocodeResult {
  address: string;
  rateLimited?: "minute" | "daily";
}

export interface GeocodeResult {
  coordinates: [number, number];
  rateLimited?: "minute" | "daily";
}