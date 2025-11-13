import { EmissionEquivalentRow } from "../types/emissions.types";

export const fetchEmissionsComparison = async (
  column: string,
  filter: string,
  emissions: string
): Promise<EmissionEquivalentRow[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/emissions-comparison?column=${column}&filter=${filter}&emissions=${emissions}`);

  if (!res.ok) {
    return [
      {
        label: "",
        category: "",
        emission_equivalent_value: 0,
        emission_equivalent_unit: "",
        description: "",
        source: "",
        equivalent_description: "",
      }
    ]
  }

  return res.json();
};
