import Link from 'next/link';
import { Film, Github, Twitter, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <Film className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">
                <span className="text-white">Cine</span>
                <span className="text-brand-500">Max</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Your premium movie streaming platform. Discover and watch the best movies.
            </p>
            <div className="flex items-center gap-3 mt-4">
              {[Twitter, Instagram, Github].map((Icon, i) => (
                <button key={i} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-all">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {[
            {
              title: 'Browse', links: [
                { label: 'Home', href: '/' },
                { label: 'Movies', href: '/movies' },
                { label: 'Trending', href: '/movies?status=trending' },
                { label: 'New Releases', href: '/movies?status=upcoming' },
              ]
            },
            {
              title: 'Genres', links: [
                { label: 'Action', href: '/movies?genre=Action' },
                { label: 'Drama', href: '/movies?genre=Drama' },
                { label: 'Sci-Fi', href: '/movies?genre=Sci-Fi' },
                { label: 'Thriller', href: '/movies?genre=Thriller' },
              ]
            },
            {
              title: 'Account', links: [
                { label: 'Sign In', href: '/auth/login' },
                { label: 'Register', href: '/auth/register' },
                { label: 'Profile', href: '/profile' },
                { label: 'Favorites', href: '/favorites' },
              ]
            },
          ].map(section => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-white mb-4">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map(link => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-gray-500 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-sm">© 2024 CineMax. All rights reserved.</p>
          <p className="text-gray-600 text-sm">Built with Next.js & Express.js</p>
        </div>
      </div>
    </footer>
  );
}
