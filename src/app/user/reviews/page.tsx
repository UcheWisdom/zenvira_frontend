'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import { Star } from 'lucide-react';
import Link from 'next/link';

interface ReviewWithBooking {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  booking: { room: { name: string; type: string } };
}

export default function ReviewsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/my?status=CHECKED_OUT&limit=50').then(({ data }) => {
      setBookings(data.data.filter((b: any) => b.review));
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900">My Reviews</h1>
        <p className="text-stone-500 mt-1">Reviews you&apos;ve left for your past stays.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="h-24 bg-stone-100 rounded-xl animate-pulse" />)}
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Star className="h-10 w-10 text-stone-300 mx-auto mb-3" />
            <p className="text-stone-500 font-medium mb-2">No reviews yet</p>
            <p className="text-stone-400 text-sm">Reviews can be submitted after check-out.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-stone-900">{b.room?.name}</p>
                    <p className="text-xs text-stone-400">{formatDate(b.review.createdAt)}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className={`h-4 w-4 ${s <= b.review.rating ? 'text-amber-500 fill-amber-500' : 'text-stone-300'}`} />
                    ))}
                  </div>
                </div>
                {b.review.comment && <p className="text-stone-600 text-sm">{b.review.comment}</p>}
                <Link href={`/user/bookings/${b.id}`} className="text-xs text-amber-700 hover:underline mt-2 inline-block">
                  View booking
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
