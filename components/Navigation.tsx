'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">D</span>
          </div>
          <span className="font-bold text-lg text-gray-900">
            Document Processing
          </span>
        </Link>

        <div className="flex gap-6">
          <Link
            href="/"
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isActive('/') && pathname === '/'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/upload"
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isActive('/upload')
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Upload
          </Link>
        </div>
      </div>
    </nav>
  );
}
