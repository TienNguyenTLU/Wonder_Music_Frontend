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
        if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
            config.headers.delete('Content-Type');
        }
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
    patch: <T = void>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
        axiosClient.patch<T, T>(url, data, config),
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
    updateProfile: (payload: Pick<import('../types').UserProfile, 'email' | 'displayname' | 'bio'>, avatar?: File, background?: File) => {
        const formData = new FormData();
        formData.append('user', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
        if (avatar) formData.append('file', avatar);
        if (background) formData.append('backgroundFile', background);
        return http.put<import('../types').UserProfile>('/api/user/update', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};

export const notificationApi = {
    inbox: (params: { page: number; size: number }) =>
        http.get<import('../types').PageResponse<import('../types').UserNotification>>('/api/notifications/me', { params }),
    unreadCount: () => http.get<{ count: number }>('/api/notifications/me/unread-count'),
    markRead: (id: number) =>
        http.patch<import('../types').UserNotification>(`/api/notifications/me/${id}/read`),
};

export const themeApi = {
    userColors: () => http.get<import('../types').PageResponse<import('../types').ThemeColor>>('/api/config/theme', { params: { page: 0, size: 20 } }),
};

export const songApi = {
    upload: (payload: { title: string; description?: string; releaseDate?: string; genreId: number; isPublic: boolean }, audio: File, cover: File) => {
        const formData = new FormData();
        formData.append('song', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
        formData.append('file', audio);
        formData.append('image', cover);
        return http.post<import('../types').Song>('/api/songs', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    report: (songId: number | string, payload: { reason: import('../types').SongReport['reason']; description?: string }) =>
        http.post<import('../types').SongReport>(`/api/songs/${songId}/reports`, payload),
    rating: (songId: number | string) =>
        http.get<import('../types').SongRating>(`/api/songs/${songId}/rating`),
    rate: (songId: number | string, rating: number) =>
        http.put<import('../types').SongRating>(`/api/songs/${songId}/rating`, { rating }),
};

export const playlistApi = {
    update: (id: import('../types').Id, payload: Pick<import('../types').Playlist, 'name' | 'description' | 'isPublic'>) =>
        http.put<import('../types').Playlist>(`/api/playlists/${id}`, payload),
    delete: (id: import('../types').Id) =>
        http.delete<void>(`/api/playlists/${id}`),
    rating: (id: import('../types').Id) =>
        http.get<import('../types').SongRating>(`/api/playlists/${id}/rating`),
    rate: (id: import('../types').Id, rating: number) =>
        http.put<import('../types').SongRating>(`/api/playlists/${id}/rating`, { rating }),
};

export const albumApi = {
    all: () => http.get<import('../types').Album[]>('/api/albums'),
    rating: (id: import('../types').Id) =>
        http.get<import('../types').SongRating>(`/api/albums/${id}/rating`),
    rate: (id: import('../types').Id, rating: number) =>
        http.put<import('../types').SongRating>(`/api/albums/${id}/rating`, { rating }),
    forArtist: (artistId: import('../types').Id) =>
        http.get<import('../types').Album[]>(`/api/artists/${artistId}/albums`),
    create: (artistId: import('../types').Id, payload: Pick<import('../types').Album, 'title' | 'description' | 'coverUrl' | 'songIds' | 'releaseDate'>) =>
        http.post<import('../types').Album>(`/api/artists/${artistId}/albums`, payload),
    update: (id: import('../types').Id, payload: Pick<import('../types').Album, 'title' | 'description' | 'coverUrl' | 'songIds' | 'releaseDate'>) =>
        http.put<import('../types').Album>(`/api/albums/${id}`, payload),
    release: (id: import('../types').Id, isPublic: boolean) =>
        http.post<import('../types').Album>(`/api/albums/${id}/release`, { isPublic }),
    makePrivate: (id: import('../types').Id) =>
        http.patch<import('../types').Album>(`/api/albums/${id}/privacy`),
    delete: (id: import('../types').Id) =>
        http.delete<void>(`/api/albums/${id}`),
};

export const adminApi = {
    users: (params: { page: number; size: number; sort: "name" | "created"; direction: "asc" | "desc"; role?: string; query?: string }) =>
        http.get<import('../types').PageResponse<import('../types').AdminUser>>('/api/admin/users', { params }),
    userProfile: (id: number) =>
        http.get<import('../types').AdminUser>(`/api/admin/users/${id}`),
    artistRequests: (status: "PENDING" | "APPROVED" | "DECLINED" | "ALL" = "PENDING") =>
        http.get<import('../types').PageResponse<import('../types').ArtistRequest>>('/api/admin/artist-requests', { params: { status, size: 10 } }),
    approveArtistRequest: (id: number) =>
        http.post<import('../types').ArtistRequest>(`/api/admin/artist-requests/${id}/approve`),
    declineArtistRequest: (id: number, reason: string) =>
        http.post<import('../types').ArtistRequest>(`/api/admin/artist-requests/${id}/decline`, { reason }),
    songReviews: (params: { page: number; size: number; status: import('../types').SongReview['status'] | "ALL" }) =>
        http.get<import('../types').PageResponse<import('../types').SongReview>>('/api/admin/songs/reviews', { params }),
    approveSong: (id: number) =>
        http.post<import('../types').SongReview>(`/api/admin/songs/${id}/approve`),
    declineSong: (id: number, payload: { reason: string; note?: string }) =>
        http.post<import('../types').SongReview>(`/api/admin/songs/${id}/decline`, payload),
    songReports: (params: { page: number; size: number; status: import('../types').SongReport['status'] | "ALL" }) =>
        http.get<import('../types').PageResponse<import('../types').SongReport>>('/api/admin/reports/songs', { params }),
    resolveSongReport: (id: number, payload: { status: "RESOLVED" | "DISMISSED"; note?: string }) =>
        http.patch<import('../types').SongReport>(`/api/admin/reports/songs/${id}`, payload),
    dashboard: (days = 7) =>
        http.get<import('../types').AdminDashboard>('/api/admin/dashboard', { params: { days } }),
    banners: (params: { page: number; size: number } = { page: 0, size: 100 }) =>
        http.get<import('../types').PageResponse<import('../types').AdminBanner>>('/api/admin/banners', { params }),
    createBanner: (payload: Pick<import('../types').AdminBanner, 'title' | 'eyebrow' | 'description' | 'buttonLabel' | 'placement' | 'targetUrl' | 'imageUrl' | 'imageFit' | 'imagePosition'>) =>
        http.post<import('../types').AdminBanner>('/api/admin/banners', payload),
    updateBanner: (id: number, payload: Pick<import('../types').AdminBanner, 'title' | 'eyebrow' | 'description' | 'buttonLabel' | 'placement' | 'targetUrl' | 'imageUrl' | 'imageFit' | 'imagePosition'>) =>
        http.put<import('../types').AdminBanner>(`/api/admin/banners/${id}`, payload),
    updateBannerStatus: (id: number, status: import('../types').AdminBanner['status']) =>
        http.patch<import('../types').AdminBanner>(`/api/admin/banners/${id}/status`, undefined, { params: { status } }),
    deleteBanner: (id: number) =>
        http.delete<void>(`/api/admin/banners/${id}`),
    genres: (params: { page: number; size: number } = { page: 0, size: 100 }) =>
        http.get<import('../types').PageResponse<import('../types').Genre>>('/api/genres', { params }),
    createGenre: (payload: { name: string; description: string }) =>
        http.post<import('../types').Genre>('/api/genres', payload),
    updateGenre: (id: import('../types').Id, payload: { name: string; description: string }) =>
        http.put<import('../types').Genre>(`/api/genres/${id}`, payload),
    deleteGenre: (id: import('../types').Id) =>
        http.delete<void>(`/api/genres/${id}`),
    languages: (params: { page: number; size: number } = { page: 0, size: 100 }) =>
        http.get<import('../types').PageResponse<import('../types').SiteLanguage>>('/api/admin/languages', { params }),
    createLanguage: (payload: import('../types').SiteLanguage) =>
        http.post<import('../types').SiteLanguage>('/api/admin/languages', payload),
    updateLanguage: (code: string, payload: import('../types').SiteLanguage) =>
        http.put<import('../types').SiteLanguage>(`/api/admin/languages/${code}`, payload),
    deleteLanguage: (code: string) =>
        http.delete<void>(`/api/admin/languages/${code}`),
    themeColors: (params: { page: number; size: number } = { page: 0, size: 100 }) =>
        http.get<import('../types').PageResponse<import('../types').ThemeColor>>('/api/admin/theme-colors', { params }),
    updateThemeColor: (colorKey: NonNullable<import('../types').ThemeColor['colorKey']>, payload: Pick<import('../types').ThemeColor, 'name' | 'hex'>) =>
        http.put<import('../types').ThemeColor>(`/api/admin/theme-colors/${colorKey}`, payload),
    createThemeColor: (payload: Pick<import('../types').ThemeColor, 'name' | 'hex'>) =>
        http.post<import('../types').ThemeColor>('/api/admin/theme-colors', payload),
    deleteThemeColor: (id: number) =>
        http.delete<void>(`/api/admin/theme-colors/${id}`),
    notifications: (params: { page: number; size: number } = { page: 0, size: 100 }) =>
        http.get<import('../types').PageResponse<import('../types').NotificationCampaign>>('/api/admin/notifications', { params }),
    sendNotification: (payload: Pick<import('../types').NotificationCampaign, 'title' | 'message' | 'audience'>) =>
        http.post<import('../types').NotificationCampaign>('/api/admin/notifications', payload),
    deleteNotification: (id: number) =>
        http.delete<void>(`/api/admin/notifications/${id}`),
    auditLogs: (params: { page: number; size: number }) =>
        http.get<import('../types').PageResponse<import('../types').AdminAuditLog>>('/api/admin/audit-logs', { params }),
    mediaImages: (params: { page: number; size: number }) =>
        http.get<import('../types').PageResponse<import('../types').AdminMediaImage>>('/api/admin/media/images', { params }),
    uploadMediaImage: (file: File, filename: string) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('filename', filename);
        return http.post<import('../types').AdminMediaImage>('/api/admin/media/images', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};
