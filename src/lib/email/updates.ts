import { categories, departments, formatDeadline, getOpportunities } from '@/data/opportunities';
import { competitions, newsItems, studentProjects, studentSpotlights, upcomingEvents } from '@/data/stemData';
import { announcedBaseline, announcedSeparately } from '@/data/announcedBaseline';
import { SITE_URL } from './resend';
import type { UpdateItem } from './templates';

const short = (text: string, max = 180) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Everything on the site that subscribers should hear about, each with a stable key and a deep link. */
export function collectUpdateItems(): UpdateItem[] {
  const items: UpdateItem[] = [];

  // Opportunities: link to the exact department + category page where it's listed
  const seen = new Set<string>();
  for (const dept of departments) {
    for (const cat of categories) {
      for (const o of getOpportunities(dept.slug, cat.slug)) {
        if (seen.has(o.id)) continue;
        seen.add(o.id);
        const depts = o.departments
          .map((d) => departments.find((x) => x.slug === d)?.label)
          .filter(Boolean)
          .join(', ');
        items.push({
          key: `opp:${o.id}`,
          section: 'Opportunities',
          title: `${o.title} (${o.organization})`,
          summary: short(`${cat.label.replace(/s$/, '')} for ${depts} students. Deadline: ${formatDeadline(o)}. ${o.description}`),
          href: `${SITE_URL}/opportunities/${dept.slug}/${cat.slug}`,
          cta: `See ${dept.label} ${cat.label.toLowerCase()}`,
        });
      }
    }
  }

  for (const c of competitions) {
    items.push({
      key: `comp:${c.id}`,
      section: 'Achievements',
      title: c.title,
      summary: short(c.subtitle || c.description),
      href: `${SITE_URL}/projects`,
      cta: 'See achievements',
    });
  }
  for (const p of studentProjects) {
    items.push({
      key: `proj:${p.id}`,
      section: 'Achievements',
      title: p.title,
      summary: short(p.subtitle || p.description),
      href: `${SITE_URL}/projects`,
      cta: 'See achievements',
    });
  }
  for (const s of studentSpotlights) {
    items.push({
      key: `spot:${s.id}`,
      section: 'Featured Students',
      title: `Meet ${s.name}`,
      summary: short(`${s.major}. ${s.bio}`),
      href: `${SITE_URL}/spotlight?id=${encodeURIComponent(s.id)}`,
      cta: `Read ${s.name.split(' ')[0]}'s story`,
    });
  }
  for (const n of newsItems) {
    items.push({
      key: `news:${n.id}`,
      section: 'News & Events',
      title: n.title,
      summary: short(n.summary),
      href: `${SITE_URL}/news-events`,
      cta: 'Read the news',
    });
  }
  for (const e of upcomingEvents) {
    items.push({
      key: `event:${e.id}`,
      section: 'News & Events',
      title: e.title,
      summary: short(`${e.date}, ${e.time} at ${e.location}. ${e.description}`),
      href: `${SITE_URL}/news-events`,
      cta: 'See event details',
    });
  }
  return items;
}

/** Items that are not part of the launch baseline. Callers still filter out ones already emailed. */
export function newSinceLaunch(): UpdateItem[] {
  const baseline = new Set([...announcedBaseline, ...announcedSeparately]);
  return collectUpdateItems().filter((i) => !baseline.has(i.key));
}
