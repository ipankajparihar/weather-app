export const FRONTEND_ROUTES = {
  AUTH_LOGIN: "/auth/login",
  AUTH_REGISTRATION: "/auth/registration",
  DASHBOARD: "/dashboard",
};

export const SERVICE_CONSTANTS = {
  USER_REGISTRATION: "/auth/registration",
  USER_LOGIN: "/auth/login",
  ADD_CITY: "/profile/cities/add",
  GET_CITIES: "api/profile/cities",
  FAVORITE_CITY: "/profile/cities/favorite",
  LOGOUT: "/auth/logout",
  ASK_AGENT: "/agent/weather",
};

export const NETWORK_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,

  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;
