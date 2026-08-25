'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookingStatusBadge } from '@/components/shared/BookingStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Booking, BookingStatus } from '@/types';
import { Search } from 'lucide-react';

const STATUS_FILTERS: { label: string; value: BookingStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Checked In', value: 'CHECKED_IN' },
  { label: 'Checked Out', value: 'CHECKED_OUT' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const NEXT_STATUS: Partial<Record<BookingStatus, { label: string; value: BookingStatus }>> = {
  PENDING: { label: 'Confirm', value: 'CONFIRMED' },
  CONFIRMED: { label: 'Check In', value: 'CHECKED_IN' },
  CHECKED_IN: { label: 'Check Out', value: 'CHECKED_OUT' },
};

function AdminBookingsContent() {
  const searchParams = useSearchParams();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => searchParams.get('search') ?? '');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  async function fetchBookings() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (search) params.set('search', search);
      const { data } = await api.get(`/bookings/admin?${params}`);
      setBookings(data.data);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchBookings(); }, [page, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchBookings(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  async function handleStatusChange(bookingId: string, newStatus: BookingStatus) {
    setActionLoading(bookingId);
    setActionError('');
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      fetchBookings();
    } catch (err: any) {
      setActionError(err.response?.data?.message ?? 'Action failed. Please try again.');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleConfirmOnSitePayment(bookingId: string) {
    setActionLoading(`pay-${bookingId}`);
    try {
      await api.post(`/payments/confirm-on-site/${bookingId}`);
      fetchBookings();
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">Bookings</h1>
        <p className="text-stone-500 mt-1">Manage all hotel reservations.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <Input
            placeholder="Search by guest name, email, or booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => { setStatusFilter(value); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                statusFilter === value
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4].map((i) => <div key={i} className="h-20 bg-stone-100 rounded-xl animate-pulse" />)}
        </div>
      ) : bookings.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-stone-500">No bookings found</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Card key={b.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center text-xs font-bold text-stone-500 flex-shrink-0">
                      {b.user?.firstName?.[0]}{b.user?.lastName?.[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-stone-900">
                          {b.user?.firstName} {b.user?.lastName}
                        </p>
                        <BookingStatusBadge status={b.status} />
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {b.room?.name} (#{b.room?.roomNumber}) · {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                      </p>
                      <p className="text-xs text-stone-400">
                        {b.user?.email} · {b.paymentMethod === 'ONLINE' ? 'Online' : 'On-site'} payment · {b.paymentStatus}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-stone-900">{formatCurrency(Number(b.totalAmount))}</span>
                    <div className="flex gap-2">
                      {b.paymentMethod === 'ON_SITE' && b.paymentStatus !== 'PAID' && b.status !== 'CANCELLED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={actionLoading === `pay-${b.id}`}
                          onClick={() => handleConfirmOnSitePayment(b.id)}
                        >
                          Confirm Payment
                        </Button>
                      )}
                      {NEXT_STATUS[b.status as BookingStatus] && (
                        <Button
                          size="sm"
                          loading={actionLoading === b.id}
                          onClick={() => handleStatusChange(b.id, NEXT_STATUS[b.status as BookingStatus]!.value)}
                        >
                          {NEXT_STATUS[b.status as BookingStatus]!.label}
                        </Button>
                      )}
                      {['PENDING', 'CONFIRMED'].includes(b.status) && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-200 text-red-700 hover:bg-red-50"
                          loading={actionLoading === `cancel-${b.id}`}
                          onClick={async () => {
                            setActionLoading(`cancel-${b.id}`);
                            await api.patch(`/bookings/${b.id}/status`, { status: 'CANCELLED' }).catch(() => {});
                            setActionLoading(null);
                            fetchBookings();
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="flex items-center text-sm text-stone-500 px-3">{page} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<div className="h-48 bg-stone-100 rounded-xl animate-pulse" />}>
      <AdminBookingsContent />
    </Suspense>
  );
}
