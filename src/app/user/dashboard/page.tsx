'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookingStatusBadge } from '@/components/shared/BookingStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Booking } from '@/types';
import { CalendarDays, Clock, CheckCircle, TrendingUp, BedDouble, ArrowRight } from 'lucide-react';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/my?limit=5').then(({ data }) => {
      setBookings(data.data);
    }).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: bookings.length,
    upcoming: bookings.filter((b) => b.status === 'CONFIRMED').length,
    active: bookings.filter((b) => b.status === 'CHECKED_IN').length,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Welcome back, {user?.firstName}
        </h1>
        <p className="text-stone-500 mt-1">Here&apos;s an overview of your stays at Zenvira.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-11 w-11 rounded-xl bg-amber-100 flex items-center justify-center">
              <CalendarDays className="h-5 w-5 text-amber-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stats.total}</p>
              <p className="text-sm text-stone-500">Total Bookings</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-11 w-11 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-emerald-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stats.upcoming}</p>
              <p className="text-sm text-stone-500">Upcoming Stays</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-11 w-11 rounded-xl bg-blue-100 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-blue-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stats.active}</p>
              <p className="text-sm text-stone-500">Currently Staying</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Explore rooms CTA */}
      <Link href="/user/rooms">
        <div className="mb-8 rounded-xl bg-linear-to-r from-stone-900 to-amber-900 text-white px-6 py-5 flex items-center justify-between hover:opacity-95 transition-opacity cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <BedDouble className="h-6 w-6 text-amber-300" />
            </div>
            <div>
              <p className="font-semibold text-white">Explore Our Rooms</p>
              <p className="text-stone-300 text-sm mt-0.5">Browse all room types, check availability and book instantly.</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-amber-300 shrink-0 ml-4" />
        </div>
      </Link>

      {/* Recent bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle>Recent Bookings</CardTitle>
          <Link href="/user/bookings">
            <Button variant="ghost" size="sm">View all</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-stone-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp className="h-10 w-10 text-stone-300 mx-auto mb-3" />
              <p className="text-stone-500 font-medium">No bookings yet</p>
              <p className="text-stone-400 text-sm mb-5">Start your luxury journey today</p>
              <Link href="/user/bookings">
                <Button>Browse Rooms & Book</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {bookings.map((b) => (
                <Link
                  key={b.id}
                  href={`/user/bookings/${b.id}`}
                  className="flex items-center justify-between py-4 hover:bg-stone-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 font-display font-bold text-sm">
                      {(b.room as any)?.type?.[0] ?? 'R'}
                    </div>
                    <div>
                      <p className="font-medium text-stone-900 text-sm">{(b.room as any)?.name ?? 'Room'}</p>
                      <p className="text-xs text-stone-500">
                        {formatDate(b.checkIn)} → {formatDate(b.checkOut)} · {b.nights} night{b.nights > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-stone-900">{formatCurrency(Number(b.totalAmount))}</p>
                    <BookingStatusBadge status={b.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
