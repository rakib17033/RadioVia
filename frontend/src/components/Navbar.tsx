'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
          active
            ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
            : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
            404
          </span>
          <span className="text-slate-600 text-sm hidden sm:block">/ Project Not Found</span>
        </div>

        <nav className="flex items-center gap-1">
          {navLink('/tasks', 'Tasks')}
          {navLink('/annotate', 'Annotate')}
        </nav>

        <button
          onClick={handleLogout}
          className="text-sm text-slate-400 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-400/10"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
