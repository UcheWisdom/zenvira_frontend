'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { LayoutDashboard, CalendarDays, User, Star, BedDouble, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/user/rooms', label: 'Explore Rooms', icon: BedDouble },
  { href: '/user/bookings', label: 'My Bookings', icon: CalendarDays },
  { href: '/user/reviews', label: 'My Reviews', icon: Star },
  { href: '/user/profile', label: 'Profile', icon: User },
];

export function UserLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/auth/login');
    if (!loading && user && ['ADMIN', 'SUPER_ADMIN'].includes(user.role)) router.replace('/admin/dashboard');
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-amber-700 border-t-transparent animate-spin" />
      </div>
    );
  }

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-stone-100">
        <Link href="/" className="font-display text-xl font-bold text-stone-900">
          Zen<span className="text-amber-700">vira</span>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-stone-100">
        <button
          onClick={() => { logout(); router.push('/'); }}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-stone-600 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-stone-50">
      {/* Sidebar desktop */}
      <aside className="hidden lg:block w-64 bg-white border-r border-stone-200 fixed inset-y-0">
        <Sidebar />
      </aside>

      {/* Sidebar mobile */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-stone-200">
            <Sidebar />
          </aside>
        </>
      )}

      {/* Main */}
      <div className="flex-1 lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-md hover:bg-stone-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-amber-700 text-white flex items-center justify-center text-sm font-semibold">
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <span className="hidden md:block text-sm font-medium text-stone-700">
                {user.firstName} {user.lastName}
              </span>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8 max-w-6xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
