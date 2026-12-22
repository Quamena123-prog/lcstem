/**
 * Weekly maintenance report for /opportunities.
 *
 *   npm run check:opportunities            report only
 *   npm run check:opportunities -- --links also request every official/apply link
 *
 * Lists listings closing soon, listings that have closed (hidden on the site, kept in the data
 * for next cycle), listings whose next cycle should be re-checked, and stale verifications.
 * Exits with code 1 when something needs a person's attention, so CI can flag it.
 */
import { CLOSING_SOON_DAYS, formatDate, getStatus, opportunities, todayET, type Opportunity } from '../src/data/opportunities';

const today = process.env.CHECK_DATE ?? todayET();
const checkLinks = process.argv.includes('--links');
const STALE_DAYS = 45;

const days = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
const line = (o: Opportunity, note: string) => `  • ${o.title} — ${o.organization} [${o.id}]\n      ${note}`;

const closingSoon = opportunities.filter((o) => getStatus(o, today) === 'closing-soon');
const closed = opportunities.filter((o) => getStatus(o, today) === 'closed');
const recheck = opportunities.filter((o) => o.datesStatus !== 'confirmed' && getStatus(o, today) !== 'closed' && days(today, o.expiresOn) <= 21);
const stale = opportunities.filter((o) => getStatus(o, today) !== 'closed' && days(o.verifiedOn, today) > STALE_DAYS);

console.log(`LC STEM opportunities check — ${today}\n${opportunities.length} records`);

console.log(`\nClosing within ${CLOSING_SOON_DAYS} days (${closingSoon.length}):`);
closingSoon.forEach((o) => console.log(line(o, `Deadline ${formatDate(o.deadlineOn!)}`)));

console.log(`\nClosed and hidden — update for the next cycle (${closed.length}):`);
closed.forEach((o) =>
  console.log(line(o, `Closed ${formatDate(o.deadlineOn ?? o.expiresOn)}. Check the official page for the next cycle, then update dates, cycle, and verifiedOn.`)),
);

console.log(`\nNo confirmed deadline and hiding within 21 days unless re-verified (${recheck.length}):`);
recheck.forEach((o) => console.log(line(o, `Hides after ${formatDate(o.expiresOn)}. ${o.url}`)));

console.log(`\nNot verified in ${STALE_DAYS}+ days (${stale.length}):`);
stale.forEach((o) => console.log(line(o, `Last verified ${formatDate(o.verifiedOn)}. ${o.url}`)));

let broken = 0;
if (checkLinks) {
  console.log('\nLinks:');
  const urls = [...new Set(opportunities.filter((o) => getStatus(o, today) !== 'closed').flatMap((o) => [o.url, o.applyUrl].filter(Boolean) as string[]))];
  for (const url of urls) {
    try {
      const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (LC STEM link check)' }, signal: AbortSignal.timeout(20_000) });
      // 401/403 usually means the portal needs a login or blocks bots, not that the link is dead.
      const ok = res.ok || [401, 403, 405, 429].includes(res.status);
      if (!ok) broken++;
      console.log(`  ${ok ? 'ok ' : 'BAD'} ${res.status} ${url}${res.redirected ? ` → ${res.url}` : ''}`);
    } catch (e) {
      broken++;
      console.log(`  BAD ERR ${url} (${(e as Error).message})`);
    }
  }
}

const needsAttention = closed.length + recheck.length + stale.length + broken;
console.log(`\n${needsAttention === 0 ? 'Nothing needs attention.' : `${needsAttention} item(s) need attention.`}`);
process.exit(needsAttention > 0 ? 1 : 0);
