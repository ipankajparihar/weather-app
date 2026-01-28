"use server";

import { City } from "country-state-city";

// 1. Cache the cities in memory (Server-side only)
// This runs once when the server starts, making searches instant.
const allCities = City.getAllCities().map((city) => ({
  name: city.name,
  countryCode: city.countryCode,
  stateCode: city.stateCode,
  lat: city.latitude,
  lon: city.longitude,
  label: `${city.name}, ${city.countryCode}`, // e.g. "Paris, FR"
}));

// 2. Search Function
export async function searchCities(query: string) {
  if (!query || query.length < 2) return [];

  const lowerQuery = query.toLowerCase();

  // Return top 50 matches to keep it fast
  return allCities
    .filter((city) => city.name.toLowerCase().startsWith(lowerQuery))
    .slice(0, 20);
}
