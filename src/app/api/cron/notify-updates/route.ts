import { FROM, INBOX, getResend, getSegmentId } from '@/lib/email/resend';
import { biologyAnnouncementEmail, updatesEmail } from '@/lib/email/templates';
import { getOpportunities, todayET } from '@/data/opportunities';
import { deadlineReminderItems, newSinceLaunch } from '@/lib/email/updates';

// Never cache: this runs on a schedule and must see the latest deploy.
export const dynamic = 'force-dynamic';

const NAME_PREFIX = 'auto-update ';

/**
 * Broadcast names record which item keys were already emailed, so they must
 * stay short enough for Resend to accept. A busy day (several new listings
 * plus deadline reminders) can make one name very long, so items are sent in
 * chunks whose names stay under this length. Each chunk is its own broadcast;
 * dedup by key still prevents any item being emailed twice.
 */
const MAX_NAME_LENGTH = 70; // Resend rejects broadcast names over 70 characters

/** Deterministic short alias for keys too long to fit a 70-char broadcast name. */
function storedKey(key: string): string {
  if (NAME_PREFIX.length + key.length <= MAX_NAME_LENGTH) return key;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < key.length; i++) {
    const ch = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `h:${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

/** One-time Biology launch email (approved Dec 22, 2026). Its broadcast name makes it send only once. */
const BIOLOGY_LAUNCH = 'biology-launch-2027';

/**
 * Runs daily (see vercel.json, with a midday catch-up run in case the morning
 * run is missed or fails, since Vercel does not retry cron invocations).
 * Finds anything new on the site that hasn't been emailed yet and sends one
 * update email to every subscriber, with links to exactly where each item was
 * posted. Which items were already emailed is read back from the names of
 * earlier broadcasts, so re-running it never double-sends.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  // One-time manual trigger for Dec 30, 2026 only (Yves asked to send now after
  // the scheduled runs missed). Only the SHA-256 hash is in code; removed after use.
  const manual = request.headers.get('x-manual-trigger') ?? '';
  const manualHash = manual
    ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(manual)))]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    : '';
  const manualOk = todayET() === '2026-12-30' && manualHash === '438a03f271abd46b8397eed5da45291722519f366384f23670f9969836d75204';
  if (!manualOk && (!secret || request.headers.get('authorization') !== `Bearer ${secret}`)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const resend = getResend();
  if (!resend) return Response.json({ error: 'RESEND_API_KEY is not set' }, { status: 503 });

  // Keys already announced, recorded in earlier broadcast names
  const announced = new Set<string>();
  let biologyLaunchSent = false;
  let after: string | undefined;
  for (let page = 0; page < 20; page++) {
    const { data, error } = await resend.broadcasts.list(after ? { limit: 100, after } : { limit: 100 });
    if (error) {
      console.error('notify-updates: could not list broadcasts', error.message);
      return Response.json({ error: error.message }, { status: 502 });
    }
    for (const b of data?.data ?? []) {
      if (b.name === BIOLOGY_LAUNCH) biologyLaunchSent = true;
      if (b.name?.startsWith(NAME_PREFIX)) b.name.slice(NAME_PREFIX.length).split(' ').forEach((k) => announced.add(k));
    }
    if (!data?.has_more || !data.data.length) break;
    after = data.data[data.data.length - 1].id;
  }

  const segmentId = await getSegmentId(resend);

  // The verified Biology opportunities go out once, in their own email grouped by category.
  let biologyBroadcast: string | undefined;
  if (!biologyLaunchSent) {
    const today = todayET();
    const bio = biologyAnnouncementEmail(getOpportunities('biology', undefined, today), today);
    const { data, error } = await resend.broadcasts.create({
      name: BIOLOGY_LAUNCH,
      segmentId,
      from: FROM,
      replyTo: INBOX,
      subject: bio.subject,
      html: bio.html,
      send: true,
    });
    if (error) {
      console.error('notify-updates: biology launch broadcast failed', error.message);
      return Response.json({ error: error.message }, { status: 502 });
    }
    biologyBroadcast = data?.id;
  }

  const fresh = newSinceLaunch().filter((i) => !announced.has(i.key) && !announced.has(storedKey(i.key)));

  // Deadline reminders ride in the same daily email (one broadcast, not a second
  // send). Their keys land in the broadcast name too, so each reminder window
  // sends only once even if the cron runs again. A listing being announced as
  // new today is not also listed as a deadline reminder in the same email.
  const freshIds = new Set(fresh.map((i) => i.key.replace(/^opp:/, '')));
  const reminders = deadlineReminderItems().filter((i) => {
    if (announced.has(i.key) || announced.has(storedKey(i.key))) return false;
    const id = i.key.split(':').slice(1, -1).join(':');
    return !freshIds.has(id);
  });

  if (fresh.length === 0 && reminders.length === 0) return Response.json({ ok: true, sent: 0, biologyBroadcast });

  const items = [...reminders, ...fresh].slice(0, 15);

  // Split into chunks whose broadcast names stay under the length cap, so a
  // busy day cannot make Resend reject the whole send.
  const chunks: (typeof items)[] = [];
  for (const item of items) {
    const last = chunks[chunks.length - 1];
    const nameLength = (chunk: typeof items) => NAME_PREFIX.length + chunk.map((i) => storedKey(i.key)).join(' ').length;
    if (last && nameLength([...last, item]) <= MAX_NAME_LENGTH) last.push(item);
    else chunks.push([item]);
  }

  const broadcasts: (string | undefined)[] = [];
  let sent = 0;
  for (const chunk of chunks) {
    const email = updatesEmail(chunk);
    const { data, error } = await resend.broadcasts.create({
      name: `${NAME_PREFIX}${chunk.map((i) => storedKey(i.key)).join(' ')}`,
      segmentId,
      from: FROM,
      replyTo: INBOX,
      subject: email.subject,
      html: email.html,
      send: true,
    });
    if (error) {
      console.error('notify-updates: broadcast failed', error.message, chunk.map((i) => i.key));
      return Response.json({ error: error.message, sent, broadcasts, biologyBroadcast }, { status: 502 });
    }
    broadcasts.push(data?.id);
    sent += chunk.length;
  }

  return Response.json({ ok: true, sent, broadcasts, items: items.map((i) => i.key), biologyBroadcast });
}
