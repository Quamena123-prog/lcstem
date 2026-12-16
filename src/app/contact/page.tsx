'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, Loader2, MessageSquare, Reply, Users } from 'lucide-react';
import ScrollReveal from '@/components/ui/ScrollReveal';

const TOPICS = [
  'General question',
  'Joining LC STEM',
  'Programs & majors',
  'Opportunities & internships',
  'Connect with a student',
  'Partnerships & sponsors',
  'Share a win or update',
] as const;

const PROGRAMS = ['Computer Information Systems', 'Biology', 'Mathematics', 'Not sure yet'];

type Status = 'idle' | 'sending' | 'done' | 'error';

function ContactFormContent() {
  const searchParams = useSearchParams();
  const studentParam = searchParams.get('student');

  const [topic, setTopic] = useState<string>(studentParam ? 'Connect with a student' : 'General question');
  const [message, setMessage] = useState(
    studentParam
      ? `Hello! I would like to connect with ${studentParam} about their research, projects and experience in LC STEM.`
      : '',
  );
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          major: form.get('major'),
          website: form.get('website'),
          subscribe: form.get('subscribe') === 'on',
          topic,
          message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Your message could not be sent. Please try again.');
      setSentTo(String(form.get('email') || ''));
      setStatus('done');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your message could not be sent. Please try again.');
      setStatus('error');
    }
  }

  const field =
    'w-full rounded-2xl border border-gray-200 bg-gray-50/80 px-4 py-3.5 font-sans text-sm sm:text-base text-gray-900 focus:outline-none focus:border-purple-500 focus:bg-white transition-all';
  const label = 'font-mono text-xs font-bold uppercase tracking-wider text-gray-800 block';

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

        {/* Left Column: Send an Inquiry (7 cols) */}
        <ScrollReveal className="lg:col-span-7 overflow-hidden rounded-3xl border border-gray-200/90 bg-white shadow-xl">
          <div className="hero-obsidian-bg relative px-8 py-8 md:px-10 text-white">
            {studentParam && (
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-purple-100 ring-1 ring-white/20">
                <Users className="h-3.5 w-3.5" aria-hidden /> Connecting with {studentParam}
              </div>
            )}
            <h2 className="flex items-center gap-3 font-serif text-2xl sm:text-3xl font-extrabold">
              <MessageSquare className="h-7 w-7 text-[#e3fc51]" aria-hidden /> Send an Inquiry
            </h2>
            <p className="mt-2 max-w-xl text-sm text-gray-300">
              Questions about programs, opportunities, joining LC STEM or a student you&apos;d like to meet? Send it here and
              it goes straight to our team.
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-purple-100">
              <li className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-[#e3fc51]" aria-hidden /> Goes to info@lcstem.com</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#e3fc51]" aria-hidden /> You get a confirmation email</li>
              <li className="flex items-center gap-1.5"><Reply className="h-3.5 w-3.5 text-[#e3fc51]" aria-hidden /> We reply to your email</li>
            </ul>
          </div>

          <div className="p-8 md:p-10">
            {status === 'done' ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                role="status"
                className="space-y-4 py-6 text-center"
              >
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
                  <CheckCircle2 className="h-8 w-8 text-purple-600" aria-hidden />
                </span>
                <h3 className="font-serif text-2xl font-extrabold text-gray-900">Message sent!</h3>
                <p className="mx-auto max-w-md text-sm text-gray-600">
                  Thanks for reaching out. We&apos;ve sent a confirmation to <b>{sentTo}</b>, and someone from LC STEM will
                  reply there soon.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-5 py-2 text-sm font-bold text-purple-700 hover:bg-purple-100"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
                </div>

                <fieldset className="space-y-3">
                  <legend className={label}>What&apos;s it about?</legend>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((t) => (
                      <label
                        key={t}
                        className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 py-1.5 text-xs font-bold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-purple-500 ${
                          topic === t
                            ? 'border-purple-600 bg-purple-600 text-white'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-purple-300 hover:text-purple-700'
                        }`}
                      >
                        <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} className="sr-only" />
                        {t}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="name" className={label}>Your name</label>
                    <input id="name" name="name" type="text" required maxLength={80} autoComplete="name" className={field} placeholder="Jane Doe" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className={label}>Your email</label>
                    <input id="email" name="email" type="email" required autoComplete="email" className={field} placeholder="jane@example.com" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="major" className={label}>
                    Program <span className="normal-case tracking-normal font-sans font-normal text-gray-500">(optional)</span>
                  </label>
                  <select id="major" name="major" defaultValue="" className={`${field} cursor-pointer`}>
                    <option value="">Choose a program</option>
                    {PROGRAMS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-end justify-between">
                    <label htmlFor="message" className={label}>Your message</label>
                    <span className="font-mono text-xs text-gray-400" aria-live="polite">{message.length}/4000</span>
                  </div>
                  <textarea
                    id="message"
                    required
                    minLength={10}
                    maxLength={4000}
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={field}
                    placeholder="Tell us what you're looking for, and anything that helps us point you to the right person."
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-purple-100 bg-purple-50/60 p-4 text-sm text-gray-700">
                  <input type="checkbox" name="subscribe" className="mt-0.5 h-4 w-4 accent-purple-600" />
                  <span>
                    <b className="text-gray-900">Email me LC STEM updates.</b> New opportunities, student wins and events. Unsubscribe anytime.
                  </span>
                </label>

                {status === 'error' && (
                  <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="btn-gradient-lime flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-4 font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0B051D] shadow-lg transition-all hover:opacity-95 disabled:opacity-60"
                >
                  {status === 'sending' ? (
                    <>Sending… <Loader2 className="h-4 w-4 animate-spin" aria-hidden /></>
                  ) : (
                    <>Send Message <Send className="h-4 w-4" aria-hidden /></>
                  )}
                </button>
              </form>
            )}
          </div>
        </ScrollReveal>

        {/* Right Column: Office Details & Campus Tours */}
        <div className="lg:col-span-5 space-y-6">
          {/* Innovation Hub & Contact Card */}
          <ScrollReveal className="bg-white border border-gray-200/90 rounded-3xl p-8 shadow-xl space-y-6 hover:border-purple-300 transition-all duration-300">
            <div className="space-y-1 border-b border-gray-100 pb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
                Department Office
              </span>
              <h3 className="font-serif text-2xl font-bold text-gray-900 flex items-center gap-2 pt-2">
                <MapPin className="h-5 w-5 text-purple-600" /> Innovation Hub
              </h3>
            </div>

            <div className="space-y-5 font-sans text-sm sm:text-base text-gray-700">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0 mt-0.5">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Headquarters</h4>
                  <p className="text-gray-600 leading-normal font-sans">
                    Duncan Science Building, Room 102<br />
                    701 W Monroe St, Salisbury, NC 28144
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-gray-100 pt-4">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0 mt-0.5">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Direct Email</h4>
                  <a href="mailto:info@lcstem.com" className="text-gray-600 font-sans hover:text-purple-700 underline-offset-4 hover:underline">info@lcstem.com</a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-gray-100 pt-4">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0 mt-0.5">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Direct Phone</h4>
                  <p className="text-gray-600 font-sans">(704) 216-6000 ext. 6102</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-gray-100 pt-4">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0 mt-0.5">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Office Hours</h4>
                  <p className="text-gray-600 font-sans">
                    Monday – Friday: 9:00 AM – 5:00 PM EST
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Campus Visits Note Card */}
          <ScrollReveal delay={0.1} className="bg-gradient-to-br from-[#0C0614] via-[#12072B] to-[#0C0614] border border-purple-500/30 rounded-3xl p-8 md:p-10 text-white space-y-4 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="btn-gradient-lime font-mono text-xs font-extrabold uppercase tracking-wider text-[#0B051D] px-3.5 py-1 rounded-full shadow-sm">
                Lab Tours
              </span>
              <MapPin className="h-5 w-5 text-[#e3fc51]" />
            </div>
            
            <h3 className="font-serif text-2xl font-extrabold text-white pt-1">
              Campus &amp; Laboratory Visits
            </h3>
            
            <p className="font-sans text-sm sm:text-base text-gray-300 leading-relaxed">
              Admissions tours of our labs, computer centers, and science classrooms can be booked through the Livingstone College Welcome Center. Be sure to request a specialized tour of the Duncan Science Building.
            </p>
          </ScrollReveal>
        </div>

      </div>
    </section>
  );
}

export default function ContactPage() {
  return (
    <div className="w-full bg-[#FAF9F6] pb-24 font-sans text-gray-900">
      
      {/* 01 — Dark Obsidian Hero */}
      <section className="relative hero-obsidian-bg border-b border-white/10 pt-32 pb-20 md:pt-40 md:pb-28 text-white text-center overflow-hidden">
        <div className="absolute top-10 left-1/4 w-96 h-96 rounded-full bg-purple-600/15 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-5 right-1/4 w-96 h-96 rounded-full bg-pink-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 z-0 grid-pattern-dark opacity-30 pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full glass-pill-badge px-4 py-2 text-xs sm:text-sm text-purple-200">
            <Mail className="h-4 w-4 text-[#e3fc51]" /> Admissions &amp; Connect
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white uppercase leading-none">
            Contact <span className="text-gradient-purple-pink">LC STEM</span>
          </h1>
          <p className="mx-auto max-w-2xl font-sans text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed font-normal">
            Have questions about program curricula, summer research fellowships, or hackathons? Reach out directly to our department team.
          </p>
        </div>
      </section>

      {/* 02 — Main Contact Form wrapped in Suspense */}
      <Suspense fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center font-mono text-sm text-gray-500">
          Loading contact form...
        </div>
      }>
        <ContactFormContent />
      </Suspense>

    </div>
  );
}
