import { FROM, INBOX, cleanEmail, cleanText, getResend, getSegmentId } from '@/lib/email/resend';
import { tooManyRequests } from '@/lib/email/rateLimit';
import { welcomeEmail } from '@/lib/email/templates';

const MAJORS = new Set(['cis', 'biology', 'mathematics']);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Bots fill the hidden "website" field; pretend it worked.
  if (cleanText(body.website, 200)) return Response.json({ ok: true });
  if (tooManyRequests(request)) {
    return Response.json({ error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  }

  const email = cleanEmail(body.email);
  if (!email) return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  const firstName = cleanText(body.firstName, 60);
  const lastName = cleanText(body.lastName, 60);
  const major = typeof body.major === 'string' && MAJORS.has(body.major) ? body.major : undefined;

  const resend = getResend();
  if (!resend) return Response.json({ error: 'Signups are not switched on yet.' }, { status: 503 });

  try {
    const segmentId = await getSegmentId(resend);

    const created = await resend.contacts.create({
      email,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    });
    if (created.error) {
      // Already a contact (maybe unsubscribed before): resubscribe and make sure they're in the segment.
      const updated = await resend.contacts.update({
        email,
        unsubscribed: false,
        ...(firstName ? { firstName } : {}),
        ...(lastName ? { lastName } : {}),
      });
      if (updated.error) throw new Error(updated.error.message);
      await resend.contacts.segments.add({ email, segmentId });
    }

    const welcome = welcomeEmail({ firstName, major });
    const sent = await resend.emails.send(
      { from: FROM, to: email, replyTo: INBOX, subject: welcome.subject, html: welcome.html },
      { idempotencyKey: `welcome/${email}/${new Date().toISOString().slice(0, 10)}` },
    );
    if (sent.error) console.error('Welcome email failed', sent.error);

    return Response.json({ ok: true });
  } catch (err) {
    console.error('Subscribe failed', err);
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
