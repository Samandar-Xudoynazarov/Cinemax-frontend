export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Movie {
  _id: string;
  title: string;
  slug: string;
  description: string;
  poster: string;
  backdrop: string;
  trailer?: string;
  year: number;
  duration: number;
  rating: number;
  imdbRating: number;
  genres: string[];
  language: string;
  country: string;
  director: string;
  cast: { name: string; character: string; photo?: string }[];
  status: 'released' | 'upcoming' | 'trending';
  featured: boolean;
  views: number;
  quality: 'SD' | 'HD' | 'FHD' | '4K';
  isActive: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}
