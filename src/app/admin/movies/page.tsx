'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/lib/api';
import { Movie } from '@/types';
import toast from 'react-hot-toast';
import {
  Plus, Edit2, Trash2, Search, Loader2, X, Save,
  Film, Shield, ChevronLeft, ChevronRight
} from 'lucide-react';
import { clsx } from 'clsx';

const EMPTY_FORM = {
  title: '', description: '', poster: '', backdrop: '', trailer: '',
  year: new Date().getFullYear(), duration: 120, rating: 7.0,
  genres: '', director: '', language: 'English', country: 'USA',
  status: 'released', featured: false, quality: 'HD',
};

export default function AdminMoviesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [modal, setModal] = useState<null | 'create' | 'edit'>(null);
  const [editMovie, setEditMovie] = useState<Movie | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user) router.push('/auth/login');
      else if (user.role !== 'admin') router.push('/');
    }
  }, [user, authLoading, router]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 15 };
      if (search) params.search = search;
      const { data } = await adminAPI.getMovies(params);
      setMovies(data.data.movies);
      setTotal(data.data.pagination.total);
    } catch { toast.error('Failed to load movies'); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.role === 'admin') fetchMovies(); }, [page, user]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditMovie(null);
    setModal('create');
  };

  const openEdit = (m: Movie) => {
    setForm({
      title: m.title, description: m.description, poster: m.poster,
      backdrop: m.backdrop || '', trailer: m.trailer || '',
      year: m.year, duration: m.duration, rating: m.rating,
      genres: m.genres.join(', '), director: m.director || '',
      language: m.language, country: m.country, status: m.status,
      featured: m.featured, quality: m.quality,
    });
    setEditMovie(m);
    setModal('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        genres: form.genres.split(',').map(g => g.trim()).filter(Boolean),
        year: Number(form.year),
        duration: Number(form.duration),
        rating: Number(form.rating),
      };
      if (modal === 'create') {
        await adminAPI.createMovie(payload);
        toast.success('Movie created!');
      } else if (editMovie) {
        await adminAPI.updateMovie(editMovie._id, payload);
        toast.success('Movie updated!');
      }
      setModal(null);
      fetchMovies();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminAPI.deleteMovie(id);
      toast.success('Movie deleted');
      fetchMovies();
    } catch { toast.error('Delete failed'); }
    finally { setDeleteId(null); }
  };

  if (authLoading || !user) return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-500/20 border border-brand-500/30 rounded-2xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-brand-500" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white">Admin Panel</h1>
                <p className="text-gray-500">{total} total movies</p>
              </div>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-5 py-3 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-xl transition-all shadow-lg shadow-brand-500/20"
            >
              <Plus className="w-5 h-5" /> Add Movie
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchMovies()}
              placeholder="Search movies..."
              className="w-full pl-11 pr-4 py-3 bg-[#141414] border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500/50 transition-all"
            />
          </div>

          {/* Table */}
          <div className="bg-[#141414] border border-white/5 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Movie</th>
                    <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Year</th>
                    <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rating</th>
                    <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Quality</th>
                    <th className="text-right px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i}>
                        {[1,2,3,4,5,6].map(j => (
                          <td key={j} className="px-4 py-4">
                            <div className="h-5 skeleton rounded-lg" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : movies.map(movie => (
                    <tr key={movie._id} className="hover:bg-white/2 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                            {movie.poster && (
                              <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm line-clamp-1">{movie.title}</p>
                            <p className="text-gray-500 text-xs">{movie.director}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-gray-400 text-sm">{movie.year}</td>
                      <td className="px-4 py-4">
                        <span className="text-yellow-400 font-medium text-sm">⭐ {movie.rating}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx('px-2 py-1 rounded-lg text-xs font-medium', {
                          'bg-orange-500/20 text-orange-400': movie.status === 'trending',
                          'bg-green-500/20 text-green-400': movie.status === 'released',
                          'bg-blue-500/20 text-blue-400': movie.status === 'upcoming',
                        })}>
                          {movie.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="px-2 py-1 bg-brand-500/20 text-brand-400 rounded-lg text-xs font-medium">
                          {movie.quality}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEdit(movie)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteId(movie._id)}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > 15 && (
              <div className="flex items-center justify-between px-4 py-4 border-t border-white/5">
                <p className="text-gray-500 text-sm">Showing {movies.length} of {total}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white disabled:opacity-30 transition-all">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setPage(p => p + 1)} disabled={movies.length < 15}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white disabled:opacity-30 transition-all">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Movie form modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#141414] border border-white/10 rounded-3xl shadow-2xl my-4">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-brand-500" />
                {modal === 'create' ? 'Add New Movie' : 'Edit Movie'}
              </h2>
              <button onClick={() => setModal(null)} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'title', label: 'Title', required: true },
                  { key: 'director', label: 'Director' },
                  { key: 'poster', label: 'Poster URL', required: true },
                  { key: 'backdrop', label: 'Backdrop URL' },
                  { key: 'trailer', label: 'Trailer URL (YouTube)' },
                  { key: 'genres', label: 'Genres (comma-separated)' },
                  { key: 'year', label: 'Year', type: 'number' },
                  { key: 'duration', label: 'Duration (minutes)', type: 'number' },
                  { key: 'rating', label: 'Rating (0-10)', type: 'number' },
                  { key: 'language', label: 'Language' },
                  { key: 'country', label: 'Country' },
                ].map(({ key, label, type = 'text', required }) => (
                  <div key={key} className={key === 'poster' || key === 'trailer' ? 'sm:col-span-2' : ''}>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
                    <input
                      type={type}
                      required={required}
                      value={String(form[key as keyof typeof form])}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      step={key === 'rating' ? '0.1' : '1'}
                      min={key === 'rating' ? '0' : key === 'year' ? '1900' : '0'}
                      max={key === 'rating' ? '10' : undefined}
                      className="w-full px-3 py-2.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500/60 transition-all"
                    />
                  </div>
                ))}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500/60 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                  >
                    <option value="released">Released</option>
                    <option value="trending">Trending</option>
                    <option value="upcoming">Upcoming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Quality</label>
                  <select
                    value={form.quality}
                    onChange={e => setForm(f => ({ ...f, quality: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                  >
                    {['SD', 'HD', 'FHD', '4K'].map(q => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Featured</label>
                  <label className="flex items-center gap-3 cursor-pointer mt-2">
                    <div
                      onClick={() => setForm(f => ({ ...f, featured: !f.featured }))}
                      className={clsx(
                        'w-11 h-6 rounded-full transition-all relative',
                        form.featured ? 'bg-brand-500' : 'bg-white/10'
                      )}
                    >
                      <div className={clsx(
                        'absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all',
                        form.featured ? 'left-6' : 'left-1'
                      )} />
                    </div>
                    <span className="text-sm text-gray-400">{form.featured ? 'Yes' : 'No'}</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 py-3 bg-white/5 border border-white/10 text-gray-400 rounded-xl hover:bg-white/10 transition-all text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-medium rounded-xl transition-all text-sm">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {modal === 'create' ? 'Create Movie' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-xl font-bold text-white mb-2">Delete Movie?</h3>
            <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-3 bg-white/5 border border-white/10 text-gray-400 rounded-xl hover:bg-white/10 transition-all text-sm">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all text-sm font-medium">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
