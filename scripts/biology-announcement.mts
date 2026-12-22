/**
 * The one-time email announcing the verified Biology opportunities.
 *
 *   npm run email:biology                     write email-preview/biology-announcement.html, print subject
 *   npm run email:biology -- --count          also print how many subscribers would get it (needs RESEND_API_KEY)
 *   npm run email:biology -- --send --confirm=biology-launch-2027
 *                                             send it to the "LC STEM Updates" segment
 *
 * It sends only with the exact --confirm value, and it refuses to run if a broadcast with the same
 * name already exists, so nobody can get it twice. The daily cron skips these listings
 * (announcedSeparately in src/data/announcedBaseline.ts). Subscriber addresses are never printed.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { getOpportunities, todayET } from '../src/data/opportunities';
import { FROM, INBOX, getResend, getSegmentId } from '../src/lib/email/resend';
import { biologyAnnouncementEmail } from '../src/lib/email/templates';

const NAME = 'biology-launch-2027';
const args = process.argv.slice(2);
const today = process.env.EMAIL_DATE ?? todayET();
const email = biologyAnnouncementEmail(getOpportunities('biology', undefined, today), today);

mkdirSync('email-preview', { recursive: true });
writeFileSync(
  'email-preview/biology-announcement.html',
  email.html.replaceAll('{{{contact.first_name|there}}}', 'there').replaceAll('{{{RESEND_UNSUBSCRIBE_URL}}}', '#unsubscribe'),
);
console.log(`From:     ${FROM}\nReply-To: ${INBOX}\nSubject:  ${email.subject}\nPreview:  email-preview/biology-announcement.html`);

if (args.includes('--count') || args.includes('--send')) {
  const resend = getResend();
  if (!resend) throw new Error('RESEND_API_KEY is not set');
  const segmentId = await getSegmentId(resend);
  let total = 0;
  let after: string | undefined;
  for (let page = 0; page < 100; page++) {
    const { data, error } = await resend.contacts.list(after ? { segmentId, limit: 100, after } : { segmentId, limit: 100 });
    if (error) throw new Error(error.message);
    total += (data?.data ?? []).filter((c) => !c.unsubscribed).length;
    if (!data?.has_more || !data.data.length) break;
    after = data.data[data.data.length - 1].id;
  }
  console.log(`Recipients: ${total} subscribed contacts in "LC STEM Updates"`);

  if (args.includes('--send')) {
    if (!args.includes(`--confirm=${NAME}`)) {
      console.error(`Not sent. Re-run with --confirm=${NAME} after the preview is approved.`);
      process.exit(1);
    }
    const { data: list, error: listError } = await resend.broadcasts.list({ limit: 100 });
    if (listError) throw new Error(listError.message);
    if (list?.data.some((b) => b.name === NAME)) {
      console.error(`Not sent: a broadcast named "${NAME}" already exists.`);
      process.exit(1);
    }
    const { data, error } = await resend.broadcasts.create({
      name: NAME,
      segmentId,
      from: FROM,
      replyTo: INBOX,
      subject: email.subject,
      html: email.html,
      send: true,
    });
    if (error) throw new Error(error.message);
    console.log(`Sent as broadcast ${data?.id}.`);
  }
}
