export type Latitude = number
export type Longitude = number

export type Coordinates = {
  latitude: Latitude;
  longitude: Longitude;
};

export interface AddressCoordinates {
  address: string;
  coordinates: Coordinates
}

export interface ReverseGeocodeResult {
  address: string;
}

export interface GeocodeResult {
  coordinates: Coordinates;
}