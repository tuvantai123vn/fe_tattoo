// API Configuration
// Backend URL: https://be-tattoo.onrender.com
// In development, use localhost with proxy
// In production, use backend URL from environment or default
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? 'https://be-tattoo.onrender.com' : 'http://localhost:5001')

