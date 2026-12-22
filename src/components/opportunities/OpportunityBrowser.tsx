'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  categories,
  compareOpportunities,
  getStatus,
  type Category,
  type Department,
  type Opportunity,
  type OpportunityStatus,
} from '@/data/opportunities';
import OpportunityCard, { useToday } from './OpportunityCard';
import { categoryMeta } from './meta';

interface OpportunityBrowserProps {
  department: Department;
  /** Every record for this department, including archived ones; date filtering happens here. */
  listings: Opportunity[];
  /** Render date (Eastern time); replaced by the visitor's date in the browser. */
  renderedOn: string;
}

const chip = (active: boolean) =>
  `inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
    active ? 'border-purple-500 bg-purple-600 text-white' : 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100'
  }`;

/** Searchable, filterable list for a department page, grouped by category, nearest deadline first. */
export default function OpportunityBrowser({ department, listings, renderedOn }: OpportunityBrowserProps) {
  const today = useToday(renderedOn);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Category['slug'] | 'all'>('all');

  const current = useMemo(
    () => listings.filter((o) => getStatus(o, today) !== 'closed').sort((a, b) => compareOpportunities(a, b, today)),
    [listings, today],
  );
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return current.filter(
      (o) =>
        (active === 'all' || o.category === active) &&
        (!q || [o.title, o.organization, o.location, o.description, o.eligibility].some((f) => f?.toLowerCase().includes(q))),
    );
  }, [current, active, query]);

  const counts = { open: 0, 'closing-soon': 0, 'opening-soon': 0, tba: 0, closed: 0 } as Record<OpportunityStatus, number>;
  for (const o of current) counts[getStatus(o, today)]++;
  const available = categories.filter((c) => current.some((o) => o.category === c.slug));
  const sections = categories
    .map((c) => ({ c, items: results.filter((o) => o.category === c.slug) }))
    .filter((s) => s.items.length > 0);

  return (
    <div className="pt-6 space-y-2">
      <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-sm space-y-4">
        <label className="relative block">
          <span className="sr-only">Search {department.label} opportunities</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by program, school, city, or keyword"
            className="w-full rounded-full border border-gray-300 bg-gray-50 py-3 pl-11 pr-11 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-600 focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </label>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap items-center gap-2">
          <button type="button" aria-pressed={active === 'all'} onClick={() => setActive('all')} className={chip(active === 'all')}>
            All <span className="opacity-75">{current.length}</span>
          </button>
          {available.map((c) => {
            const Icon = categoryMeta[c.slug].icon;
            return (
              <button key={c.slug} type="button" aria-pressed={active === c.slug} onClick={() => setActive(c.slug)} className={chip(active === c.slug)}>
                <Icon className="h-3.5 w-3.5" aria-hidden /> {c.label}{' '}
                <span className="opacity-75">{current.filter((o) => o.category === c.slug).length}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-500" aria-live="polite">
          {counts['closing-soon'] > 0 && (
            <>
              <strong className="text-amber-800">{counts['closing-soon']} closing soon</strong> ·{' '}
            </>
          )}
          {counts.open} open
          {counts['opening-soon'] > 0 && <> · {counts['opening-soon']} opening soon</>}
          {counts.tba > 0 && <> · {counts.tba} awaiting new dates</>}. Sorted by nearest deadline. Always confirm details on the
          official page before applying.
        </p>
      </div>

      {sections.length === 0 ? (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-gray-200 bg-white p-10 text-center">
          <p className="text-base text-gray-600">Nothing matches “{query}”. Try another word or category.</p>
        </div>
      ) : (
        sections.map(({ c, items }) => {
          const { icon: Icon, tile } = categoryMeta[c.slug];
          return (
            <section key={c.slug} id={c.slug} aria-labelledby={`${c.slug}-heading`} className="scroll-mt-20 pt-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <h2 id={`${c.slug}-heading`} className="flex items-center gap-3 font-serif text-2xl sm:text-3xl font-extrabold text-gray-900">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tile}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  {c.label} <span className="font-mono text-base text-gray-400">{items.length}</span>
                </h2>
                <Link
                  href={`/opportunities/${department.slug}/${c.slug}`}
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-900 transition-colors"
                >
                  Only {department.label} {c.label.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((o) => (
                  <OpportunityCard key={o.id} o={o} status={getStatus(o, today)} today={today} />
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
