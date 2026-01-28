// Types
export interface CityOption {
  name: string;
  countryCode: string;
  lat: string | null | undefined;
  lon: string | null | undefined;
  label: string;
}

export interface StoredCity {
  id: string;
  name: string;
  countryCode: string;
  lat: string;
  lon: string;
  isFavorite: boolean;
  addedAt: string;
}

export interface WeatherData {
  temperature: number;
  windspeed: number;
  conditionCode: number;
}

export type WeatherMap = Record<string, WeatherData>;
