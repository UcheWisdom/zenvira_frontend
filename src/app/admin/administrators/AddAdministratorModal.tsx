'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function AddAdministratorModal({ onClose, onCreated }: Props) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'SUPER_ADMIN'>('ADMIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    setLoading(true);
    try {
      await api.post('/administrators', {
        firstName,
        lastName,
        email,
        password,
        phone: phone || undefined,
        role,
      });
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not create administrator. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = firstName && lastName && email && password.length >= 8;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <h2 className="font-display text-xl font-bold text-stone-900">Add Administrator</h2>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-stone-100">
            <X className="h-5 w-5 text-stone-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">First Name</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Last Name</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Phone <span className="text-stone-400">(optional)</span>
            </label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Temporary Password</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="text-xs text-stone-400 mt-1">At least 8 characters. Share this with them securely.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Access Level</label>
            <div className="grid grid-cols-2 gap-3">
              {([['ADMIN', 'Admin', 'Manage rooms, bookings & guests'], ['SUPER_ADMIN', 'Super Admin', 'Full access incl. administrators & reports']] as const).map(([val, label, desc]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRole(val)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    role === val ? 'border-amber-700 bg-amber-50' : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <p className="font-medium text-sm text-stone-900">{label}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button onClick={handleSubmit} loading={loading} disabled={!canSubmit} className="flex-1">
              Create Administrator
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
