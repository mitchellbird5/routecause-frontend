import { EmissionEquivalentRow } from "../types/emissions.types";

export const fetchEmissionsComparison = async (
  column: string,
  filter: string,
  emissions: string
): Promise<EmissionEquivalentRow[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/emissions-comparison?column=${column}&filter=${filter}&emissions=${emissions}`);

  if (!res.ok) {
    throw new Error(`Failed to fetch emissions comparison: ${res.statusText}`);
  }

  return res.json();
};
