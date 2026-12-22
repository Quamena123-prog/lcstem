import Link from 'next/link';
import { BellRing } from 'lucide-react';
import { categories, getOpportunities, todayET, type Category, type Department } from '@/data/opportunities';
import LiveOpportunityGrid from './LiveOpportunityGrid';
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

  return <LiveOpportunityGrid listings={listings} renderedOn={todayET()} />;
}

