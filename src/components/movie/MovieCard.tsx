'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Star, Clock, Play, Heart } from 'lucide-react';
import { Movie } from '@/types';
import { clsx } from 'clsx';
import { useState } from 'react';
import { favoritesAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

interface Props {
  movie: Movie;
  size?: 'sm' | 'md' | 'lg';
}

export default function MovieCard({ movie, size = 'md' }: Props) {
  const { user } = useAuth();
  const [isFav, setIsFav] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please sign in to save favorites'); return; }
    setFavLoading(true);
    try {
      const { data } = await favoritesAPI.toggle(movie._id);
      setIsFav(data.isFavorite);
      toast.success(data.message);
    } catch {
      toast.error('Something went wrong');
    } finally {
      setFavLoading(false);
    }
  };

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <Link href={`/movies/${movie._id}`} className="group block">
      <div className={clsx(
        'relative bg-[#141414] rounded-2xl overflow-hidden border border-white/5',
        'transition-all duration-300 group-hover:border-white/20 group-hover:shadow-2xl group-hover:shadow-black/50',
        'group-hover:-translate-y-1'
      )}>
        {/* Poster */}
        <div className={clsx(
          'relative overflow-hidden',
          size === 'sm' ? 'aspect-[2/3]' : size === 'lg' ? 'aspect-[16/10]' : 'aspect-[2/3]'
        )}>
          <Image
            src={movie.poster}
            alt={movie.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 50vw, 25vw"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="w-14 h-14 rounded-full bg-brand-500/90 backdrop-blur-sm flex items-center justify-center shadow-2xl shadow-brand-500/50 transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
            </div>
          </div>

          {/* Quality badge */}
          <div className="absolute top-2 left-2">
            <span className="px-2 py-0.5 bg-brand-500 text-white text-xs font-bold rounded-md">
              {movie.quality}
            </span>
          </div>

          {/* Favorite button */}
          <button
            onClick={handleFavorite}
            disabled={favLoading}
            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-black/70"
          >
            <Heart className={clsx('w-4 h-4 transition-colors', isFav ? 'fill-brand-500 text-brand-500' : 'text-white')} />
          </button>

          {/* Status badge */}
          {movie.status === 'trending' && (
            <div className="absolute bottom-2 left-2">
              <span className="px-2 py-0.5 bg-orange-500/90 text-white text-xs font-semibold rounded-md backdrop-blur-sm">
                🔥 Trending
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className={clsx(
            'font-semibold text-white leading-tight line-clamp-2 group-hover:text-brand-400 transition-colors',
            size === 'sm' ? 'text-sm' : 'text-base'
          )}>
            {movie.title}
          </h3>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1 text-yellow-400">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="text-xs font-medium">{movie.rating.toFixed(1)}</span>
            </div>
            <span className="text-xs text-gray-500">{movie.year}</span>
            {movie.duration > 0 && (
              <div className="flex items-center gap-1 text-gray-500">
                <Clock className="w-3 h-3" />
                <span className="text-xs">{formatDuration(movie.duration)}</span>
              </div>
            )}
          </div>
          {movie.genres.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {movie.genres.slice(0, 2).map(g => (
                <span key={g} className="px-1.5 py-0.5 bg-white/5 text-gray-400 text-xs rounded-md">
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
