"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { CloudSun, Droplets, Heart, Loader2, MapPin, Wind } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { searchCities } from "@/actions/cities-dropdown";
import { useDebounce } from "@/hooks/debounce";
import {
  addCityToUserProfile,
  askAgent,
  toggleFavorite,
} from "../services/dashboard.services";
import {
  CityOption,
  StoredCity,
  WeatherData,
  WeatherMap,
} from "@/types/dashboard";
import { FRONTEND_ROUTES, SERVICE_CONSTANTS } from "../shared/constant";
import { logout } from "../services/auth.services";
import { useRouter } from "next/navigation";
import { fi } from "zod/v4/locales";

export default function Dashboard() {
  const router = useRouter();
  const [cities, setCities] = useState<StoredCity[]>([]);
  const [weatherByCity, setWeatherByCity] = useState<WeatherMap>({});
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 500);
  const [results, setResults] = useState<CityOption[]>([]);
  const [selectedCity, setSelectedCity] = useState<CityOption | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewWeather, setPreviewWeather] = useState<WeatherData | null>(
    null,
  );
  const [previewLoading, setPreviewLoading] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    async function loadSavedCities() {
      const res = await fetch(SERVICE_CONSTANTS.GET_CITIES);
      if (!res.ok) return;

      const data = await res.json();
      setCities(data.cities);
    }

    loadSavedCities();
  }, []);

  useEffect(() => {
    async function fetchWeather() {
      if (!cities.length) {
        setWeatherByCity({});
        return;
      }
      const entries = await Promise.all(
        cities.map(async (city) => {
          const res = await axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`,
          );

          const current = res.data.current_weather;

          return [
            city.id,
            {
              temperature: current.temperature,
              windspeed: current.windspeed,
              conditionCode: current.weathercode,
            },
          ] as const;
        }),
      );

      setWeatherByCity(Object.fromEntries(entries));
    }
    fetchWeather();
  }, [cities]);

  useEffect(() => {
    async function performSearch() {
      if (debouncedQuery.length < 2) {
        setResults([]);
        setIsOpen(false);
        return;
      }
      setLoading(true);
      const matches = await searchCities(debouncedQuery);
      setResults(matches);
      setIsOpen(true);
      setLoading(false);
    }

    performSearch();
  }, [debouncedQuery]);

  const handleAddCity = async () => {
    try {
      setAddLoading(true);
      if (!selectedCity) return;

      const res = await addCityToUserProfile(
        selectedCity.name,
        selectedCity.countryCode,
        selectedCity.lat,
        selectedCity.lon,
      );

      if (!res?.data?.cities) return;

      const updatedCities = res.data.cities;
      const newlyAddedCity = updatedCities[updatedCities.length - 1];
      setCities(updatedCities);
      setWeatherByCity((prev) => ({
        ...prev,
        [newlyAddedCity.id]: previewWeather,
      }));

      setSelectedCity(null);
      setPreviewWeather(null);
      setQuery("");
    } catch (error) {
    } finally {
      setAddLoading(false);
    }
  };

  const fetchPreviewWeather = async (city: CityOption) => {
    if (!city.lat || !city.lon) return;

    try {
      setPreviewLoading(true);

      const res = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`,
      );

      const current = res.data.current_weather;

      setPreviewWeather({
        temperature: current.temperature,
        windspeed: current.windspeed,
        conditionCode: current.weathercode,
      });
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getWeatherDescription = (code: number) => {
    if (code === 0) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 67) return "Rain";
    if (code <= 77) return "Snow";
    return "Variable";
  };

  const handleFavorite = async (cityId: string) => {
    const res = await toggleFavorite(cityId);
    if (!res) return;
    setCities(
      cities.map((c) => {
        if (c.id === cityId) {
          return { ...c, isFavorite: !c.isFavorite };
        }
        return c;
      }),
    );
  };

  const handleLogout = async () => {
    await logout();
    router.push(FRONTEND_ROUTES.AUTH_LOGIN);
  };

  const handleAskAgent = async () => {
    if (!question) return;
    setAsking(true);
    try {
      const res = askAgent(question);

      const data = await res.json();
      setAnswer(data.answer);
      setAsking(false);
    } catch (error) {
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 text-black">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div className="p-3 rounded-xl bg-blue-600 text-white">
            <CloudSun />
          </div>
          <h1 className="text-3xl font-bold">Weather Dashboard</h1>
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>

        {/* SEARCH */}
        <div className="relative max-w-lg" ref={wrapperRef}>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city..."
            className="pl-12 h-14"
          />
          <MapPin className="absolute left-4 top-4 text-slate-400" />
          {loading && (
            <Loader2 className="absolute right-4 top-4 animate-spin" />
          )}

          {isOpen && results.length > 0 && (
            <div className="absolute w-full bg-white shadow-lg mt-2 rounded-lg max-h-[50vh] overflow-y-auto">
              {results.map((city) => (
                <div
                  key={city.label}
                  className="p-4 hover:bg-blue-50 cursor-pointer"
                  onClick={() => {
                    setSelectedCity(city);
                    setQuery(city.label);
                    setIsOpen(false);
                    fetchPreviewWeather(city);
                  }}
                >
                  <p className="font-medium">{city.name}</p>
                  <p className="text-xs text-slate-400">{city.countryCode}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SELECTED CITY */}
        {selectedCity && (
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold">{selectedCity.name}</p>
                  <p className="text-sm text-slate-500">
                    {selectedCity.countryCode}
                  </p>
                </div>
                <Button
                  onClick={handleAddCity}
                  disabled={!previewWeather || addLoading}
                  className="cursor-pointer"
                >
                  {addLoading ? (
                    <Loader2 className="animate-spin text-white" />
                  ) : (
                    "Add"
                  )}
                </Button>
              </div>

              {previewLoading ? (
                <p className="text-center">Loading weather...</p>
              ) : previewWeather ? (
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold">
                      {previewWeather.temperature}°
                    </p>
                    <p className="text-sm">Temp</p>
                  </div>
                  <div>
                    <Wind className="mx-auto" />
                    <p>{previewWeather.windspeed} km/h</p>
                  </div>
                  <div>
                    <Droplets className="mx-auto" />
                    <p>{getWeatherDescription(previewWeather.conditionCode)}</p>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}

        {/* agent pending feature */}
        {/* <Card>
          <CardContent className="space-y-4 p-6">
            <Input
              placeholder="Ask about your weather..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button onClick={handleAskAgent} disabled={asking}>
              {asking ? "Thinking..." : "Ask AI"}
            </Button>

            {answer && (
              <div className="bg-slate-100 p-4 rounded-lg">
                <p>{answer}</p>
              </div>
            )}
          </CardContent>
        </Card> */}

        {/* DASHBOARD */}
        <div className="grid md:grid-cols-2 gap-6 max-h-[80vh] overflow-y-auto">
          {cities.map((city) => {
            const weather = weatherByCity[city.id];

            return (
              <Card key={city.id}>
                <div className="flex justify-between bg-blue-600 text-white p-4">
                  <h2 className="font-bold">{city.name}</h2>
                  <Heart
                    onClick={() => handleFavorite(city.id)}
                    className={`cursor-pointer ${
                      city.isFavorite ? "fill-red-500 text-red-500" : ""
                    }`}
                  />
                </div>

                <CardContent className="grid grid-cols-3 gap-4 p-6">
                  {!weather ? (
                    <p className="col-span-3 text-center">Loading...</p>
                  ) : (
                    <>
                      <div className="text-center">
                        <p className="text-3xl font-bold">
                          {weather.temperature}°
                        </p>
                        <p className="text-sm">Temp</p>
                      </div>

                      <div className="text-center">
                        <Wind className="mx-auto" />
                        <p>{weather.windspeed} km/h</p>
                      </div>

                      <div className="text-center">
                        <Droplets className="mx-auto" />
                        <p>{getWeatherDescription(weather.conditionCode)}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
