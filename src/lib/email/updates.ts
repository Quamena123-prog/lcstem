import { categories, departments, formatDeadline, getOpportunities, opportunities, todayET } from '@/data/opportunities';
import { competitions, newsItems, studentProjects, studentSpotlights, upcomingEvents } from '@/data/stemData';
import { announcedBaseline, announcedSeparately } from '@/data/announcedBaseline';
import { SITE_URL } from './resend';
import type { UpdateItem } from './templates';

const short = (text: string, max = 180) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Everything on the site that subscribers should hear about, each with a stable key and a deep link. */
export function collectUpdateItems(): UpdateItem[] {
  const items: UpdateItem[] = [];


  // CIS batch added Dec 24, 2026 (25 listings): announce once as a digest so the
  // daily email cap does not split the batch across days. Individual items below skip these.
  const cisBatch = opportunities.filter((o) => o.departments.includes('cis') && o.addedOn === '2026-12-24');
  const cisBatchIds = new Set(cisBatch.map((o) => o.id));
  if (cisBatch.length) {
    items.push({
      key: 'opp-batch:cis-2026-12-24',
      section: 'Opportunities',
      title: `${cisBatch.length} new CIS opportunities just posted`,
      summary:
        'Internships, research, scholarships, and short programs for CIS students, including LCLS, US CMS, Salesforce, eBay, Rubrik, NVIDIA, Waymo, and Google Summer of Code. Urgent: Science Buddy Scholarship closes Dec 31, 2026. Other early deadlines: IRTS Jan 15, Los Alamos AML Jan 19, DRW Jan 22, and LCLS Jan 25, 2027. See all deadlines and apply links on the CIS opportunities pages.',
      href: `${SITE_URL}/opportunities/cis/internships`,
      cta: 'See CIS opportunities',
    });
  }

  // Opportunities: link to the exact department + category page where it's listed
  const seen = new Set<string>();
  for (const dept of departments) {
    for (const cat of categories) {
      for (const o of getOpportunities(dept.slug, cat.slug)) {
        if (seen.has(o.id) || cisBatchIds.has(o.id)) continue;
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

/**
 * Deadline reminders for subscribers, sent by the same daily cron as new-listing
 * updates. Each open listing with a confirmed deadline gets at most two reminders:
 * one about a week out (6-7 days left, so a missed cron day still catches it) and
 * one final reminder (0-2 days left). The window is part of the key, and keys are
 * recorded in broadcast names by the cron, so a listing is never reminded twice
 * in the same window. Listings with no confirmed deadline never remind.
 */
export function deadlineReminderItems(today: string = todayET()): UpdateItem[] {
  const items: { daysLeft: number; item: UpdateItem }[] = [];
  for (const o of opportunities) {
    if (!o.deadlineOn || o.datesStatus !== 'confirmed') continue;
    if (o.opensOn && o.opensOn > today) continue;
    const daysLeft = Math.round((Date.parse(`${o.deadlineOn}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
    const window = daysLeft >= 6 && daysLeft <= 7 ? 'remind7' : daysLeft >= 0 && daysLeft <= 2 ? 'remind2' : null;
    if (!window) continue;
    const dept = departments.find((d) => d.slug === o.departments[0]);
    const cat = categories.find((c) => c.slug === o.category);
    if (!dept || !cat) continue;
    const depts = o.departments
      .map((d) => departments.find((x) => x.slug === d)?.label)
      .filter(Boolean)
      .join(', ');
    const when = daysLeft === 0 ? 'closes today' : daysLeft === 1 ? 'closes tomorrow' : `closes in ${daysLeft} days`;
    items.push({
      daysLeft,
      item: {
        key: `${window}:${o.id}:${o.deadlineOn}`,
        section: 'Deadline reminders',
        title: `${o.title} (${o.organization})`,
        summary: short(`⏰ ${when} (${formatDeadline(o)}). ${cat.label.replace(/s$/, '')} for ${depts} students. ${o.description}`),
        href: `${SITE_URL}/opportunities/${dept.slug}/${cat.slug}`,
        cta: `Apply before it closes`,
      },
    });
  }
  return items.sort((a, b) => a.daysLeft - b.daysLeft || a.item.title.localeCompare(b.item.title)).map((x) => x.item);
}
