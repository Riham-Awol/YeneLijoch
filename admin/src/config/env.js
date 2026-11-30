/* Vite exposes only variables prefixed with VITE_. Never put secrets here: they ship to the browser. */
export const config = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1').replace(/\/$/, ''),
  appName: 'Little Ethiopia Admin',
};
