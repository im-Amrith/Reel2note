'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <nav className="border-b border-gray-800/50 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="text-3xl group-hover:scale-110 transition-transform">📚</div>
            <span className="text-xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Reel2Notes
            </span>
          </Link>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-2">
            <Link
              href="/"
              className={`
                px-4 py-2.5 rounded-lg font-medium transition-all text-sm
                ${isActive('/') 
                  ? 'bg-linear-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }
              `}
            >
              <span className="flex items-center space-x-2">
                <span>📱</span>
                <span>Reels</span>
              </span>
            </Link>

            <Link
              href="/youtube"
              className={`
                px-4 py-2.5 rounded-lg font-medium transition-all text-sm
                ${isActive('/youtube') 
                  ? 'bg-linear-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/30' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }
              `}
            >
              <span className="flex items-center space-x-2">
                <span>🎥</span>
                <span>YouTube</span>
              </span>
            </Link>

            <Link
              href="/blog"
              className={`
                px-4 py-2.5 rounded-lg font-medium transition-all text-sm
                ${isActive('/blog') 
                  ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/30' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }
              `}
            >
              <span className="flex items-center space-x-2">
                <span>📝</span>
                <span>Blog Posts</span>
              </span>
            </Link>

            <Link
              href="/pdf"
              className={`
                px-4 py-2.5 rounded-lg font-medium transition-all text-sm
                ${isActive('/pdf') 
                  ? 'bg-linear-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-500/30' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }
              `}
            >
              <span className="flex items-center space-x-2">
                <span>📄</span>
                <span>PDF Notes</span>
              </span>
            </Link>
          </div>

          {/* Optional: Future features dropdown */}
          <div className="flex items-center space-x-4">
            <button
              className="text-gray-400 hover:text-white transition-colors"
              title="More features coming soon"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
