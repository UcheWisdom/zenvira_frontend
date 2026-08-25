'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BookingStatusBadge } from '@/components/shared/BookingStatusBadge';
import { BedDouble, CalendarDays, TrendingUp, Users, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  const [bookingStats, setBookingStats] = useState<any>(null);
  const [roomStats, setRoomStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/bookings/admin/stats'),
      api.get('/rooms/stats'),
      api.get('/bookings/admin?limit=5'),
    ]).then(([bStats, rStats, bookings]) => {
      setBookingStats(bStats.data);
      setRoomStats(rStats.data);
      setRecentBookings(bookings.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: 'Total Bookings',
      value: bookingStats?.total ?? '–',
      icon: CalendarDays,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      label: "Today's Check-ins",
      value: bookingStats?.todayCheckIns ?? '–',
      icon: CheckCircle2,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Monthly Revenue',
      value: bookingStats?.monthlyRevenue != null ? formatCurrency(Number(bookingStats.monthlyRevenue)) : '–',
      icon: TrendingUp,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Available Rooms',
      value: roomStats ? `${roomStats.available} / ${roomStats.total}` : '–',
      icon: BedDouble,
      color: 'bg-purple-100 text-purple-700',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 mt-1">Overview of Zenvira Hotel operations.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-stone-900">{loading ? '–' : s.value}</p>
                <p className="text-xs text-stone-500">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle>Recent Bookings</CardTitle>
              <Link href="/admin/bookings"><Button variant="ghost" size="sm">View all</Button></Link>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1,2,3].map((i) => <div key={i} className="h-12 bg-stone-100 rounded-lg animate-pulse" />)}
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {recentBookings.map((b) => (
                    <Link key={b.id} href={`/admin/bookings?id=${b.id}`} className="flex items-center justify-between py-3 hover:bg-stone-50 -mx-2 px-2 rounded-lg transition-colors">
                      <div>
                        <p className="text-sm font-medium text-stone-900">
                          {b.user?.firstName} {b.user?.lastName}
                        </p>
                        <p className="text-xs text-stone-500">
                          {b.room?.name} · {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{formatCurrency(Number(b.totalAmount))}</p>
                        <BookingStatusBadge status={b.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader><CardTitle>Rooms by Type</CardTitle></CardHeader>
            <CardContent>
              {loading || !roomStats ? (
                <div className="space-y-2">
                  {[1,2,3,4].map((i) => <div key={i} className="h-8 bg-stone-100 rounded animate-pulse" />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {roomStats.byType.map((r: any) => (
                    <div key={r.type} className="flex items-center justify-between">
                      <span className="text-sm text-stone-700">{r.type}</span>
                      <span className="font-bold text-stone-900">{r._count}</span>
                    </div>
                  ))}
                  <div className="border-t border-stone-100 pt-3 flex justify-between">
                    <span className="text-sm font-medium text-stone-700">Occupied</span>
                    <span className="font-bold text-stone-900">{roomStats.occupied}</span>
                  </div>
                </div>
              )}
              <Link href="/admin/rooms" className="block mt-4">
                <Button variant="outline" size="sm" className="w-full">Manage Rooms</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
