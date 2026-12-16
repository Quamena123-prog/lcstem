'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Briefcase, CalendarCheck, Mail, Mic, PartyPopper, Sparkles } from 'lucide-react';

const SHEPPY_URL = 'https://getsheppy.com';
// Shep's portrait, served by Sheppy's own site
const SHEP_IMG = 'https://getsheppy.com/apple-icon.png';

const tips = [
  'Woof! I read your Gmail (read-only) and track every application for you.',
  'Got an interview email? I move that card to “Interview” all by myself.',
  'Every Mon, Wed and Fri I fetch fresh internships you haven’t applied to yet.',
  'Want practice? I’ll give you a timed interview question and score your answer.',
  'Sundays I send a recap: applications, replies and deadlines. Good dog stuff.',
];

const features = [
  { icon: Mail, label: 'Auto-tracks from Gmail' },
  { icon: Briefcase, label: 'Fresh picks 3× a week' },
  { icon: Sparkles, label: 'Autofills applications' },
  { icon: Mic, label: 'Interview practice' },
  { icon: CalendarCheck, label: 'Sunday recap' },
];

const stages = ['Applied', 'Interview', 'Offer'] as const;
const inbox = [
  'Thanks for applying to the Summer Internship!',
  'We’d love to schedule your interview 🎉',
  'Congratulations, you got the offer! 🥳',
];

type Heart = { id: number; x: number };

export default function SheppyCard() {
  const reduce = Boolean(useReducedMotion());
  const [tip, setTip] = useState(0);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const [pets, setPets] = useState(0);
  const [stage, setStage] = useState(-1);
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // The image can fail before React hydrates and attaches onError
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setImgFailed(true);
  }, []);
  const heartId = useRef(0);

  // Clear old hearts after they float away
  useEffect(() => {
    if (!hearts.length) return;
    const t = setTimeout(() => setHearts((h) => h.slice(1)), 1200);
    return () => clearTimeout(t);
  }, [hearts]);

  const petShep = () => {
    setPets((p) => p + 1);
    setTip((t) => (t + 1) % tips.length);
    if (!reduce) {
      heartId.current += 1;
      setHearts((h) => [...h, { id: heartId.current, x: Math.round(Math.random() * 60 - 30) }]);
    }
  };

  const nextEmail = () => setStage((s) => (s >= stages.length - 1 ? -1 : s + 1));
  const done = stage === stages.length - 1;

  return (
    <section
      aria-labelledby="sheppy-heading"
      className="relative mt-10 overflow-hidden rounded-3xl border border-yellow-300 bg-[#FFD43B] p-7 shadow-lg md:p-10"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/25 blur-2xl" />
      <div className="relative grid items-center gap-10 lg:grid-cols-[auto_1fr_minmax(0,22rem)]">
        {/* Shep + speech bubble */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <AnimatePresence>
              {hearts.map((h) => (
                <motion.span
                  key={h.id}
                  aria-hidden
                  initial={{ opacity: 1, y: 0, x: h.x, scale: 0.6 }}
                  animate={{ opacity: 0, y: -90, scale: 1.3 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="pointer-events-none absolute left-1/2 top-2 -ml-3 text-2xl"
                >
                  ❤️
                </motion.span>
              ))}
            </AnimatePresence>
            <motion.button
              type="button"
              onClick={petShep}
              aria-label="Pet Shep the dog for a tip"
              whileHover={reduce ? undefined : { rotate: [0, -6, 6, -4, 0], transition: { duration: 0.6 } }}
              whileTap={reduce ? undefined : { scale: 0.92 }}
              animate={reduce ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="block h-36 w-36 cursor-pointer overflow-hidden rounded-full border-4 border-white bg-[#cfe3ff] shadow-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-gray-900"
            >
              {imgFailed ? (
                <span role="img" aria-label="Shep, Sheppy's dog mascot" className="flex h-full w-full items-center justify-center text-7xl">
                  🐶
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  ref={imgRef}
                  src={SHEP_IMG}
                  alt="Shep, Sheppy's dog mascot"
                  width={180}
                  height={180}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </motion.button>
          </div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-gray-900/70">
            {pets === 0 ? 'Tap Shep to pet him 🐾' : `Pets given: ${pets} 🐾`}
          </p>
        </div>

        {/* Pitch */}
        <div className="space-y-4 text-gray-900">
          <span className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-3 py-1 font-mono text-xs font-bold text-[#FFD43B]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Student tool we love
          </span>
          <h2 id="sheppy-heading" className="font-serif text-3xl font-extrabold leading-tight md:text-4xl">
            Meet Shep, your internship-hunting sidekick.
          </h2>
          <div className="relative rounded-2xl bg-white px-5 py-4 shadow-md" aria-live="polite">
            <span className="absolute -left-2 top-6 hidden h-4 w-4 rotate-45 bg-white lg:block" aria-hidden />
            <AnimatePresence mode="wait">
              <motion.p
                key={tip}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="text-sm font-semibold leading-relaxed"
              >
                {tips[tip]}
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="text-sm leading-relaxed text-gray-800">
            <strong>Sheppy</strong> keeps internship season organized so you can spend less time on spreadsheets and
            more time landing offers. It&apos;s free for students.
          </p>
          <ul className="flex flex-wrap gap-2">
            {features.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-900/10 bg-white/70 px-3 py-1.5 text-xs font-bold"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
              </li>
            ))}
          </ul>
          <a
            href={SHEPPY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#2B3DE0] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gray-900"
          >
            Try it free at getsheppy.com
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>

        {/* Mini tracker demo */}
        <div className="rounded-2xl bg-white p-5 shadow-xl">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-gray-500">See how it works</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {stages.map((s, i) => (
              <div
                key={s}
                className={`flex min-h-24 flex-col rounded-xl border-2 border-dashed p-2 transition-colors ${
                  stage === i ? 'border-[#2B3DE0] bg-blue-50' : 'border-gray-200'
                }`}
              >
                <span className="text-center text-[11px] font-bold text-gray-600">{s}</span>
                {stage === i && (
                  <motion.div
                    layoutId="sheppy-demo-card"
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className="mt-2 rounded-lg bg-gray-900 px-2 py-2 text-center text-[11px] font-bold leading-tight text-white"
                  >
                    Your Dream Co.
                  </motion.div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 min-h-10 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700" aria-live="polite">
            {stage < 0 ? (
              <span>Your inbox is quiet… send an email and watch Shep sort it.</span>
            ) : (
              <span>
                <Mail className="mr-1 inline h-3.5 w-3.5" aria-hidden /> <strong>New email:</strong> {inbox[stage]}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={nextEmail}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-sm font-bold text-[#FFD43B] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3DE0]"
          >
            {done ? (
              <>
                <PartyPopper className="h-4 w-4" aria-hidden /> Offer! Play again
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" aria-hidden /> {stage < 0 ? 'Send an email' : 'Next email'}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
