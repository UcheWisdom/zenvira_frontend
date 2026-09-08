'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePickerField } from '@/components/ui/date-picker-field';
import { Badge } from '@/components/ui/badge';
import { BookingStatusBadge } from '@/components/shared/BookingStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Download, Users, CalendarDays, TrendingUp, BedDouble, Star,
} from 'lucide-react';

type ReportKey = 'payments' | 'users' | 'bookings' | 'rooms' | 'calendar';

interface ColumnDef {
  key: string;
  label: string;
  render?: (row: any) => React.ReactNode;
}

const PAYMENT_STATUS_VARIANT: Record<string, any> = {
  PENDING: 'warning',
  PAID: 'success',
  FAILED: 'destructive',
  REFUNDED: 'secondary',
};

const PAYMENT_COLUMNS: ColumnDef[] = [
  { key: 'guestName', label: 'Guest', render: (r) => (
    <div><p className="font-medium text-stone-900">{r.guestName}</p><p className="text-xs text-stone-400">{r.guestEmail}</p></div>
  ) },
  { key: 'roomName', label: 'Room', render: (r) => `${r.roomName} (#${r.roomNumber})` },
  { key: 'amount', label: 'Amount', render: (r) => formatCurrency(r.amount) },
  { key: 'status', label: 'Status', render: (r) => <Badge variant={PAYMENT_STATUS_VARIANT[r.status]}>{r.status}</Badge> },
  { key: 'method', label: 'Method', render: (r) => (r.method === 'ONLINE' ? 'Online' : 'On-site') },
  { key: 'paystackRef', label: 'Reference' },
  { key: 'paidAt', label: 'Paid At', render: (r) => (r.paidAt ? formatDate(r.paidAt) : '—') },
];

