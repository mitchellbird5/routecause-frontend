import type { NextApiRequest, NextApiResponse } from "next";
import { Vehicle } from "../../types/vehicle.type";

// Minimal in-memory dataset for demo and offline usage
const VEHICLES: Vehicle[] = [
  { id: 1, make: "Toyota", model: "Camry", model_year: "2015", transmission: "Automatic", vehicle_class: "Midsize", fuel_type: "Gasoline", cylinders: 4, engine_size: 2.5, fuel_consumption_city: 9.8, fuel_consumption_hwy: 6.9, fuel_consumption_comb: 8.5, co2_emissions: 199 },
  { id: 2, make: "Toyota", model: "Corolla", model_year: "2015", transmission: "Automatic", vehicle_class: "Compact", fuel_type: "Gasoline", cylinders: 4, engine_size: 1.8, fuel_consumption_city: 8.7, fuel_consumption_hwy: 6.5, fuel_consumption_comb: 7.7, co2_emissions: 178 },
  { id: 3, make: "Honda", model: "Civic", model_year: "2018", transmission: "Manual", vehicle_class: "Compact", fuel_type: "Gasoline", cylinders: 4, engine_size: 2.0, fuel_consumption_city: 8.3, fuel_consumption_hwy: 6.2, fuel_consumption_comb: 7.3, co2_emissions: 170 },
  { id: 4, make: "Ford", model: "F-150", model_year: "2020", transmission: "Automatic", vehicle_class: "Pickup", fuel_type: "Gasoline", cylinders: 6, engine_size: 3.5, fuel_consumption_city: 13.0, fuel_consumption_hwy: 10.0, fuel_consumption_comb: 11.6, co2_emissions: 270 },
  { id: 5, make: "Tesla", model: "Model 3", model_year: "2021", transmission: "Automatic", vehicle_class: "Compact", fuel_type: "Electric", cylinders: 0, engine_size: 0, fuel_consumption_city: 0, fuel_consumption_hwy: 0, fuel_consumption_comb: 0, co2_emissions: 0 }
];

export default function handler(req: NextApiRequest, res: NextApiResponse<Vehicle[] | { error: string }>) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const make = (req.query.make as string | undefined)?.toLowerCase().trim() || "";
  const model = (req.query.model as string | undefined)?.toLowerCase().trim() || "";
  const year = (req.query.year as string | undefined)?.trim() || "";

  const filtered = VEHICLES.filter((v) => {
    const okMake = make ? v.make.toLowerCase().includes(make) : true;
    const okModel = model ? v.model.toLowerCase().includes(model) : true;
    const okYear = year ? v.model_year === year : true;
    return okMake && okModel && okYear;
  });

  res.status(200).json(filtered);
}
