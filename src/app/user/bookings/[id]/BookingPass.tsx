'use client';

import { QRCodeSVG } from 'qrcode.react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { Booking } from '@/types';
import { CheckCircle2 } from 'lucide-react';

export function BookingPass({ booking }: { booking: Booking }) {
  const room = booking.room as any;
  const guestName = [booking.user?.firstName, booking.user?.lastName].filter(Boolean).join(' ');

  return (
    <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Booking Pass
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="bg-white p-2 rounded-lg border border-stone-200 shrink-0">
            <QRCodeSVG value={booking.id} size={96} />
          </div>
          <div className="flex-1 text-sm space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="success">PAID</Badge>
              <span className="text-stone-400 text-xs">#{booking.id.slice(0, 8).toUpperCase()}</span>
            </div>
            {guestName && <p className="font-semibold text-stone-900">{guestName}</p>}
            <p className="text-stone-600">{room?.name} · Room {room?.roomNumber}</p>
            <p className="text-stone-600">
              {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} · {booking.nights} night{booking.nights > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <p className="text-xs text-stone-400 mt-4 pt-3 border-t border-stone-100">
          Present this pass at the front desk to check in. Staff can scan the code or look up your booking ID.
        </p>
      </CardContent>
    </Card>
  );
}
