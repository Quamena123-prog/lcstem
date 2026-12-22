'use client';

import { useSyncExternalStore } from 'react';
import { ArrowUpRight, BadgeDollarSign, CalendarDays, CalendarPlus, Clock, FileText, GraduationCap, Home, MapPin } from 'lucide-react';
import {
  categories,
  formatDate,
  formatDeadline,
  formatOpens,
  formatProgramDates,
  statusLabels,
  todayET,
  type Opportunity,
  type OpportunityStatus,
} from '@/data/opportunities';
import { categoryMeta } from './meta';

const subscribeNoop = () => () => {};

/**
 * Today's date (Eastern time). On the server it's the render date; in the browser it's the visitor's
 * current date, so a cached page never shows a listing as open after its deadline.
 */
export function useToday(renderedOn: string): string {
  return useSyncExternalStore(subscribeNoop, todayET, () => renderedOn);
}

const statusStyles: Record<OpportunityStatus, string> = {
  open: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'closing-soon': 'bg-amber-50 text-amber-900 border-amber-300',
  'opening-soon': 'bg-sky-50 text-sky-800 border-sky-200',
  tba: 'bg-gray-100 text-gray-700 border-gray-200',
  closed: 'bg-gray-100 text-gray-500 border-gray-200',
};

export default function OpportunityCard({ o, status, today }: { o: Opportunity; status: OpportunityStatus; today: string }) {
  const programDates = formatProgramDates(o);
  const category = categories.find((c) => c.slug === o.category);
  const CategoryIcon = categoryMeta[o.category].icon;
  const canApply = Boolean(o.applyUrl) && status !== 'tba';

  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-gray-200/90 bg-white p-6 shadow-lg hover:border-purple-300 transition-colors">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${statusStyles[status]}`}>
          {statusLabels[status]}
        </span>
        {category && (
          <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-purple-700">
            <CategoryIcon className="h-3 w-3" aria-hidden /> {category.label}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-purple-700">{o.organization}</p>
        <h3 className="font-serif text-xl font-extrabold text-gray-900 leading-snug">{o.title}</h3>
        {o.location && (
          <p className="flex items-center gap-1.5 text-sm text-gray-500">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden /> {o.location}
          </p>
        )}
        <p className="text-sm leading-relaxed text-gray-600">{o.description}</p>
      </div>

      <dl className="space-y-3 border-t border-gray-100 pt-4 text-sm leading-relaxed">
        <Detail icon={CalendarPlus} label="Applications open" value={formatOpens(o, today)} />
        <Detail icon={Clock} label="Deadline" value={formatDeadline(o)} emphasize={status === 'closing-soon'} />
        <Detail
          icon={CalendarDays}
          label={`Program dates (${o.cycle})`}
          value={programDates ?? (o.datesStatus === 'tba' ? 'To be announced' : 'Not posted')}
        />
        {o.stipend && <Detail icon={BadgeDollarSign} label="Stipend / pay" value={o.stipend} />}
        {o.support && <Detail icon={Home} label="Housing & travel" value={o.support} />}
        <Detail icon={FileText} label="Letters of recommendation" value={o.letters ?? 'See official page'} />
        <Detail icon={GraduationCap} label="Eligibility" value={o.eligibility} />
      </dl>

      <div className="mt-auto space-y-3">
        <div className="flex flex-wrap gap-2">
          {canApply && (
            <a
              href={o.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Apply to ${o.title} (opens in a new tab)`}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-purple-600 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-purple-700 transition-colors"
            >
              Apply <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          )}
          <a
            href={o.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Official page for ${o.title} (opens in a new tab)`}
            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
              canApply
                ? 'border border-purple-200 bg-white text-purple-700 hover:bg-purple-50'
                : 'bg-purple-600 text-white shadow-md hover:bg-purple-700'
            }`}
          >
            Official page <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
        <p className="text-[11px] text-gray-400">Verified on the official page {formatDate(o.verifiedOn)}</p>
      </div>
    </li>
  );
}

function Detail({ icon: Icon, label, value, emphasize }: { icon: typeof Clock; label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" aria-hidden />
      <div>
        <dt className="font-semibold text-gray-900">{label}</dt>
        <dd className={emphasize ? 'font-semibold text-amber-900' : 'text-gray-600'}>{value}</dd>
      </div>
    </div>
  );
}
