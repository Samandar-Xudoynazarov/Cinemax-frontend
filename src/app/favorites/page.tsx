'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MovieCard from '@/components/movie/MovieCard';
import MovieSkeleton from '@/components/movie/MovieSkeleton';
import { favoritesAPI } from '@/lib/api';
import { Movie } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { Heart, Film } from 'lucide-react';

export default function FavoritesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    favoritesAPI.getAll()
      .then(({ data }) => setMovies(data.data.movies))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading) return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-brand-500/20 border border-brand-500/30 rounded-2xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-brand-500 fill-current" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">My Favorites</h1>
              <p className="text-gray-500">{movies.length} saved movies</p>
            </div>
          </div>

          {loading ? (
            <MovieSkeleton count={8} />
          ) : movies.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Film className="w-12 h-12 text-gray-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">No favorites yet</h3>
              <p className="text-gray-500 mb-6">Start exploring and save movies you love!</p>
              <button
                onClick={() => router.push('/movies')}
                className="px-6 py-3 bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-all font-medium"
              >
                Browse Movies
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {movies.map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
