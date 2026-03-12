'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { moviesAPI } from '@/lib/api';
import { Movie } from '@/types';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MovieCard from '@/components/movie/MovieCard';
import MovieSkeleton from '@/components/movie/MovieSkeleton';
import { Play, Info, ChevronRight, TrendingUp, Sparkles, Clock, Star } from 'lucide-react';

export default function HomePage() {
  const [featured, setFeatured] = useState<Movie[]>([]);
  const [trending, setTrending] = useState<Movie[]>([]);
  const [latest, setLatest] = useState<Movie[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, trendingRes, latestRes] = await Promise.all([
          moviesAPI.getFeatured(),
          moviesAPI.getTrending(),
          moviesAPI.getAll({ limit: 10, sort: '-createdAt' }),
        ]);
        setFeatured(featuredRes.data.data.movies);
        setTrending(trendingRes.data.data.movies);
        setLatest(latestRes.data.data.movies);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Auto-rotate hero
  useEffect(() => {
    if (featured.length > 1) {
      const interval = setInterval(() => {
        setHeroIndex(i => (i + 1) % featured.length);
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [featured.length]);

  const hero = featured[heroIndex];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-end pb-20">
        {/* Background */}
        <div className="absolute inset-0">
          {hero ? (
            <>
              <Image
                src={hero.backdrop || hero.poster}
                alt={hero.title}
                fill
                className="object-cover transition-all duration-1000"
                priority
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0a0a0a]" />
          )}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          {hero && (
            <div className="max-w-2xl animate-slide-up">
              {/* Badges */}
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-brand-500/20 border border-brand-500/40 text-brand-400 text-xs font-semibold rounded-full backdrop-blur-sm">
                  ✦ Featured
                </span>
                <div className="flex items-center gap-1.5 text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-bold">{hero.rating.toFixed(1)}</span>
                </div>
                <span className="text-gray-400 text-sm">{hero.year}</span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-4 leading-tight tracking-tight">
                {hero.title}
              </h1>

              <div className="flex items-center gap-2 mb-4 flex-wrap">
                {hero.genres.slice(0, 3).map(g => (
                  <span key={g} className="px-3 py-1 bg-white/10 backdrop-blur-sm text-gray-300 text-sm rounded-full border border-white/10">
                    {g}
                  </span>
                ))}
                {hero.duration > 0 && (
                  <span className="flex items-center gap-1 text-gray-400 text-sm">
                    <Clock className="w-3.5 h-3.5" />
                    {Math.floor(hero.duration / 60)}h {hero.duration % 60}m
                  </span>
                )}
              </div>

              <p className="text-gray-300 text-lg leading-relaxed mb-8 line-clamp-3">
                {hero.description}
              </p>

              <div className="flex items-center gap-4">
                <Link
                  href={`/movies/${hero._id}`}
                  className="flex items-center gap-3 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-all shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-105"
                >
                  <Play className="w-5 h-5" fill="currentColor" />
                  Watch Now
                </Link>
                <Link
                  href={`/movies/${hero._id}`}
                  className="flex items-center gap-2 px-6 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-2xl transition-all backdrop-blur-sm border border-white/10"
                >
                  <Info className="w-5 h-5" />
                  More Info
                </Link>
              </div>
            </div>
          )}

          {/* Hero dots */}
          {featured.length > 1 && (
            <div className="absolute bottom-0 right-8 flex gap-2">
              {featured.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroIndex(i)}
                  className={`h-1 rounded-full transition-all duration-300 ${i === heroIndex ? 'bg-brand-500 w-8' : 'bg-white/30 w-2'}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Content sections */}
      <div className="relative z-10 bg-[#0a0a0a] -mt-4">
        {/* Trending */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-brand-500 rounded-full" />
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-brand-500" />
                Trending Now
              </h2>
            </div>
            <Link href="/movies?status=trending" className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors">
              See all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <MovieSkeleton count={5} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {trending.slice(0, 10).map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* New Releases */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-brand-500 rounded-full" />
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-brand-500" />
                Latest Movies
              </h2>
            </div>
            <Link href="/movies" className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors">
              See all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <MovieSkeleton count={5} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {latest.map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* CTA Banner */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-500/20 via-brand-600/10 to-transparent border border-brand-500/20 p-10">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 to-transparent" />
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Unlimited Movies</h2>
                <p className="text-gray-400 text-lg">Join CineMax today and explore thousands of movies in HD & 4K quality.</p>
              </div>
              <Link
                href="/auth/register"
                className="flex-shrink-0 px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-all shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-105 whitespace-nowrap"
              >
                Start Watching Free
              </Link>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
