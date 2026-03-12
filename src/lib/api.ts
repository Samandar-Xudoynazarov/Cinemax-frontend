import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach access token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  me: () => api.get('/auth/me'),
};

// Movies
export const moviesAPI = {
  getAll: (params?: Record<string, string | number>) =>
    api.get('/movies', { params }),
  getOne: (id: string) => api.get(`/movies/${id}`),
  getTrending: () => api.get('/movies/trending'),
  getFeatured: () => api.get('/movies/featured'),
  getGenres: () => api.get('/movies/genres'),
};

// Favorites
export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  toggle: (movieId: string) => api.post(`/favorites/${movieId}/toggle`),
};

// Users
export const usersAPI = {
  updateProfile: (data: { name?: string; avatar?: string }) =>
    api.put('/users/me', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/users/me/password', data),
};

// Admin
export const adminAPI = {
  getMovies: (params?: Record<string, string | number>) =>
    api.get('/admin/movies', { params }),
  createMovie: (data: Record<string, unknown>) =>
    api.post('/admin/movies', data),
  updateMovie: (id: string, data: Record<string, unknown>) =>
    api.put(`/admin/movies/${id}`, data),
  deleteMovie: (id: string) => api.delete(`/admin/movies/${id}`),
  getUsers: () => api.get('/admin/users'),
};
