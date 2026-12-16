import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import OpportunitiesShell from '@/components/opportunities/OpportunitiesShell';
import SheppyCard from '@/components/opportunities/SheppyCard';
import { categories, departments, getOpportunities } from '@/data/opportunities';

// Rebuild hourly so closed listings drop off without a deploy
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Opportunities',
  description: 'Internships, scholarships, hackathons, research, and conferences for CIS, Biology, and Mathematics students at Livingstone College.',
};

export default function OpportunitiesPage() {
  return (
    <OpportunitiesShell intro="Choose your department to find internships, scholarships, hackathons, research, and conferences.">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-10">
        {departments.map((department) => (
          <section
            key={department.slug}
            aria-labelledby={`${department.slug}-heading`}
            className="rounded-3xl border border-gray-200/90 bg-white p-7 shadow-lg"
          >
            <h2 id={`${department.slug}-heading`} className="font-serif text-2xl font-extrabold text-gray-900">
              <Link
                href={`/opportunities/${department.slug}`}
                className="group flex items-center justify-between gap-3 hover:text-purple-700 transition-colors"
              >
                {department.label}
                <ArrowRight className="h-5 w-5 text-purple-600 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </h2>
            <ul className="mt-5 divide-y divide-gray-100 border-t border-gray-100">
              {categories.map((category) => {
                const count = getOpportunities(department.slug, category.slug).length;
                return (
                  <li key={category.slug}>
                    <Link
                      href={`/opportunities/${department.slug}/${category.slug}`}
                      className="flex min-h-12 items-center justify-between text-sm font-semibold text-gray-700 hover:text-purple-700 transition-colors"
                    >
                      <span>
                        <span className="sr-only">{department.label} </span>
                        {category.label}
                      </span>
                      {count > 0 && (
                        <span className="rounded-full bg-purple-50 px-2.5 py-0.5 font-mono text-xs font-bold text-purple-700">
                          {count}
                          <span className="sr-only"> listed</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <SheppyCard />
    </OpportunitiesShell>
  );
}
