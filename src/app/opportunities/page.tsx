import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronRight, MousePointerClick, Send, Target } from 'lucide-react';
import OpportunitiesShell from '@/components/opportunities/OpportunitiesShell';
import SheppyCard from '@/components/opportunities/SheppyCard';
import { categoryMeta, departmentMeta } from '@/components/opportunities/meta';
import { categories, departments, getOpportunities } from '@/data/opportunities';

// Rebuild hourly so closed listings drop off without a deploy
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Opportunities',
  description: 'Internships, scholarships, hackathons, research, and conferences for CIS, Biology, and Mathematics students at Livingstone College.',
};

const steps = [
  { icon: Target, title: 'Pick your department', text: 'CIS, Biology or Mathematics.' },
  { icon: MousePointerClick, title: 'Choose what you want', text: 'Internships, scholarships, research and more.' },
  { icon: Send, title: 'Apply before it closes', text: 'Every listing links to the official page.' },
];

export default function OpportunitiesPage() {
  return (
    <OpportunitiesShell intro="Choose your department to find internships, scholarships, hackathons, research, and conferences.">
      {/* How it works */}
      <ol className="grid grid-cols-1 gap-3 pt-8 sm:grid-cols-3">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="flex items-start gap-4 rounded-2xl border border-gray-200/90 bg-white p-4 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600 font-mono text-sm font-bold text-white">
              {i + 1}
            </span>
            <div>
              <p className="flex items-center gap-1.5 font-bold text-gray-900">
                <Icon className="h-4 w-4 text-purple-600" aria-hidden /> {title}
              </p>
              <p className="text-sm text-gray-600">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Departments */}
      <div className="grid grid-cols-1 gap-6 pt-8 lg:grid-cols-3">
        {departments.map((department) => {
          const { icon: DeptIcon, tagline } = departmentMeta[department.slug];
          const counts = categories.map((c) => getOpportunities(department.slug, c.slug).length);
          const total = counts.reduce((a, b) => a + b, 0);
          return (
            <section
              key={department.slug}
              aria-labelledby={`${department.slug}-heading`}
              className="group/card flex flex-col overflow-hidden rounded-3xl border border-gray-200/90 bg-white shadow-lg transition-all hover:-translate-y-1 hover:border-purple-300 hover:shadow-xl"
            >
              <div className="hero-obsidian-bg relative px-6 py-6 text-white">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                    <DeptIcon className="h-6 w-6 text-purple-300" aria-hidden />
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold text-purple-100 ring-1 ring-white/15">
                    {total > 0 ? `${total} open` : 'Check back often'}
                  </span>
                </div>
                <h2 id={`${department.slug}-heading`} className="mt-4 font-serif text-2xl font-extrabold">
                  {department.label}
                </h2>
                <p className="text-sm text-gray-300">
                  {department.name !== department.label ? `${department.name} · ` : ''}
                  {tagline}
                </p>
              </div>

              <ul className="flex-1 divide-y divide-gray-100 px-3 py-2">
                {categories.map((category, i) => {
                  const { icon: Icon, blurb, tile } = categoryMeta[category.slug];
                  const count = counts[i];
                  return (
                    <li key={category.slug}>
                      <Link
                        href={`/opportunities/${department.slug}/${category.slug}`}
                        className="group flex min-h-16 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-purple-50/70"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tile}`}>
                          <Icon className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-gray-900 group-hover:text-purple-700">
                            <span className="sr-only">{department.label} </span>
                            {category.label}
                          </span>
                          <span className="block text-xs text-gray-500">{blurb}</span>
                        </span>
                        {count > 0 ? (
                          <span className="rounded-full bg-purple-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                            {count}
                            <span className="sr-only"> listed</span>
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-500">
                            Soon
                            <span className="sr-only"> (none listed yet)</span>
                          </span>
                        )}
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-purple-600"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-gray-100 p-4">
                <Link
                  href={`/opportunities/${department.slug}`}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-purple-700"
                >
                  See everything for {department.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/card:translate-x-0.5" aria-hidden />
                </Link>
              </div>
            </section>
          );
        })}
      </div>

      <SheppyCard />
    </OpportunitiesShell>
  );
}
