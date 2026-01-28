import { NETWORK_STATUS } from "@/app/shared/constant";
import axios from "axios";
import { toast } from "react-toastify";

const axiosInstance = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    switch (status) {
      case NETWORK_STATUS.UNAUTHORIZED:
        toast.error("Unauthorized. Please login.");
        break;

      case NETWORK_STATUS.FORBIDDEN:
        toast.error("Access denied.");
        break;

      case NETWORK_STATUS.NOT_FOUND:
        toast.error("Resource not found.");
        break;

      case NETWORK_STATUS.INTERNAL_SERVER_ERROR:
        toast.error("Server error. Try again later.");
        break;

      default:
        toast.error("Something went wrong.");
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
