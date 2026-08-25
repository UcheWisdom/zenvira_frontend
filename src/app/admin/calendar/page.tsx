'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { addDays, format, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const DAYS_VISIBLE = 14;

const STATUS_STYLES: Record<string, { dot: string; bar: string }> = {
  PENDING: { dot: 'bg-stone-400', bar: 'bg-stone-300 text-stone-700' },
  CONFIRMED: { dot: 'bg-amber-500', bar: 'bg-amber-500 text-white' },
  CHECKED_IN: { dot: 'bg-emerald-600', bar: 'bg-emerald-600 text-white' },
  CHECKED_OUT: { dot: 'bg-stone-500', bar: 'bg-stone-400 text-white' },
};

function startOfDay(d: Date) {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

interface Room {
  id: string;
  roomNumber: string;
  name: string;
}

interface CalendarBooking {
  id: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  status: string;
  user: { firstName: string; lastName: string };
}

export default function AdminCalendarPage() {
  const [rangeStart, setRangeStart] = useState(() => startOfDay(new Date()));
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<CalendarBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const today = useMemo(() => startOfDay(new Date()), []);
  const days = useMemo(
    () => Array.from({ length: DAYS_VISIBLE }, (_, i) => addDays(rangeStart, i)),
    [rangeStart],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const rangeEnd = addDays(rangeStart, DAYS_VISIBLE);
      const [roomsRes, bookingsRes] = await Promise.all([
        api.get('/rooms/admin?limit=200'),
        api.get(
          `/bookings/admin/calendar?from=${format(rangeStart, 'yyyy-MM-dd')}&to=${format(rangeEnd, 'yyyy-MM-dd')}`,
        ),
      ]);
      if (cancelled) return;
      setRooms(roomsRes.data.data);
      setBookings(bookingsRes.data);
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [rangeStart]);

  function dayOffset(dateStr: string) {
    return Math.round((startOfDay(new Date(dateStr)).getTime() - rangeStart.getTime()) / 86400000);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">Calendar</h1>
          <p className="text-stone-500 mt-1">Room occupancy — bars start on check-in day and end on check-out day.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setRangeStart((d) => addDays(d, -DAYS_VISIBLE))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setRangeStart(today)}>
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={() => setRangeStart((d) => addDays(d, DAYS_VISIBLE))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4 text-xs text-stone-500 flex-wrap">
        {Object.entries(STATUS_STYLES).map(([status, { dot }]) => (
          <div key={status} className="flex items-center gap-1.5">
            <span className={cn('h-2.5 w-2.5 rounded-full', dot)} />
            {status.replace('_', ' ')}
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 bg-stone-100 rounded animate-pulse" />
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <p className="p-8 text-center text-stone-500 text-sm">No rooms found.</p>
          ) : (
            <div className="min-w-[900px]">
              {/* Header */}
              <div className="flex border-b border-stone-200 sticky top-0 bg-white z-10">
                <div className="w-40 shrink-0 px-4 py-2 sticky left-0 bg-white text-xs font-semibold text-stone-500 border-r border-stone-100">
                  Room
                </div>
                <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${DAYS_VISIBLE}, 1fr)` }}>
                  {days.map((d) => (
                    <div
                      key={d.toISOString()}
                      className={cn(
                        'border-l border-stone-100 px-1 py-2 text-center text-xs',
                        isSameDay(d, today) ? 'bg-amber-50 text-amber-800 font-semibold' : 'text-stone-500',
                      )}
                    >
                      <div>{format(d, 'EEE')}</div>
                      <div className="font-semibold text-stone-700">{format(d, 'd MMM')}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rows */}
              {rooms.map((room) => {
                const roomBookings = bookings.filter((b) => b.roomId === room.id);
                return (
                  <div key={room.id} className="flex border-b border-stone-100">
                    <div className="w-40 shrink-0 px-4 py-3 sticky left-0 bg-white border-r border-stone-100">
                      <p className="text-sm font-medium text-stone-900 truncate">{room.name}</p>
                      <p className="text-xs text-stone-400">#{room.roomNumber}</p>
                    </div>
                    <div className="relative flex-1 h-16">
                      <div
                        className="absolute inset-0 grid"
                        style={{ gridTemplateColumns: `repeat(${DAYS_VISIBLE}, 1fr)` }}
                      >
                        {days.map((d) => (
                          <div
                            key={d.toISOString()}
                            className={cn(
                              'border-l border-stone-100',
                              isSameDay(d, today) && 'bg-amber-50/50',
                            )}
                          />
                        ))}
                      </div>
                      {roomBookings.map((b) => {
                        const startOffset = Math.max(0, dayOffset(b.checkIn));
                        const endOffset = Math.min(DAYS_VISIBLE, dayOffset(b.checkOut));
                        if (endOffset <= 0 || startOffset >= DAYS_VISIBLE || endOffset <= startOffset) return null;
                        const style = STATUS_STYLES[b.status] ?? STATUS_STYLES.PENDING;
                        return (
                          <Link
                            key={b.id}
                            href={`/admin/bookings?search=${b.id}`}
                            title={`${b.user.firstName} ${b.user.lastName} · ${format(new Date(b.checkIn), 'd MMM')} → ${format(new Date(b.checkOut), 'd MMM')} · ${b.status.replace('_', ' ')}`}
                            className={cn(
                              'absolute top-2 bottom-2 rounded-md px-2 flex items-center text-[11px] font-medium truncate hover:opacity-90 transition-opacity',
                              style.bar,
                            )}
                            style={{
                              left: `${(startOffset / DAYS_VISIBLE) * 100}%`,
                              width: `${((endOffset - startOffset) / DAYS_VISIBLE) * 100}%`,
                            }}
                          >
                            {b.user.firstName} {b.user.lastName?.[0]}.
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
