import axios from "axios";
import { getAccessToken } from '@/lib/auth.ts'

const backendApi = axios.create({
    baseURL: 'http://2306165660-be-hafizmuh.site/api',
    timeout: 10000,
    validateStatus: () => true,
});

backendApi.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default backendApi;