import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import OpportunitiesShell from '@/components/opportunities/OpportunitiesShell';
import OpportunityList from '@/components/opportunities/OpportunityList';
import { categoryMeta } from '@/components/opportunities/meta';
import { categories, departments } from '@/data/opportunities';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return departments.flatMap((d) => categories.map((c) => ({ department: d.slug, category: c.slug })));
}

type CategoryPageProps = {
  params: Promise<{ department: string; category: string }>;
};

async function resolve(params: CategoryPageProps['params']) {
  const slugs = await params;
  return {
    department: departments.find((d) => d.slug === slugs.department),
    category: categories.find((c) => c.slug === slugs.category),
  };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { department, category } = await resolve(params);
  if (!department || !category) return {};
  return {
    title: `${department.label} ${category.label}`,
    description: `Current ${category.noun} for ${department.name} students at Livingstone College.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { department, category } = await resolve(params);
  if (!department || !category) notFound();

  return (
    <OpportunitiesShell
      department={department}
      category={category}
      intro={`Current ${category.noun} for ${department.name} students.`}
    >
      <nav aria-label={`${department.label} sections`} className="flex flex-wrap items-center gap-2 pt-4">
        {categories.map((c) => {
          const active = c.slug === category.slug;
          const Icon = categoryMeta[c.slug].icon;
          return (
            <Link
              key={c.slug}
              href={`/opportunities/${department.slug}/${c.slug}`}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-xs font-bold transition-colors ${
                active
                  ? 'border-purple-500 bg-purple-600 text-white'
                  : 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden /> {c.label}
            </Link>
          );
        })}
      </nav>
      <section aria-labelledby="listings-heading" className="pt-6">
        <h2 id="listings-heading" className="sr-only">Listings</h2>
        <OpportunityList department={department} category={category} />
      </section>
    </OpportunitiesShell>
  );
}
