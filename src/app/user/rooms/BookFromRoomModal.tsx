'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Room } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DateStayPicker } from '@/components/ui/date-stay-picker';
import { RoomTypeBadge } from '@/components/shared/RoomTypeBadge';
import { formatCurrency, calculateNights } from '@/lib/utils';
import { X } from 'lucide-react';

interface Props {
  room: Room;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  onClose: () => void;
  onCreated: () => void;
}

export default function BookFromRoomModal({ room, defaultCheckIn = '', defaultCheckOut = '', onClose, onCreated }: Props) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'ON_SITE'>('ONLINE');
  const [guestCount, setGuestCount] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const total = nights > 0 ? nights * Number(room.pricePerNight) : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut || nights <= 0) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/bookings', {
        roomId: room.id,
        checkIn,
        checkOut,
        paymentMethod,
        guestCount,
        specialRequests: specialRequests || undefined,
      });

      if (paymentMethod === 'ONLINE') {
        const { data: payData } = await api.post(`/payments/initialize/${data.id}`);
        window.location.href = payData.authorizationUrl;
        return;
      }

      onCreated();
      router.push(`/user/bookings/${data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <div>
            <h2 className="font-display text-xl font-bold text-stone-900">Book Room</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm text-stone-500">{room.name}</span>
              <RoomTypeBadge type={room.type} />
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-stone-100">
            <X className="h-5 w-5 text-stone-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Dates */}
          <div>
            <DateStayPicker
              checkIn={checkIn}
              checkOut={checkOut}
              onCheckInChange={setCheckIn}
              onCheckOutChange={setCheckOut}
            />
          </div>

          {/* Price summary */}
          {nights > 0 && (
            <div className="bg-amber-50 rounded-xl p-4 flex items-center justify-between text-sm">
              <span className="text-stone-600">
                {nights} night{nights > 1 ? 's' : ''} × {formatCurrency(Number(room.pricePerNight))}
              </span>
              <span className="font-bold text-stone-900 text-base">{formatCurrency(total)}</span>
            </div>
          )}

          {/* Guests */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Guests <span className="text-stone-400">(max {room.capacity})</span>
            </label>
            <Input
              type="number"
              min={1}
              max={room.capacity}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
            />
          </div>

          {/* Payment method */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {(['ONLINE', 'ON_SITE'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    paymentMethod === method
                      ? 'border-amber-700 bg-amber-50'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <p className="font-medium text-sm text-stone-900">
                    {method === 'ONLINE' ? 'Pay Online' : 'Pay on Arrival'}
                  </p>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {method === 'ONLINE' ? 'Secure Paystack checkout' : 'Pay at check-in'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Special requests */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Special Requests <span className="text-stone-400">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Late check-in, dietary requirements..."
              className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 resize-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              disabled={!checkIn || !checkOut || nights <= 0}
              className="flex-1"
            >
              {paymentMethod === 'ONLINE' && total > 0
                ? `Pay ${formatCurrency(total)}`
                : 'Confirm Booking'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
