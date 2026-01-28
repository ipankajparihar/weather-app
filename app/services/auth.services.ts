import axiosInstance from "@/lib/axios";
import { SERVICE_CONSTANTS } from "../shared/constant";

export function registerUser(name: string, email: string, password: string) {
  return axiosInstance.post(SERVICE_CONSTANTS.USER_REGISTRATION, {
    name,
    email,
    password,
  });
}

export function loginUser(email: string, password: string) {
  return axiosInstance.post(SERVICE_CONSTANTS.USER_LOGIN, {
    email,
    password,
  });
}

export const logout = async () => {
  return axiosInstance.post(SERVICE_CONSTANTS.LOGOUT);
};
