import axiosInstance from "@/lib/axios";
import { SERVICE_CONSTANTS } from "../shared/constant";

export function addCityToUserProfile(
  name: string,
  countryCode: string,
  lat: string | null | undefined,
  lon: string | null | undefined,
) {
  return axiosInstance.post(SERVICE_CONSTANTS.ADD_CITY, {
    name,
    countryCode,
    lat,
    lon,
  });
}

export const toggleFavorite = async (cityId: string) => {
  return axiosInstance.post(SERVICE_CONSTANTS.FAVORITE_CITY, {
    cityId,
  });
};

export const askAgent = async (question: string) => {
  return axiosInstance.post(SERVICE_CONSTANTS.ASK_AGENT, { question });
};
