import axios from 'axios';

const baseURL =
    (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
    'http://localhost:3000/api/v1';

const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    timeout: 15000,
});

export default api;
