export const CONFIG = {
  PORT: 43125,
  WS_PATH: "/events",
  CORS_ORIGIN: "*",
  MAX_FILE_SIZE: 10 * 1024 * 1024 * 1024, // 10GB
} as const;
