'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookingStatusBadge } from '@/components/shared/BookingStatusBadge';
import { RoomTypeBadge } from '@/components/shared/RoomTypeBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Booking, BookingStatus, Room } from '@/types';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import NewBookingModal from './NewBookingModal';

const STATUS_FILTERS: { label: string; value: BookingStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Checked In', value: 'CHECKED_IN' },
  { label: 'Checked Out', value: 'CHECKED_OUT' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function fetchBookings() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      const { data } = await api.get(`/bookings/my?${params}`);
      setBookings(data.data);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchBookings(); }, [page, statusFilter]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">My Bookings</h1>
          <p className="text-stone-500 mt-1">Manage and track all your reservations.</p>
        </div>
        <Button onClick={() => setShowNewBooking(true)}>
          <Plus className="h-4 w-4" />
          New Booking
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {STATUS_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => { setStatusFilter(value); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              statusFilter === value
                ? 'bg-amber-700 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-stone-100 rounded-xl animate-pulse" />)}
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-stone-500 font-medium mb-2">No bookings found</p>
            <p className="text-stone-400 text-sm mb-6">
              {statusFilter === 'ALL' ? 'Book a room to get started' : `No ${statusFilter.toLowerCase()} bookings`}
            </p>
            {statusFilter === 'ALL' && (
              <Button onClick={() => setShowNewBooking(true)}>
                <Plus className="h-4 w-4" /> Book a Room
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Link key={b.id} href={`/user/bookings/${b.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-stone-100 flex items-center justify-center text-xs font-bold text-stone-500 flex-shrink-0">
                      #{b.id.slice(0, 4).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-stone-900">{(b.room as any)?.name ?? 'Room'}</p>
                        <RoomTypeBadge type={(b.room as any)?.type ?? 'STANDARD'} />
                      </div>
                      <p className="text-sm text-stone-500 mt-0.5">
                        {formatDate(b.checkIn)} → {formatDate(b.checkOut)} · {b.nights} night{b.nights > 1 ? 's' : ''}
                        {b.guestCount > 1 && ` · ${b.guestCount} guests`}
                      </p>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1">
                    <p className="font-bold text-stone-900">{formatCurrency(Number(b.totalAmount))}</p>
                    <BookingStatusBadge status={b.status} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="flex items-center text-sm text-stone-500 px-3">
            {page} / {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      {showNewBooking && (
        <NewBookingModal onClose={() => setShowNewBooking(false)} onCreated={fetchBookings} />
      )}
    </div>
  );
}
