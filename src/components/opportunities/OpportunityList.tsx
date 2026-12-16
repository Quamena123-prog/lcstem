import Link from 'next/link';
import { ArrowUpRight, BellRing, CalendarDays, Clock, GraduationCap } from 'lucide-react';
import { categories, getOpportunities, type Category, type Department } from '@/data/opportunities';
import { categoryMeta } from './meta';

interface OpportunityListProps {
  department: Department;
  category: Category;
}

export default function OpportunityList({ department, category }: OpportunityListProps) {
  const listings = getOpportunities(department.slug, category.slug);

  if (listings.length === 0) {
    const { icon: Icon, tile } = categoryMeta[category.slug];
    const others = categories.filter((c) => c.slug !== category.slug);
    return (
      <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${tile}`}>
          <Icon className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-4 font-serif text-xl font-extrabold text-gray-900">
          No {department.label} {category.noun} listed yet
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
          <BellRing className="mr-1 inline h-4 w-4 text-purple-600" aria-hidden />
          New listings are added as soon as they open, so check back soon. In the meantime, try another type:
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {others.map((c) => {
            const { icon: OtherIcon } = categoryMeta[c.slug];
            return (
              <Link
                key={c.slug}
                href={`/opportunities/${department.slug}/${c.slug}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-4 py-1.5 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
              >
                <OtherIcon className="h-3.5 w-3.5" aria-hidden /> {c.label}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {listings.map((o) => (
        <li
          key={o.id}
          className="flex flex-col gap-4 rounded-3xl border border-gray-200/90 bg-white p-6 shadow-lg hover:border-purple-300 transition-colors"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-purple-700">{o.organization}</p>
            <h3 className="font-serif text-xl font-extrabold text-gray-900 leading-snug">{o.title}</h3>
            <p className="text-sm leading-relaxed text-gray-600">{o.description}</p>
          </div>

          <dl className="space-y-3 border-t border-gray-100 pt-4 text-sm leading-relaxed">
            <Detail icon={GraduationCap} label="Eligibility" value={o.eligibility} />
            {o.deadline && <Detail icon={Clock} label="Deadline" value={o.deadline} />}
            {o.eventDate && <Detail icon={CalendarDays} label="Dates" value={o.eventDate} />}
          </dl>

          <a
            href={o.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${o.action}: ${o.title} (opens in a new tab)`}
            className="mt-auto inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-purple-600 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-purple-700 transition-colors"
          >
            {o.action} <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Detail({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" aria-hidden />
      <div>
        <dt className="font-semibold text-gray-900">{label}</dt>
        <dd className="text-gray-600">{value}</dd>
      </div>
    </div>
  );
}
