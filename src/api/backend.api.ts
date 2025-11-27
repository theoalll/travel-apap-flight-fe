import axios from "axios";
import { getAccessToken } from '@/lib/auth.ts'

const backendApi = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:8080',
    timeout: 10000,
    validateStatus: () => true,
});

backendApi.interceptors.request.use((config) => {
    // Add Token (Bearer)
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Header API-KEY
    config.headers['API-KEY'] = import.meta.env.VITE_API_KEY || 'piIs314159';

    return config;
});

export default backendApi;