import { Badge } from '@/components/ui/badge';
import { BookingStatus } from '@/types';

const statusConfig: Record<BookingStatus, { label: string; variant: any }> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  CONFIRMED: { label: 'Confirmed', variant: 'success' },
  CHECKED_IN: { label: 'Checked In', variant: 'default' },
  CHECKED_OUT: { label: 'Checked Out', variant: 'secondary' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' },
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
