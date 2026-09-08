'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { Search, Mail, Phone, Plus, ShieldCheck, ShieldOff } from 'lucide-react';
import AddAdministratorModal from './AddAdministratorModal';

interface Administrator {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  createdAt: string;
}

export default function AdministratorsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [admins, setAdmins] = useState<Administrator[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (user && user.role !== 'SUPER_ADMIN') router.replace('/admin/dashboard');
  }, [user, router]);

  async function fetchAdmins() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (search) params.set('search', search);
      const { data } = await api.get(`/administrators?${params}`);
      setAdmins(data.data);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchAdmins(); }, [page]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchAdmins(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  async function handleToggleActive(admin: Administrator) {
    setActionError('');
    setActionLoading(admin.id);
    try {
      await api.patch(`/administrators/${admin.id}/${admin.isActive ? 'deactivate' : 'activate'}`);
      fetchAdmins();
    } catch (err: any) {
      setActionError(err.response?.data?.message ?? 'Action failed. Please try again.');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleRoleChange(admin: Administrator, role: 'ADMIN' | 'SUPER_ADMIN') {
    if (role === admin.role) return;
    setActionError('');
    setActionLoading(admin.id);
    try {
      await api.patch(`/administrators/${admin.id}`, { role });
      fetchAdmins();
    } catch (err: any) {
      setActionError(err.response?.data?.message ?? 'Action failed. Please try again.');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDelete(admin: Administrator) {
    if (!confirm(`Delete ${admin.firstName} ${admin.lastName}? This cannot be undone.`)) return;
    setActionError('');
    setActionLoading(admin.id);
    try {
      await api.delete(`/administrators/${admin.id}`);
      fetchAdmins();
    } catch (err: any) {
      setActionError(err.response?.data?.message ?? 'Could not delete administrator.');
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900">Administrators</h1>
          <p className="text-stone-500 mt-1">{total} administrator{total !== 1 ? 's' : ''} with dashboard access</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="h-4 w-4" /> Add Administrator
        </Button>
      </div>

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {actionError && (
        <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">{actionError}</div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-stone-100 rounded-xl animate-pulse" />)}
        </div>
      ) : admins.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-stone-500">No administrators found</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {admins.map((admin) => {
            const isSelf = admin.id === user?.id;
            return (
              <Card key={admin.id}>
                <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center text-xs font-bold text-stone-500 flex-shrink-0">
                      {admin.firstName[0]}{admin.lastName[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-stone-900">{admin.firstName} {admin.lastName}</p>
                        {isSelf && <Badge variant="outline">You</Badge>}
                        <Badge variant={admin.role === 'SUPER_ADMIN' ? 'warning' : 'secondary'}>
                          {admin.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                        </Badge>
                        <Badge variant={admin.isActive ? 'success' : 'destructive'}>
                          {admin.isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-stone-500 mt-1">
                        <Mail className="h-3 w-3" /><span>{admin.email}</span>
                      </div>
                      {admin.phone && (
                        <div className="flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                          <Phone className="h-3 w-3" /><span>{admin.phone}</span>
                        </div>
                      )}
                      <p className="text-xs text-stone-400 mt-0.5">Added {formatDate(admin.createdAt)}</p>
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={admin.role}
                        disabled={actionLoading === admin.id}
                        onChange={(e) => handleRoleChange(admin, e.target.value as 'ADMIN' | 'SUPER_ADMIN')}
                        className="h-8 rounded-md border border-stone-300 bg-white px-2 text-xs font-medium text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-700"
                      >
                        <option value="ADMIN">Admin</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                      </select>
                      <Button
                        size="sm"
                        variant="outline"
                        loading={actionLoading === admin.id}
                        onClick={() => handleToggleActive(admin)}
                      >
                        {admin.isActive ? <ShieldOff className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                        {admin.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-200 text-red-700 hover:bg-red-50"
                        loading={actionLoading === admin.id}
                        onClick={() => handleDelete(admin)}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="flex items-center text-sm text-stone-500 px-3">{page} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      {showAddModal && (
        <AddAdministratorModal onClose={() => setShowAddModal(false)} onCreated={fetchAdmins} />
      )}
    </div>
  );
}
