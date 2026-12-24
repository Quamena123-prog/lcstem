/**
 * Every listing on /opportunities lives in this file or in a department file it imports
 * (for example `biology-opportunities.ts`).
 *
 * To add one: copy an entry, give it a unique `id`, and set `departments` and `category`.
 * Confirm every date on the official page first and record the day you checked in `verifiedOn`.
 * Store dates as YYYY-MM-DD. Never copy a deadline from a previous year: if the next cycle
 * isn't announced, set `datesStatus: 'tba'` and leave the dates out.
 *
 * Listings are never deleted when they close. The site hides a listing the day after its
 * deadline (or after `expiresOn` for listings with no confirmed deadline), and
 * `npm run check:opportunities` reports what needs updating for the next cycle.
 */
import { biologyOpportunities } from './biology-opportunities';
import { cisOpportunities } from './cis-opportunities';
import { sharedOpportunities } from './shared-opportunities';

export const departments = [
  { slug: 'cis', label: 'CIS', name: 'Computer Information Systems' },
  { slug: 'biology', label: 'Biology', name: 'Biology' },
  { slug: 'mathematics', label: 'Mathematics', name: 'Mathematics' },
] as const;

// `noun` completes "No Biology ___ are currently listed."
export const categories = [
  { slug: 'internships', label: 'Internships', noun: 'internships' },
  { slug: 'scholarships', label: 'Scholarships', noun: 'scholarships' },
  { slug: 'hackathons', label: 'Hackathons', noun: 'hackathons' },
  { slug: 'research', label: 'Research', noun: 'research opportunities' },
  { slug: 'conferences', label: 'Conferences', noun: 'conferences' },
  { slug: 'other', label: 'Other', noun: 'other opportunities' },
] as const;

export type Department = (typeof departments)[number];
export type Category = (typeof categories)[number];

/** YYYY-MM-DD */
type ISODate = string;

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  location?: string;
  description: string;
  /** Eligibility highlights, as the official page states them. */
  eligibility: string;
  departments: Department['slug'][];
  category: Category['slug'];
  /** The application cycle these details belong to, e.g. "Summer 2027". */
  cycle: string;
  /**
   * confirmed: the official page gives this cycle's deadline.
   * deadline-not-posted: this cycle's application is live but no deadline is published.
   * tba: the official page hasn't announced this cycle yet; no dates are shown.
   */
  datesStatus: 'confirmed' | 'deadline-not-posted' | 'tba';
  opensOn?: ISODate;
  deadlineOn?: ISODate;
  /** Extra detail shown after the deadline, e.g. "11:59 p.m. ET". */
  deadlineTime?: string;
  programStart?: ISODate;
  programEnd?: ISODate;
  stipend?: string;
  /** Housing, meals, and travel support. */
  support?: string;
  /** Letters of recommendation required. */
  letters?: string;
  /** Official program page. */
  url: string;
  /** Official application portal, when it differs from `url`. */
  applyUrl?: string;
  /** Last day the listing is shown: the deadline, or a re-check date when no deadline is confirmed. */
  expiresOn: ISODate;
  verifiedOn: ISODate;
  addedOn: ISODate;
}

export const opportunities: Opportunity[] = [...biologyOpportunities, ...cisOpportunities, ...sharedOpportunities];

// ───────────────────────── Dates and status ─────────────────────────

export const CLOSING_SOON_DAYS = 14;

/** Today's date in Eastern time, as YYYY-MM-DD. */
export function todayET(now: Date = new Date()): ISODate {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export type OpportunityStatus = 'open' | 'opening-soon' | 'closing-soon' | 'closed' | 'tba';

export const statusLabels: Record<OpportunityStatus, string> = {
  open: 'Applications Open',
  'opening-soon': 'Opening Soon',
  'closing-soon': 'Closing Soon',
  closed: 'Closed',
  tba: 'Dates To Be Announced',
};

export function getStatus(o: Opportunity, today: ISODate = todayET()): OpportunityStatus {
  if (o.deadlineOn && o.deadlineOn < today) return 'closed';
  if (o.expiresOn < today) return 'closed';
  if (o.datesStatus === 'tba') return 'tba';
  if (o.opensOn && o.opensOn > today) return 'opening-soon';
  if (o.deadlineOn && daysBetween(today, o.deadlineOn) <= CLOSING_SOON_DAYS) return 'closing-soon';
  return 'open';
}

/** Closed listings stay in the data (archived) but are never shown. */
export function isVisible(o: Opportunity, today: ISODate = todayET()): boolean {
  return getStatus(o, today) !== 'closed';
}

const statusOrder: Record<OpportunityStatus, number> = {
  'closing-soon': 0,
  open: 1,
  'opening-soon': 1,
  tba: 2,
  closed: 3,
};

/** Nearest deadline first; open listings without a posted deadline next; TBA last. */
export function compareOpportunities(a: Opportunity, b: Opportunity, today: ISODate = todayET()): number {
  const sa = statusOrder[getStatus(a, today)];
  const sb = statusOrder[getStatus(b, today)];
  if (sa !== sb) return sa - sb;
  if (a.deadlineOn && b.deadlineOn) return a.deadlineOn.localeCompare(b.deadlineOn);
  if (a.deadlineOn) return -1;
  if (b.deadlineOn) return 1;
  return a.organization.localeCompare(b.organization);
}

/** Current listings for a department (and optionally one category), sorted. */
export function getOpportunities(
  department: Department['slug'],
  category?: Category['slug'],
  today: ISODate = todayET(),
): Opportunity[] {
  return opportunities
    .filter((o) => o.departments.includes(department) && (!category || o.category === category) && isVisible(o, today))
    .sort((a, b) => compareOpportunities(a, b, today));
}

export function formatDate(date: ISODate, withYear = true): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatProgramDates(o: Opportunity): string | undefined {
  if (o.programStart && o.programEnd) {
    const sameYear = o.programStart.slice(0, 4) === o.programEnd.slice(0, 4);
    return `${formatDate(o.programStart, !sameYear)} – ${formatDate(o.programEnd)}`;
  }
  if (o.programStart) return `Starts ${formatDate(o.programStart)}`;
  return undefined;
}

export function formatDeadline(o: Opportunity): string {
  if (o.datesStatus === 'tba') return 'To be announced';
  if (!o.deadlineOn) return 'Not posted yet — check the official page';
  return o.deadlineTime ? `${formatDate(o.deadlineOn)} (${o.deadlineTime})` : formatDate(o.deadlineOn);
}

export function formatOpens(o: Opportunity, today: ISODate = todayET()): string {
  if (o.datesStatus === 'tba') return 'To be announced';
  if (!o.opensOn) return 'Open now';
  return o.opensOn > today ? formatDate(o.opensOn) : `Opened ${formatDate(o.opensOn)}`;
}
