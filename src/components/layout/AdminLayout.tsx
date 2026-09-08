'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { LayoutDashboard, BedDouble, CalendarDays, CalendarRange, Users, ShieldCheck, FileBarChart, LogOut, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/rooms', label: 'Rooms', icon: BedDouble },
  { href: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  { href: '/admin/calendar', label: 'Calendar', icon: CalendarRange },
  { href: '/admin/guests', label: 'Guests', icon: Users },
];

const SUPER_ADMIN_NAV = [
  { href: '/admin/administrators', label: 'Administrators', icon: ShieldCheck },
  { href: '/admin/reports', label: 'Reports', icon: FileBarChart },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (!loading && !user) router.replace('/auth/login');
    if (!loading && user && !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) router.replace('/user/dashboard');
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
      <div className="px-6 py-5 border-b border-stone-800">
        <Link href="/" className="font-display text-xl font-bold text-white">
          Zen<span className="text-amber-400">vira</span>
          <span className="ml-2 text-xs font-sans font-normal text-stone-400">
            {isSuperAdmin ? 'Super Admin' : 'Admin'}
          </span>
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
              'text-stone-400 hover:bg-stone-800 hover:text-white',
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
        {isSuperAdmin && (
          <>
            <div className="pt-3 mt-3 border-t border-stone-800 px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Super Admin
            </div>
            {SUPER_ADMIN_NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  'text-stone-400 hover:bg-stone-800 hover:text-white',
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </>
        )}
      </nav>
      <div className="p-4 border-t border-stone-800">
        <button
          onClick={() => { logout(); router.push('/'); }}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-stone-400 hover:bg-stone-800 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-stone-100">
      <aside className="hidden lg:block w-64 bg-stone-900 fixed inset-y-0">
        <Sidebar />
      </aside>

      {sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-stone-900">
            <Sidebar />
          </aside>
        </>
      )}

      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-md hover:bg-stone-100">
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
              {isSuperAdmin && (
                <Badge variant="warning" className="hidden md:inline-flex">Super Admin</Badge>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
