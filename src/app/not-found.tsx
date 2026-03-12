import Link from 'next/link';
import { Film, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto animate-fade-in">
        <div className="text-9xl font-black text-gradient mb-6">404</div>
        <div className="w-16 h-16 bg-brand-500/20 border border-brand-500/30 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Film className="w-8 h-8 text-brand-500" />
        </div>
        <h1 className="text-3xl font-black text-white mb-3">Page Not Found</h1>
        <p className="text-gray-500 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/"
            className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-xl transition-all shadow-lg shadow-brand-500/20">
            <Home className="w-4 h-4" /> Go Home
          </Link>
          <Link href="/movies"
            className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/15 text-white font-medium rounded-xl transition-all border border-white/10">
            <Search className="w-4 h-4" /> Browse Movies
          </Link>
        </div>
      </div>
    </div>
  );
}
