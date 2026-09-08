'use client';

import { Suspense, useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { setAccessToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Mail } from 'lucide-react';

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const { refreshUser } = useAuth();

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  function handleDigit(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const val = value.slice(-1);
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    if (val && index < 5) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, code });
      setAccessToken(data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      await refreshUser();
      router.push(['ADMIN', 'SUPER_ADMIN'].includes(data.user?.role) ? '/admin/dashboard' : '/user/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Verification failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError('');
    try {
      await api.post('/auth/resend-otp', { email });
      setSuccess('A new code has been sent to your email.');
      setCountdown(60);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to resend');
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
        <Link href="/" className="block mb-8">
          <span className="font-display text-2xl font-bold text-stone-900">
            Zen<span className="text-amber-700">vira</span>
          </span>
        </Link>

        <div className="h-14 w-14 rounded-full bg-amber-100 flex items-center justify-center mb-6">
          <Mail className="h-7 w-7 text-amber-700" />
        </div>

        <h2 className="text-2xl font-semibold text-stone-900 mb-2">Check your email</h2>
        <p className="text-stone-500 text-sm mb-8">
          We sent a 6-digit code to{' '}
          <span className="font-medium text-stone-900">{email || 'your email'}</span>.
          Enter it below to verify your account.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="flex justify-center gap-2 mb-6">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                size={1}
                value={d}
                onChange={(e) => handleDigit(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                style={{ width: '2.75rem', height: '3rem', flexShrink: 0 }}
                className="rounded-md border border-stone-300 text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-amber-700 focus:ring-offset-1 transition-colors"
              />
            ))}
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            loading={loading}
            disabled={digits.join('').length < 6}
          >
            Verify Email
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-stone-500">
          Didn&apos;t receive the code?{' '}
          {countdown > 0 ? (
            <span className="text-stone-400">Resend in {countdown}s</span>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              className="text-amber-700 hover:underline font-medium disabled:opacity-50"
            >
              {resending ? 'Sending...' : 'Resend code'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="h-8 w-8 rounded-full border-2 border-amber-700 border-t-transparent animate-spin" /></div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}
