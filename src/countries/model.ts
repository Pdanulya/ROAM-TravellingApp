export type Country = {
  id: string;
  iso2Code: string;
  name: string;
  capitalCity: string;
  region: { id: string; value: string };
  longitude: string;
  latitude: string;
  incomeLevel: { value: string };
};
export function parseCountries(data: unknown): Country[] {
  if (!Array.isArray(data) || !Array.isArray(data[1]))
    throw new Error("Invalid country response");
  return data[1]
    .filter((item: Country) => item.region.id !== "NA" && item.name && item.id)
    .sort((a: Country, b: Country) => a.name.localeCompare(b.name));
}
export function matches(country: Country, query: string) {
  const term = query.trim().toLowerCase();
  return [country.name, country.capitalCity, country.region.value].some(
    (value) => value?.toLowerCase().includes(term),
  );
}
