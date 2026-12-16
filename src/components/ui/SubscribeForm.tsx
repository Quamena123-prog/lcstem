'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Lock, Send } from 'lucide-react';

type Variant = 'section' | 'footer';
type Status = 'idle' | 'sending' | 'done' | 'error';

const MAJORS = [
  { value: '', label: 'Your major (optional)' },
  { value: 'cis', label: 'Computer Information Systems' },
  { value: 'biology', label: 'Biology' },
  { value: 'mathematics', label: 'Mathematics' },
];

export default function SubscribeForm({ variant = 'section' }: { variant?: Variant }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [doneName, setDoneName] = useState('');
  const footer = variant === 'footer';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setDoneName(String(payload.firstName || '').trim());
      setStatus('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div
        role="status"
        className={
          footer
            ? 'flex items-start gap-2 rounded-2xl border border-lime-300/30 bg-lime-300/10 p-3 text-sm text-lime-100'
            : 'flex items-start gap-3 rounded-2xl border border-purple-200 bg-purple-50 p-5 text-left text-sm sm:text-base text-purple-900'
        }
      >
        <CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${footer ? 'text-lime-300' : 'text-purple-600'}`} aria-hidden />
        <span>
          <b>You&apos;re in{doneName ? `, ${doneName}` : ''}! 🎉</b> Check your inbox for a welcome email. If you don&apos;t
          see it in a minute, look in Promotions or Spam.
        </span>
      </div>
    );
  }

  const input = footer
    ? 'w-full rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-purple-400 focus:bg-purple-950/40 focus:outline-none transition-all'
    : 'w-full rounded-full border border-gray-300 bg-gray-50 px-5 py-3.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 focus:border-purple-600 focus:bg-white focus:outline-none transition-colors';

  return (
    <form onSubmit={handleSubmit} className={footer ? 'space-y-2.5' : 'space-y-3 pt-4 text-left'} noValidate={false}>
      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={footer ? 'space-y-2.5' : 'grid grid-cols-1 gap-3 sm:grid-cols-2'}>
        <label className="block">
          <span className="sr-only">First name</span>
          <input name="firstName" type="text" required maxLength={60} autoComplete="given-name" placeholder="First name" className={input} />
        </label>
        {!footer && (
          <label className="block">
            <span className="sr-only">Last name (optional)</span>
            <input name="lastName" type="text" maxLength={60} autoComplete="family-name" placeholder="Last name (optional)" className={input} />
          </label>
        )}
      </div>

      <div className={footer ? 'relative' : 'grid grid-cols-1 gap-3 sm:grid-cols-2'}>
        <label className="block">
          <span className="sr-only">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={footer ? 'email@example.com' : 'Your email address'}
            className={`${input} ${footer ? 'pr-12' : ''}`}
          />
        </label>
        {footer ? (
          <button
            type="submit"
            disabled={status === 'sending'}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full btn-gradient-lime shadow-lg disabled:opacity-60"
            aria-label="Subscribe"
          >
            {status === 'sending' ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#0B051D]" aria-hidden />
            ) : (
              <Send className="h-4 w-4 text-[#0B051D]" aria-hidden />
            )}
          </button>
        ) : (
          <label className="block">
            <span className="sr-only">Your major (optional)</span>
            <select name="major" defaultValue="" className={`${input} cursor-pointer`}>
              {MAJORS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {!footer && (
        <button
          type="submit"
          disabled={status === 'sending'}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full btn-gradient-lime px-9 py-4 text-sm sm:text-base font-extrabold tracking-wider shadow-xl transition-all disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Subscribing…
            </>
          ) : (
            <>
              Subscribe <Send className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
      )}

      {status === 'error' && (
        <p role="alert" className={`text-sm font-semibold ${footer ? 'pl-2 text-pink-300' : 'text-center text-red-600'}`}>
          {error}
        </p>
      )}

      <span
        className={`flex items-center font-mono text-xs ${footer ? 'pl-2 text-slate-400' : 'justify-center pt-1 text-gray-500'}`}
      >
        <Lock className="mr-1 inline h-3 w-3" aria-hidden /> No spam. Unsubscribe anytime.
      </span>
    </form>
  );
}
