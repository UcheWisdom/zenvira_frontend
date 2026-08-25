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
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight, X } from 'lucide-react';

const ROOM_TYPES: RoomType[] = ['STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL'];

const DEFAULT_AMENITIES = ['Free WiFi', 'Air Conditioning', 'Room Service', 'TV', 'Mini Bar', 'Safe', 'Bathrobe'];

function RoomForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<Room>;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    roomNumber: initial?.roomNumber ?? '',
    name: initial?.name ?? '',
    type: initial?.type ?? 'STANDARD' as RoomType,
    description: initial?.description ?? '',
    pricePerNight: initial?.pricePerNight?.toString() ?? '',
    capacity: initial?.capacity?.toString() ?? '2',
    floor: initial?.floor?.toString() ?? '1',
    images: initial?.images?.join('\n') ?? '',
    amenities: initial?.amenities ?? [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function toggleAmenity(a: string) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSave({
        ...form,
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        floor: Number(form.floor),
        images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
      });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to save room');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Room Number</label>
          <Input placeholder="101" value={form.roomNumber} onChange={(e) => setForm((f) => ({ ...f, roomNumber: e.target.value }))} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Room Name</label>
          <Input placeholder="Ocean View Suite" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as RoomType }))}
            className="flex h-10 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            {ROOM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Price / Night (₦)</label>
          <Input type="number" min="0" placeholder="50000" value={form.pricePerNight} onChange={(e) => setForm((f) => ({ ...f, pricePerNight: e.target.value }))} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Capacity (guests)</label>
          <Input type="number" min="1" value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Floor</label>
          <Input type="number" min="1" value={form.floor} onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))} required />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Description</label>
        <textarea rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} required
          className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 resize-none" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Image URLs (one per line)</label>
        <textarea rows={2} value={form.images} onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))}
          placeholder="https://example.com/image.jpg"
          className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 resize-none" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">Amenities</label>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_AMENITIES.map((a) => (
            <button type="button" key={a} onClick={() => toggleAmenity(a)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                form.amenities.includes(a) ? 'bg-amber-700 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >{a}</button>
          ))}
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading}>{initial?.id ? 'Save Changes' : 'Create Room'}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function fetchRooms() {
    setLoading(true);
    const { data } = await api.get(`/rooms/admin?page=${page}&limit=12`);
    setRooms(data.data);
    setTotalPages(data.totalPages);
    setLoading(false);
  }

  useEffect(() => { fetchRooms(); }, [page]);

  async function handleCreate(dto: any) {
    await api.post('/rooms', dto);
    setShowForm(false);
    fetchRooms();
  }

  async function handleUpdate(dto: any) {
    await api.patch(`/rooms/${editing!.id}`, dto);
    setEditing(null);
    fetchRooms();
  }

  async function handleToggle(id: string) {
    setActionLoading(id);
    await api.patch(`/rooms/${id}/toggle-availability`);
    setActionLoading(null);
    fetchRooms();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this room? This cannot be undone.')) return;
    await api.delete(`/rooms/${id}`);
    fetchRooms();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">Rooms</h1>
          <p className="text-stone-500 mt-1">Manage hotel rooms and availability.</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditing(null); }}>
          <Plus className="h-4 w-4" /> Add Room
        </Button>
      </div>

      {(showForm || editing) && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-stone-900">{editing ? 'Edit Room' : 'New Room'}</h2>
              <button onClick={() => { setShowForm(false); setEditing(null); }} className="p-1 hover:bg-stone-100 rounded">
                <X className="h-4 w-4" />
              </button>
            </div>
            <RoomForm
              initial={editing ?? undefined}
              onSave={editing ? handleUpdate : handleCreate}
              onCancel={() => { setShowForm(false); setEditing(null); }}
            />
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map((i) => <div key={i} className="h-48 bg-stone-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <Card key={room.id} className="overflow-hidden">
              {room.images?.[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={room.images[0]} alt={room.name} className="h-32 w-full object-cover" />
              )}
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-stone-900">{room.name}</p>
                    <p className="text-xs text-stone-500">Room {room.roomNumber} · Floor {room.floor}</p>
                  </div>
                  <RoomTypeBadge type={room.type} />
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-amber-700">{formatCurrency(Number(room.pricePerNight))}<span className="text-xs font-normal text-stone-400">/night</span></span>
                  <Badge variant={room.isAvailable ? 'success' : 'destructive'}>
                    {room.isAvailable ? 'Available' : 'Occupied'}
                  </Badge>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleToggle(room.id)}
                    loading={actionLoading === room.id}
                  >
                    {room.isAvailable ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                    {room.isAvailable ? 'Disable' : 'Enable'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setEditing(room); setShowForm(false); }}>
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-200 text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(room.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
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
