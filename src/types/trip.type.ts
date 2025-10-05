export type Coordinate = [number, number];

export type Stop = {
  address: string;
  coords: Coordinate;
};

export type Stops = Stop[];

export type OsrmRoute = Coordinate[];

export type TripResult = { [key: string]: any; route?: OsrmRoute };
