type Latitude = number
type Longitude = number

export type Coordinates = [Latitude, Longitude];

export interface AddressCoordinates {
  address: string;
  coordinates: Coordinates
}