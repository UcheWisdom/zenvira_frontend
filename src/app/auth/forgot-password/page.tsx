'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Info } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      if (data.dummyOtpMode && data.devOtpCode) setDevCode(data.devOtpCode);
      setStep('reset');
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, code, newPassword });
      router.push('/auth/login?reset=success');
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Reset failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
        <Link href="/auth/login" className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-900 mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>

        <h2 className="text-2xl font-semibold text-stone-900 mb-2">
          {step === 'email' ? 'Reset your password' : 'Enter reset code'}
        </h2>
        <p className="text-stone-500 text-sm mb-6">
          {step === 'email'
            ? "Enter your email and we'll send you a reset code."
            : `We sent a code to ${email}. Enter it below with your new password.`}
        </p>

        {devCode && (
          <div className="mb-4 p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-sm flex gap-2">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span><strong>Dev mode:</strong> Use code <strong className="font-mono">{devCode}</strong></span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </div>
            <Button type="submit" className="w-full" size="lg" loading={loading}>Send Reset Code</Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Reset Code</label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="123456" maxLength={6} />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">New Password</label>
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} placeholder="Min. 8 characters" />
            </div>
            <Button type="submit" className="w-full" size="lg" loading={loading}>Reset Password</Button>
          </form>
        )}
      </div>
    </div>
  );
}
