'use client';

import { Send } from 'lucide-react';
import ScrollReveal from '@/components/ui/ScrollReveal';
import SubscribeForm from '@/components/ui/SubscribeForm';

export default function NewsletterSection() {
  return (
    <section className="bg-slate-100/90 py-24 md:py-32 text-gray-900 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <ScrollReveal className="relative bg-white border border-gray-200 rounded-3xl p-10 md:p-20 text-center shadow-2xl overflow-hidden">
          {/* Tech grid backdrop */}
          <div className="absolute inset-0 z-0 grid-pattern opacity-30 pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 border border-purple-200 px-4 py-2 text-xs sm:text-sm font-bold text-purple-800">
              <Send className="h-4 w-4 text-purple-600 animate-pulse" /> Stay in the loop
            </div>

            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 uppercase leading-tight">
              Subscribe to <span className="text-purple-600">STEM Hub</span>
            </h2>

            <p className="font-sans text-sm sm:text-base md:text-lg text-gray-600 leading-relaxed">
              Get an email whenever something new goes up on LC STEM: internships, scholarships, hackathons, research, student wins and events, with a link straight to it.
            </p>

            <SubscribeForm />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
