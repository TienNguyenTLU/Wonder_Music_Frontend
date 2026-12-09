import axios, { type AxiosRequestConfig } from 'axios';

export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8080';

const axiosClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// --- INTERCEPTOR 1: attach the JWT before every request ---
axiosClient.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken');
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// --- INTERCEPTOR 2: unwrap responses and handle expired sessions ---
axiosClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const status = error.response?.status;
        const requestUrl: string = error.config?.url || '';
        const isAuthRequest = requestUrl.includes('/auth/');

        // Only redirect when an authenticated request fails. A failed login
        // must stay on the page so the form can display the error message.
        if (
            status === 401 &&
            !isAuthRequest &&
            typeof window !== 'undefined' &&
            window.location.pathname !== '/login'
        ) {
            localStorage.removeItem('accessToken');
            // `replace` drops the expired page from history; the lint rule only
            // targets `location.href`/`location.assign` relative navigations.
            window.location.replace('/login');
        }
        return Promise.reject(error);
    }
);

/**
 * Typed helpers around the axios instance.
 *
 * The response interceptor already returns `response.data`, but axios' own
 * typings still describe an `AxiosResponse`. Passing `T` as both the body and
 * result generic (`get<T, T>`) makes the runtime behaviour match the types.
 */
export const http = {
    get: <T>(url: string, config?: AxiosRequestConfig) =>
        axiosClient.get<T, T>(url, config),
    post: <T = void>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
        axiosClient.post<T, T>(url, data, config),
    put: <T = void>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
        axiosClient.put<T, T>(url, data, config),
    delete: <T = void>(url: string, config?: AxiosRequestConfig) =>
        axiosClient.delete<T, T>(url, config),
};

export default axiosClient;

export const authApi = {
    login: (username: string, password: string) =>
        http.post<{ token?: string; accessToken?: string }>('/auth/login', { username, password }),
    register: (payload: { username: string; displayname?: string; email: string; password: string }) =>
        http.post('/auth/register', payload),
};

export const userApi = {
    me: () => http.get<import('../types').UserProfile>('/api/user/me'),
};