const USERS_COLUMNS: ColumnDef[] = [
  { key: 'name', label: 'Name', render: (r) => (
    <div><p className="font-medium text-stone-900">{r.firstName} {r.lastName}</p><p className="text-xs text-stone-400">{r.email}</p></div>
  ) },
  { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
  { key: 'role', label: 'Role', render: (r) => <Badge variant={r.role === 'SUPER_ADMIN' ? 'warning' : r.role === 'ADMIN' ? 'secondary' : 'outline'}>{r.role}</Badge> },
  { key: 'isActive', label: 'Status', render: (r) => <Badge variant={r.isActive ? 'success' : 'destructive'}>{r.isActive ? 'Active' : 'Inactive'}</Badge> },
  { key: 'bookingsCount', label: 'Bookings' },
  { key: 'createdAt', label: 'Joined', render: (r) => formatDate(r.createdAt) },
];

const BOOKINGS_COLUMNS: ColumnDef[] = [
  { key: 'guestName', label: 'Guest', render: (r) => (
    <div><p className="font-medium text-stone-900">{r.guestName}</p><p className="text-xs text-stone-400">{r.guestEmail}</p></div>
  ) },
  { key: 'roomName', label: 'Room', render: (r) => `${r.roomName} (#${r.roomNumber})` },
  { key: 'checkIn', label: 'Check In', render: (r) => formatDate(r.checkIn) },
  { key: 'checkOut', label: 'Check Out', render: (r) => formatDate(r.checkOut) },
  { key: 'totalAmount', label: 'Amount', render: (r) => formatCurrency(r.totalAmount) },
  { key: 'status', label: 'Status', render: (r) => <BookingStatusBadge status={r.status} /> },
  { key: 'paymentStatus', label: 'Payment', render: (r) => <Badge variant={PAYMENT_STATUS_VARIANT[r.paymentStatus]}>{r.paymentStatus}</Badge> },
];

const ROOMS_COLUMNS: ColumnDef[] = [
  { key: 'name', label: 'Room', render: (r) => (
    <div><p className="font-medium text-stone-900">{r.name}</p><p className="text-xs text-stone-400">#{r.roomNumber} · Floor {r.floor}</p></div>
  ) },
  { key: 'type', label: 'Type' },
  { key: 'pricePerNight', label: 'Price / Night', render: (r) => formatCurrency(r.pricePerNight) },
  { key: 'capacity', label: 'Capacity' },
  { key: 'isAvailable', label: 'Available', render: (r) => <Badge variant={r.isAvailable ? 'success' : 'secondary'}>{r.isAvailable ? 'Yes' : 'No'}</Badge> },
  { key: 'bookingsCount', label: 'Total Bookings' },
];

const CALENDAR_COLUMNS: ColumnDef[] = [
  { key: 'guestName', label: 'Guest' },
  { key: 'roomName', label: 'Room', render: (r) => `${r.roomName} (#${r.roomNumber})` },
  { key: 'checkIn', label: 'Check In', render: (r) => formatDate(r.checkIn) },
  { key: 'checkOut', label: 'Check Out', render: (r) => formatDate(r.checkOut) },
  { key: 'nights', label: 'Nights' },
  { key: 'status', label: 'Status', render: (r) => <BookingStatusBadge status={r.status} /> },
];

const REPORT_TABS: { key: ReportKey; label: string; endpoint: string; columns: ColumnDef[] }[] = [
  { key: 'payments', label: 'Payments', endpoint: '/reports/payments', columns: PAYMENT_COLUMNS },
  { key: 'users', label: 'Users', endpoint: '/reports/users', columns: USERS_COLUMNS },
  { key: 'bookings', label: 'Bookings', endpoint: '/reports/bookings', columns: BOOKINGS_COLUMNS },
  { key: 'rooms', label: 'Rooms', endpoint: '/reports/rooms', columns: ROOMS_COLUMNS },
  { key: 'calendar', label: 'Calendar', endpoint: '/reports/calendar', columns: CALENDAR_COLUMNS },
];

export default function ReportsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [overview, setOverview] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<ReportKey>('payments');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const tab = REPORT_TABS.find((t) => t.key === activeTab)!;
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (user && user.role !== 'SUPER_ADMIN') router.replace('/admin/dashboard');
  }, [user, router]);

  useEffect(() => {
    api.get('/reports/overview').then(({ data }) => setOverview(data));
  }, []);

  function selectTab(key: ReportKey) {
    // Reset activeTab and data in the same batch so a render never sees
    // the new tab's columns paired with the previous tab's rows (e.g.
    // Bookings columns reading a Users row's missing `checkIn` field).
    setActiveTab(key);
    setFilters({});
    setPage(1);
    setData([]);
  }

  async function fetchData() {
    // Tab switches (and rapid filter edits) can fire requests back to
    // back; only the most recent response is allowed to update state,
    // otherwise a slow earlier response can land after a faster later
    // one and overwrite it with stale rows.
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const params = new URLSearchParams({ format: 'json', page: String(page), limit: '10' });
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const { data } = await api.get(`${tab.endpoint}?${params}`);
      if (requestId !== requestIdRef.current) return;
      setData(data.data);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, [activeTab, page]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchData(); }, 400);
    return () => clearTimeout(t);
  }, [filters]);

  async function handleDownloadCsv() {
    setDownloading(true);
    try {
      const params = new URLSearchParams({ format: 'csv' });
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const res = await api.get(`${tab.endpoint}?${params}`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeTab}-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  function setFilter(key: string, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
  }

  const kpis = overview ? [
    { label: 'Total Revenue', value: formatCurrency(Number(overview.revenue.allTime)), icon: TrendingUp, color: 'bg-amber-100 text-amber-700' },
    { label: 'Total Bookings', value: overview.bookings.total, icon: CalendarDays, color: 'bg-blue-100 text-blue-700' },
    { label: 'Total Users', value: overview.users.total, icon: Users, color: 'bg-purple-100 text-purple-700' },
    { label: 'Rooms Occupied', value: `${overview.rooms.occupied} / ${overview.rooms.total}`, icon: BedDouble, color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Avg. Rating', value: Number(overview.reviews.averageRating).toFixed(1), icon: Star, color: 'bg-rose-100 text-rose-700' },
  ] : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">Reports & Analytics</h1>
        <p className="text-stone-500 mt-1">Platform-wide stats and exportable reports.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {(overview ? kpis : Array.from({ length: 5 })).map((k: any, i) => (
          <Card key={k?.label ?? i}>
            <CardContent className="p-4 flex items-center gap-3">
              {k ? (
                <>
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${k.color}`}>
                    <k.icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-stone-900">{k.value}</p>
                    <p className="text-xs text-stone-500">{k.label}</p>
                  </div>
                </>
              ) : (
                <div className="h-10 w-full bg-stone-100 rounded-lg animate-pulse" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap mb-4">
        {REPORT_TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => selectTab(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === t.key ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="mb-4">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-wrap gap-3 flex-1">
            {(activeTab === 'payments' || activeTab === 'bookings' || activeTab === 'calendar') && (
              <>
                <div>
                  <label className="block text-xs font-medium text-stone-500 mb-1">From</label>
                  <DatePickerField
                    className="w-40"
                    value={filters.from ?? ''}
                    onChange={(val) => setFilter('from', val)}
                    disabled={filters.to ? { after: new Date(filters.to) } : undefined}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-500 mb-1">To</label>
                  <DatePickerField
                    className="w-40"
                    value={filters.to ?? ''}
                    onChange={(val) => setFilter('to', val)}
                    disabled={filters.from ? { before: new Date(filters.from) } : undefined}
                  />
                </div>
              </>
            )}

            {activeTab === 'payments' && (
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1">Status</label>
                <select
                  value={filters.status ?? ''}
                  onChange={(e) => setFilter('status', e.target.value)}
                  className="h-9 rounded-md border border-stone-300 bg-white px-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-700"
                >
                  <option value="">All</option>
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
            )}

            {activeTab === 'bookings' && (
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1">Status</label>
                <select
                  value={filters.status ?? ''}
                  onChange={(e) => setFilter('status', e.target.value)}
                  className="h-9 rounded-md border border-stone-300 bg-white px-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-700"
                >
                  <option value="">All</option>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CHECKED_IN">Checked In</option>
                  <option value="CHECKED_OUT">Checked Out</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            )}

            {activeTab === 'rooms' && (
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1">Type</label>
                <select
                  value={filters.type ?? ''}
                  onChange={(e) => setFilter('type', e.target.value)}
                  className="h-9 rounded-md border border-stone-300 bg-white px-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-700"
                >
                  <option value="">All</option>
                  <option value="STANDARD">Standard</option>
                  <option value="DELUXE">Deluxe</option>
                  <option value="SUITE">Suite</option>
                  <option value="PRESIDENTIAL">Presidential</option>
                </select>
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1">Role</label>
                <select
                  value={filters.role ?? ''}
                  onChange={(e) => setFilter('role', e.target.value)}
                  className="h-9 rounded-md border border-stone-300 bg-white px-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-700"
                >
                  <option value="">All</option>
                  <option value="GUEST">Guest</option>
                  <option value="ADMIN">Admin</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>
            )}

            {(activeTab === 'payments' || activeTab === 'users' || activeTab === 'bookings') && (
              <div className="flex-1 min-w-[180px]">
                <label className="block text-xs font-medium text-stone-500 mb-1">Search</label>
                <Input
                  className="h-9"
                  placeholder="Name, email or ID..."
                  value={filters.search ?? ''}
                  onChange={(e) => setFilter('search', e.target.value)}
                />
              </div>
            )}
          </div>

          <Button onClick={handleDownloadCsv} loading={downloading} variant="outline">
            <Download className="h-4 w-4" /> Download CSV
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-10 bg-stone-100 rounded animate-pulse" />)}
            </div>
          ) : data.length === 0 ? (
            <p className="p-12 text-center text-stone-500 text-sm">No records match these filters.</p>
          ) : (
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  {tab.columns.map((c) => (
                    <th key={c.key} className="text-left px-4 py-3 font-semibold text-stone-500 text-xs uppercase tracking-wide">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.map((row) => (
                  <tr key={row.id} className="hover:bg-stone-50">
                    {tab.columns.map((c) => (
                      <td key={c.key} className="px-4 py-3 text-stone-700 align-top">
                        {c.render ? c.render(row) : (row[c.key] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-stone-400">{total} total record{total !== 1 ? 's' : ''}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <span className="flex items-center text-sm text-stone-500 px-3">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
