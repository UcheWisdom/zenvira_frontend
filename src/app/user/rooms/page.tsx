'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Room, RoomType } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { RoomTypeBadge } from '@/components/shared/RoomTypeBadge';
import { formatCurrency } from '@/lib/utils';
import { Search, Users, BedDouble } from 'lucide-react';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import BookFromRoomModal from './BookFromRoomModal';

const TYPE_FILTERS: { label: string; value: RoomType | 'ALL' }[] = [
  { label: 'All Rooms', value: 'ALL' },
  { label: 'Standard', value: 'STANDARD' },
  { label: 'Deluxe', value: 'DELUXE' },
  { label: 'Suite', value: 'SUITE' },
  { label: 'Presidential', value: 'PRESIDENTIAL' },
];

const AMENITY_ICONS: Record<string, string> = {
  'Free WiFi': '📶',
  'Air Conditioning': '❄️',
  'Mini Bar': '🍷',
  Jacuzzi: '🛁',
  'Room Service': '🍽️',
  'Butler Service': '🎩',
  'Pool View': '🏊',
  'Private Pool': '🏊',
  TV: '📺',
  Safe: '🔒',
  Bathrobe: '🩱',
};

export default function UserRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<RoomType | 'ALL'>('ALL');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);

  async function fetchRooms() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '9' });
      if (typeFilter !== 'ALL') params.set('type', typeFilter);
      if (checkIn) params.set('checkIn', checkIn);
      if (checkOut) params.set('checkOut', checkOut);
      if (guests) params.set('capacity', guests);
      const { data } = await api.get(`/rooms?${params}`);
      setRooms(data.data);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRooms();
  }, [typeFilter, page]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    fetchRooms();
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">Explore Rooms</h1>
        <p className="text-stone-500 mt-1">{total} room{total !== 1 ? 's' : ''} available at Zenvira.</p>
      </div>

      {/* Search filters */}
      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-stone-200 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Dates</label>
            <DateRangePicker
              checkIn={checkIn}
              checkOut={checkOut}
              onCheckInChange={setCheckIn}
              onCheckOutChange={setCheckOut}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Guests</label>
            <div className="flex gap-2">
              <Input
                type="number"
                min="1"
                max="10"
                placeholder="How many?"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              />
              <Button type="submit">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Type filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {TYPE_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => { setTypeFilter(value); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              typeFilter === value
                ? 'bg-amber-700 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 bg-stone-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BedDouble className="h-10 w-10 text-stone-300 mx-auto mb-3" />
            <p className="text-stone-500 font-medium">No rooms available</p>
            <p className="text-stone-400 text-sm mt-1">Try different dates or filters.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rooms.map((room) => (
            <Card key={room.id} className="overflow-hidden group hover:shadow-md transition-shadow">
              <div className="relative overflow-hidden h-48 bg-stone-100">
                {room.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={room.images[0]}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BedDouble className="h-12 w-12 text-stone-300" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <RoomTypeBadge type={room.type} />
                </div>
              </div>

              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-stone-900">{room.name}</h3>
                    <p className="text-xs text-stone-400 mt-0.5">Room {room.roomNumber} · Floor {room.floor}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <p className="font-bold text-amber-700">{formatCurrency(Number(room.pricePerNight))}</p>
                    <p className="text-xs text-stone-400">per night</p>
                  </div>
                </div>

                <p className="text-sm text-stone-500 line-clamp-2 mb-3">{room.description}</p>

                <div className="flex items-center gap-3 text-xs text-stone-500 mb-4">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> Up to {room.capacity} guests
                  </span>
                </div>

                {room.amenities?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {room.amenities.slice(0, 4).map((a) => (
                      <span key={a} className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">
                        {AMENITY_ICONS[a] ?? '✓'} {a}
                      </span>
                    ))}
                    {room.amenities.length > 4 && (
                      <span className="text-xs text-stone-400 px-1">+{room.amenities.length - 4} more</span>
                    )}
                  </div>
                )}

                <Button className="w-full" onClick={() => setBookingRoom(room)}>
                  Book This Room
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="flex items-center text-sm text-stone-500 px-3">{page} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      {bookingRoom && (
        <BookFromRoomModal
          room={bookingRoom}
          defaultCheckIn={checkIn}
          defaultCheckOut={checkOut}
          onClose={() => setBookingRoom(null)}
          onCreated={() => { setBookingRoom(null); }}
        />
      )}
    </div>
  );
}
