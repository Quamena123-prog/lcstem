import { FROM, INBOX, getResend, getSegmentId } from '@/lib/email/resend';
import { biologyAnnouncementEmail, updatesEmail } from '@/lib/email/templates';
import { getOpportunities, todayET } from '@/data/opportunities';
import { deadlineReminderItems, newSinceLaunch } from '@/lib/email/updates';

// Never cache: this runs on a schedule and must see the latest deploy.
export const dynamic = 'force-dynamic';

const NAME_PREFIX = 'auto-update ';
/** One-time Biology launch email (approved Dec 22, 2026). Its broadcast name makes it send only once. */
const BIOLOGY_LAUNCH = 'biology-launch-2027';

/**
 * Runs daily (see vercel.json). Finds anything new on the site that hasn't been
 * emailed yet and sends one update email to every subscriber, with links to
 * exactly where each item was posted. Which items were already emailed is read
 * back from the names of earlier broadcasts, so re-running it never double-sends.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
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
    if (error) return Response.json({ error: error.message }, { status: 502 });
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
    if (error) return Response.json({ error: error.message }, { status: 502 });
    biologyBroadcast = data?.id;
  }

  const fresh = newSinceLaunch().filter((i) => !announced.has(i.key));
  // Deadline reminders ride in the same daily email (one broadcast, not a second
  // send). Their keys land in the broadcast name too, so each reminder window
  // sends only once even if the cron runs again.
  const reminders = deadlineReminderItems().filter((i) => !announced.has(i.key));
  if (fresh.length === 0 && reminders.length === 0) return Response.json({ ok: true, sent: 0, biologyBroadcast });

  const items = [...reminders, ...fresh].slice(0, 15);
  const email = updatesEmail(items);
  const { data, error } = await resend.broadcasts.create({
    name: `${NAME_PREFIX}${items.map((i) => i.key).join(' ')}`,
    segmentId,
    from: FROM,
    replyTo: INBOX,
    subject: email.subject,
    html: email.html,
    send: true,
  });
  if (error) return Response.json({ error: error.message }, { status: 502 });

  return Response.json({ ok: true, sent: items.length, broadcast: data?.id, items: items.map((i) => i.key), biologyBroadcast });
}
