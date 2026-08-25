'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { Search, Mail, Phone, CalendarDays } from 'lucide-react';

export default function AdminGuestsPage() {
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<any | null>(null);

  async function fetchGuests() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (search) params.set('search', search);
      const { data } = await api.get(`/users/guests?${params}`);
      setGuests(data.data);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchGuests(); }, [page]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchGuests(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">Guests</h1>
          <p className="text-stone-500 mt-1">{total} registered guests</p>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map((i) => <div key={i} className="h-40 bg-stone-100 rounded-xl animate-pulse" />)}
        </div>
      ) : guests.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-stone-500">No guests found</CardContent></Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {guests.map((g) => (
            <Card
              key={g.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelected(selected?.id === g.id ? null : g)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {g.firstName?.[0]}{g.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-stone-900 truncate">{g.firstName} {g.lastName}</p>
                      {g.emailVerified ? (
                        <Badge variant="success" className="text-xs">Verified</Badge>
                      ) : (
                        <Badge variant="warning" className="text-xs">Unverified</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-stone-500 mt-1">
                      <Mail className="h-3 w-3" /><span className="truncate">{g.email}</span>
                    </div>
                    {g.phone && (
                      <div className="flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                        <Phone className="h-3 w-3" /><span>{g.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1 text-xs text-stone-500">
                        <CalendarDays className="h-3 w-3" />
                        <span>{g._count?.bookings ?? 0} booking{g._count?.bookings !== 1 ? 's' : ''}</span>
                      </div>
                      <span className="text-xs text-stone-400">Joined {formatDate(g.createdAt)}</span>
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
