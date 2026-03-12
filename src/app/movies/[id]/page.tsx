'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MovieCard from '@/components/movie/MovieCard';
import { moviesAPI, favoritesAPI } from '@/lib/api';
import { Movie } from '@/types';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import {
  Play, Heart, Star, Clock, Calendar, Globe,
  Film, Users, ArrowLeft, ExternalLink, Award
} from 'lucide-react';
import { clsx } from 'clsx';

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState<Movie[]>([]);
  const [favLoading, setFavLoading] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const { data } = await moviesAPI.getOne(id);
        setMovie(data.data.movie);
        setIsFav(data.data.isFavorite);

        // Fetch related movies
        if (data.data.movie.genres.length > 0) {
          const relatedRes = await moviesAPI.getAll({
            genre: data.data.movie.genres[0],
            limit: 6,
          });
          setRelated(relatedRes.data.data.movies.filter((m: Movie) => m._id !== id));
        }
      } catch {
        router.push('/movies');
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id, router]);

  const handleFavorite = async () => {
    if (!user) { toast.error('Please sign in'); return; }
    setFavLoading(true);
    try {
      const { data } = await favoritesAPI.toggle(id);
      setIsFav(data.isFavorite);
      toast.success(data.message);
    } catch {
      toast.error('Something went wrong');
    } finally {
      setFavLoading(false);
    }
  };

  const getTrailerEmbedUrl = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|watch\?v=)([^&\n?#]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : url;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) return null;

  const hours = Math.floor(movie.duration / 60);
  const mins = movie.duration % 60;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      {/* Backdrop */}
      <div className="relative h-[70vh] min-h-[500px]">
        <Image
          src={movie.backdrop || movie.poster}
          alt={movie.title}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/80 via-transparent to-transparent" />

        {/* Back button */}
        <div className="absolute top-20 left-4 sm:left-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 bg-black/50 backdrop-blur-sm border border-white/10 text-gray-300 hover:text-white rounded-xl transition-all hover:bg-black/70"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="relative -mt-40 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-10">

            {/* Poster */}
            <div className="flex-shrink-0">
              <div className="relative w-56 sm:w-64 mx-auto lg:mx-0 rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10">
                <Image
                  src={movie.poster}
                  alt={movie.title}
                  width={256}
                  height={384}
                  className="w-full object-cover"
                  sizes="256px"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2 py-1 bg-brand-500 text-white text-xs font-bold rounded-lg">
                    {movie.quality}
                  </span>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 pt-4 animate-fade-in">
              {/* Genres */}
              <div className="flex flex-wrap gap-2 mb-4">
                {movie.genres.map(g => (
                  <Link key={g} href={`/movies?genre=${g}`}
                    className="px-3 py-1 bg-white/10 hover:bg-brand-500/20 text-gray-300 hover:text-brand-400 text-sm rounded-xl border border-white/10 hover:border-brand-500/30 transition-all">
                    {g}
                  </Link>
                ))}
                {movie.status === 'trending' && (
                  <span className="px-3 py-1 bg-orange-500/20 text-orange-400 text-sm rounded-xl border border-orange-500/30">
                    🔥 Trending
                  </span>
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight">
                {movie.title}
              </h1>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center gap-1.5 bg-yellow-400/10 px-3 py-1.5 rounded-xl border border-yellow-400/20">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-yellow-400 font-bold text-lg">{movie.rating.toFixed(1)}</span>
                  <span className="text-gray-500 text-sm">/10</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span>{movie.year}</span>
                </div>
                {movie.duration > 0 && (
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>{hours > 0 ? `${hours}h ${mins}m` : `${mins}m`}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-gray-400">
                  <Globe className="w-4 h-4" />
                  <span>{movie.language}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Film className="w-4 h-4" />
                  <span>{movie.views.toLocaleString()} views</span>
                </div>
              </div>

              <p className="text-gray-300 text-lg leading-relaxed mb-8 max-w-2xl">
                {movie.description}
              </p>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-3 mb-8">
                {movie.trailer ? (
                  <button
                    onClick={() => setShowTrailer(true)}
                    className="flex items-center gap-3 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-all shadow-xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-105"
                  >
                    <Play className="w-5 h-5" fill="currentColor" />
                    Watch Trailer
                  </button>
                ) : (
                  <button className="flex items-center gap-3 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-all shadow-xl shadow-brand-500/30">
                    <Play className="w-5 h-5" fill="currentColor" />
                    Watch Now
                  </button>
                )}

                <button
                  onClick={handleFavorite}
                  disabled={favLoading}
                  className={clsx(
                    'flex items-center gap-2 px-6 py-4 rounded-2xl font-semibold transition-all border',
                    isFav
                      ? 'bg-brand-500/20 border-brand-500/50 text-brand-400 hover:bg-brand-500/30'
                      : 'bg-white/10 border-white/10 text-white hover:bg-white/20'
                  )}
                >
                  <Heart className={clsx('w-5 h-5', isFav && 'fill-current')} />
                  {isFav ? 'Saved' : 'Save'}
                </button>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {movie.director && (
                  <div className="p-4 bg-[#141414] rounded-2xl border border-white/5">
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Director</p>
                    <p className="text-white font-medium">{movie.director}</p>
                  </div>
                )}
                <div className="p-4 bg-[#141414] rounded-2xl border border-white/5">
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Country</p>
                  <p className="text-white font-medium">{movie.country}</p>
                </div>
              </div>

              {/* Cast */}
              {movie.cast && movie.cast.length > 0 && (
                <div>
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand-500" /> Cast
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.cast.slice(0, 8).map((c, i) => (
                      <div key={i} className="px-3 py-2 bg-[#141414] border border-white/5 rounded-xl">
                        <p className="text-white text-sm font-medium">{c.name}</p>
                        {c.character && <p className="text-gray-500 text-xs">{c.character}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related movies */}
          {related.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-1 h-8 bg-brand-500 rounded-full" />
                More Like This
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {related.slice(0, 5).map(m => (
                  <MovieCard key={m._id} movie={m} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Trailer modal */}
      {showTrailer && movie.trailer && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowTrailer(false)}
        >
          <div className="w-full max-w-4xl aspect-video rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <iframe
              src={getTrailerEmbedUrl(movie.trailer)}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
