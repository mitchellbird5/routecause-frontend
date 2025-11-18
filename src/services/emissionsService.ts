import { EmissionEquivalentRow } from "../types/emissions.types";

export const fetchEmissionsComparison = async (
  column: string,
  filter: string,
  emissions: number[]
): Promise<EmissionEquivalentRow[]> => {

  const queryString = `column=${encodeURIComponent(column)}&filter=${encodeURIComponent(filter)}&emissions=${emissions.join(",")}`;
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/emissions-comparison?${queryString}`);

  if (!res.ok) {
    return [
      {
        label: "",
        category: "",
        emission_equivalent_value: [0],
        emission_equivalent_unit: "",
        description: "",
        source: "",
        equivalent_description: "",
      }
    ]
  }

  return res.json();
};
