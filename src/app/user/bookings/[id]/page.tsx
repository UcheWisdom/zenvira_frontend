'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Booking } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookingStatusBadge } from '@/components/shared/BookingStatusBadge';
import { RoomTypeBadge } from '@/components/shared/RoomTypeBadge';
import { BookingPass } from './BookingPass';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowLeft, Star, CreditCard, MapPin, Users, Moon } from 'lucide-react';

function BookingDetailContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const paymentSuccess = searchParams.get('payment') === 'success';
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [error, setError] = useState('');

  async function fetchBooking() {
    const { data } = await api.get(`/bookings/${id}`);
    setBooking(data);
    setLoading(false);
  }

  useEffect(() => { fetchBooking(); }, [id]);

  async function handleCancel() {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try {
      await api.patch(`/bookings/${id}/cancel`);
      fetchBooking();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Cancellation failed');
    } finally {
      setCancelling(false);
    }
  }

  async function handleReview() {
    setSubmittingReview(true);
    try {
      await api.post(`/bookings/${id}/review`, { rating, comment });
      setShowReview(false);
      fetchBooking();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Review failed');
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handlePayOnline() {
    const { data } = await api.post(`/payments/initialize/${id}`);
    window.location.href = data.authorizationUrl;
  }

  if (loading) {
    return <div className="h-48 bg-stone-100 rounded-xl animate-pulse" />;
  }

  if (!booking) return <p>Booking not found.</p>;

  const room = booking.room as any;
  const canCancel = ['PENDING', 'CONFIRMED'].includes(booking.status);
  const canReview = booking.status === 'CHECKED_OUT' && !booking.review;
  const canPayOnline = booking.paymentMethod === 'ONLINE' && booking.paymentStatus !== 'PAID';
  const showPass = booking.paymentStatus === 'PAID' && ['CONFIRMED', 'CHECKED_IN'].includes(booking.status);

  return (
    <div>
      <div className="mb-6">
        <Link href="/user/bookings" className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-900 mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Bookings
        </Link>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-stone-900">{room?.name ?? 'Room'}</h1>
            <p className="text-stone-500 text-sm mt-1">Booking #{booking.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <BookingStatusBadge status={booking.status} />
        </div>
      </div>

      {paymentSuccess && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          Payment confirmed! Your booking is now active.
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {showPass && <BookingPass booking={booking} />}

          {/* Stay details */}
          <Card>
            <CardHeader><CardTitle>Stay Details</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-stone-600">
                <MapPin className="h-4 w-4 text-amber-700" />
                <span>Room {room?.roomNumber} · Floor {room?.floor}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-600">
                <Users className="h-4 w-4 text-amber-700" />
                <span>{booking.guestCount} guest{booking.guestCount > 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-600">
                <Moon className="h-4 w-4 text-amber-700" />
                <span>{booking.nights} night{booking.nights > 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-600">
                <RoomTypeBadge type={room?.type ?? 'STANDARD'} />
              </div>
              <div>
                <p className="text-stone-400 text-xs">Check-in</p>
                <p className="font-medium text-stone-900">{formatDate(booking.checkIn)}</p>
              </div>
              <div>
                <p className="text-stone-400 text-xs">Check-out</p>
                <p className="font-medium text-stone-900">{formatDate(booking.checkOut)}</p>
              </div>
              {booking.specialRequests && (
                <div className="col-span-2">
                  <p className="text-stone-400 text-xs mb-1">Special Requests</p>
                  <p className="text-stone-700">{booking.specialRequests}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Amenities */}
          {room?.amenities?.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Room Amenities</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {room.amenities.map((a: string) => (
                    <span key={a} className="text-xs bg-stone-100 text-stone-600 px-2.5 py-1 rounded-full">{a}</span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Review */}
          {booking.review ? (
            <Card>
              <CardHeader><CardTitle>Your Review</CardTitle></CardHeader>
              <CardContent>
                <div className="flex gap-1 mb-2">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className={`h-4 w-4 ${s <= booking.review!.rating ? 'text-amber-500 fill-amber-500' : 'text-stone-300'}`} />
                  ))}
                </div>
                {booking.review.comment && <p className="text-stone-600 text-sm">{booking.review.comment}</p>}
              </CardContent>
            </Card>
          ) : canReview && (
            <Card>
              <CardHeader><CardTitle>Leave a Review</CardTitle></CardHeader>
              <CardContent>
                {!showReview ? (
                  <Button variant="outline" onClick={() => setShowReview(true)}>
                    <Star className="h-4 w-4" /> Write a Review
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map((s) => (
                        <button key={s} onClick={() => setRating(s)}>
                          <Star className={`h-6 w-6 ${s <= rating ? 'text-amber-500 fill-amber-500' : 'text-stone-300'}`} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 resize-none"
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleReview} loading={submittingReview}>Submit Review</Button>
                      <Button variant="outline" onClick={() => setShowReview(false)}>Cancel</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Payment & Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Method</span>
                <span className="font-medium">{booking.paymentMethod === 'ONLINE' ? 'Online' : 'On-site'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Status</span>
                <Badge variant={booking.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                  {booking.paymentStatus}
                </Badge>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-2 mt-2">
                <span className="text-stone-500">Total</span>
                <span className="font-bold text-stone-900 text-base">{formatCurrency(Number(booking.totalAmount))}</span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {canPayOnline && (
              <Button className="w-full" onClick={handlePayOnline}>
                <CreditCard className="h-4 w-4" /> Pay Now
              </Button>
            )}
            {canCancel && (
              <Button variant="outline" className="w-full border-red-200 text-red-700 hover:bg-red-50" onClick={handleCancel} loading={cancelling}>
                Cancel Booking
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingDetailPage() {
  return (
    <Suspense fallback={<div className="h-48 bg-stone-100 rounded-xl animate-pulse" />}>
      <BookingDetailContent />
    </Suspense>
  );
}
