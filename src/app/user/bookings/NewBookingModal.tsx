'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Room } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { DateStayPicker } from '@/components/ui/date-stay-picker';
import { RoomTypeBadge } from '@/components/shared/RoomTypeBadge';
import { formatCurrency, calculateNights } from '@/lib/utils';
import { X, ChevronRight } from 'lucide-react';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function NewBookingModal({ onClose, onCreated }: Props) {
  const [step, setStep] = useState<'select-room' | 'details'>('select-room');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'ON_SITE'>('ONLINE');
  const [guestCount, setGuestCount] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const total = selectedRoom ? nights * Number(selectedRoom.pricePerNight) : 0;

  useEffect(() => {
    const params = new URLSearchParams();
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    api.get(`/rooms?${params}&limit=50`).then(({ data }) => setRooms(data.data));
  }, [checkIn, checkOut]);

  async function handleSubmit() {
    if (!selectedRoom || !checkIn || !checkOut) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/bookings', {
        roomId: selectedRoom.id,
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
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <h2 className="font-display text-xl font-bold text-stone-900">
            {step === 'select-room' ? 'Select a Room' : 'Booking Details'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-stone-100">
            <X className="h-5 w-5 text-stone-500" />
          </button>
        </div>

        <div className="p-6">
          {step === 'select-room' ? (
            <>
              <div className="mb-6">
                <DateStayPicker
                  checkIn={checkIn}
                  checkOut={checkOut}
                  onCheckInChange={setCheckIn}
                  onCheckOutChange={setCheckOut}
                />
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedRoom?.id === room.id
                        ? 'border-amber-700 bg-amber-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-stone-900">{room.name}</span>
                        <RoomTypeBadge type={room.type} />
                      </div>
                      <p className="text-xs text-stone-500">Room {room.roomNumber} · Floor {room.floor} · {room.capacity} guests</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-700">{formatCurrency(Number(room.pricePerNight))}</p>
                      <p className="text-xs text-stone-400">per night</p>
                    </div>
                  </div>
                ))}
                {rooms.length === 0 && (
                  <p className="text-center text-stone-500 py-6 text-sm">
                    {checkIn && checkOut ? 'No rooms available for these dates' : 'Select dates to see available rooms'}
                  </p>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <Button
                  disabled={!selectedRoom || !checkIn || !checkOut || nights <= 0}
                  onClick={() => setStep('details')}
                >
                  Continue <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Summary */}
              <div className="bg-stone-50 rounded-xl p-4 mb-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-stone-900">{selectedRoom?.name}</p>
                    <p className="text-sm text-stone-500">{checkIn} → {checkOut}</p>
                  </div>
                  <button onClick={() => setStep('select-room')} className="text-xs text-amber-700 hover:underline">
                    Change
                  </button>
                </div>
                <div className="flex justify-between text-sm text-stone-600 border-t border-stone-200 pt-3">
                  <span>{nights} night{nights > 1 ? 's' : ''} × {formatCurrency(Number(selectedRoom?.pricePerNight))}</span>
                  <span className="font-bold text-stone-900">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Number of Guests</label>
                  <Input
                    type="number"
                    min={1}
                    max={selectedRoom?.capacity ?? 2}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Payment Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    {([['ONLINE', 'Pay Online', 'Paystack checkout'], ['ON_SITE', 'Pay on Arrival', 'Pay at check-in']] as const).map(([val, label, desc]) => (
                      <button
                        key={val}
                        onClick={() => setPaymentMethod(val)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          paymentMethod === val
                            ? 'border-amber-700 bg-amber-50'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <p className="font-medium text-sm text-stone-900">{label}</p>
                        <p className="text-xs text-stone-500 mt-0.5">{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">
                    Special Requests <span className="text-stone-400">(optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Dietary requirements, room preferences..."
                    className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:ring-offset-1 resize-none"
                  />
                </div>
              </div>

              {error && (
                <div className="mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <Button variant="outline" onClick={() => setStep('select-room')} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleSubmit} loading={loading} className="flex-1">
                  {paymentMethod === 'ONLINE' ? `Pay ${formatCurrency(total)}` : `Confirm Booking`}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
