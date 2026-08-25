import { Badge } from '@/components/ui/badge';
import { RoomType } from '@/types';

const typeConfig: Record<RoomType, { label: string; variant: any }> = {
  STANDARD: { label: 'Standard', variant: 'secondary' },
  DELUXE: { label: 'Deluxe', variant: 'default' },
  SUITE: { label: 'Suite', variant: 'warning' },
  PRESIDENTIAL: { label: 'Presidential', variant: 'destructive' },
};

export function RoomTypeBadge({ type }: { type: RoomType }) {
  const config = typeConfig[type];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
