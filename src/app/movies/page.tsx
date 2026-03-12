'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MovieCard from '@/components/movie/MovieCard';
import MovieSkeleton from '@/components/movie/MovieSkeleton';
import { moviesAPI } from '@/lib/api';
import { Movie, Pagination } from '@/types';
import { Search, Filter, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { clsx } from 'clsx';

const SORT_OPTIONS = [
  { value: '-rating', label: 'Top Rated' },
  { value: '-createdAt', label: 'Newest' },
  { value: '-views', label: 'Most Watched' },
  { value: 'year', label: 'Oldest First' },
  { value: '-year', label: 'Newest Year' },
];

export default function MoviesPage() {
  const searchParams = useSearchParams();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genre') || '');
  const [selectedSort, setSelectedSort] = useState('-rating');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');
  const [page, setPage] = useState(1);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 20, sort: selectedSort };
      if (search) params.search = search;
      if (selectedGenre) params.genre = selectedGenre;
      if (selectedStatus) params.status = selectedStatus;

      const { data } = await moviesAPI.getAll(params);
      setMovies(data.data.movies);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedGenre, selectedSort, selectedStatus]);

  useEffect(() => { fetchMovies(); }, [fetchMovies]);

  useEffect(() => {
    moviesAPI.getGenres().then(({ data }) => setGenres(data.data.genres));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMovies();
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedGenre('');
    setSelectedStatus('');
    setSelectedSort('-rating');
    setPage(1);
  };

  const hasFilters = search || selectedGenre || selectedStatus || selectedSort !== '-rating';

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-black text-white mb-2">
              {selectedStatus === 'trending' ? '🔥 Trending Movies' :
               selectedStatus === 'upcoming' ? '✨ New Releases' :
               selectedGenre ? `${selectedGenre} Movies` :
               search ? `Search: "${search}"` : 'All Movies'}
            </h1>
            {pagination && (
              <p className="text-gray-500">{pagination.total} movies found</p>
            )}
          </div>

          {/* Filters */}
          <div className="bg-[#141414] border border-white/5 rounded-2xl p-4 mb-8 space-y-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search movies..."
                className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500/50 transition-all"
              />
            </form>

            <div className="flex flex-wrap gap-3">
              {/* Genre filter */}
              <div className="flex-1 min-w-40">
                <select
                  value={selectedGenre}
                  onChange={e => { setSelectedGenre(e.target.value); setPage(1); }}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500/50 transition-all"
                >
                  <option value="">All Genres</option>
                  {genres.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              {/* Status filter */}
              <div className="flex-1 min-w-36">
                <select
                  value={selectedStatus}
                  onChange={e => { setSelectedStatus(e.target.value); setPage(1); }}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500/50 transition-all"
                >
                  <option value="">All Status</option>
                  <option value="trending">Trending</option>
                  <option value="released">Released</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>

              {/* Sort */}
              <div className="flex-1 min-w-40">
                <select
                  value={selectedSort}
                  onChange={e => { setSelectedSort(e.target.value); setPage(1); }}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500/50 transition-all"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-4 py-2.5 bg-brand-500/10 border border-brand-500/30 text-brand-400 hover:bg-brand-500/20 rounded-xl text-sm transition-all"
                >
                  <X className="w-4 h-4" /> Clear
                </button>
              )}
            </div>

            {/* Genre chips */}
            <div className="flex flex-wrap gap-2">
              {genres.slice(0, 12).map(g => (
                <button
                  key={g}
                  onClick={() => { setSelectedGenre(selectedGenre === g ? '' : g); setPage(1); }}
                  className={clsx(
                    'px-3 py-1.5 text-xs font-medium rounded-xl border transition-all',
                    selectedGenre === g
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/30'
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <MovieSkeleton count={20} />
          ) : movies.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🎬</div>
              <h3 className="text-xl font-bold text-white mb-2">No movies found</h3>
              <p className="text-gray-500">Try adjusting your filters or search terms</p>
              <button onClick={clearFilters} className="mt-4 px-6 py-2.5 bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-all">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {movies.map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {Array.from({ length: Math.min(7, pagination.pages) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={clsx(
                      'w-10 h-10 rounded-xl text-sm font-medium transition-all',
                      page === p
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                        : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                    )}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
