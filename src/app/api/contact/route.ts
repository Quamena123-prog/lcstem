import { FROM, INBOX, cleanEmail, cleanText, getResend, getSegmentId } from '@/lib/email/resend';
import { tooManyRequests } from '@/lib/email/rateLimit';
import { inquiryEmail, inquiryReceiptEmail } from '@/lib/email/templates';

const TOPICS = new Set([
  'General question',
  'Joining LC STEM',
  'Programs & majors',
  'Opportunities & internships',
  'Connect with a student',
  'Partnerships & sponsors',
  'Share a win or update',
]);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (cleanText(body.website, 200)) return Response.json({ ok: true });
  if (tooManyRequests(request, 4)) {
    return Response.json({ error: 'Too many messages. Please wait a few minutes.' }, { status: 429 });
  }

  const email = cleanEmail(body.email);
  const name = cleanText(body.name, 80);
  const topic = typeof body.topic === 'string' && TOPICS.has(body.topic) ? body.topic : 'General question';
  const major = cleanText(body.major, 60);
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
  if (!name) return Response.json({ error: 'Please add your name.' }, { status: 400 });
  if (!email) return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (message.length < 10) return Response.json({ error: 'Please write a little more in your message.' }, { status: 400 });

  const resend = getResend();
  if (!resend) return Response.json({ error: 'The contact form is not switched on yet.' }, { status: 503 });

  const sent = await resend.emails.send({
    from: FROM,
    to: INBOX,
    replyTo: `${name.replace(/[<>"]/g, '')} <${email}>`,
    subject: `[LC STEM] ${topic}: ${name}`,
    html:
      inquiryEmail({ name, email, topic, major, message }) +
      (body.subscribe === true ? '<p><b>They also subscribed to LC STEM updates.</b></p>' : ''),
  });
  if (sent.error) {
    console.error('Inquiry email failed', sent.error);
    return Response.json({ error: 'Your message could not be sent. Please email info@lcstem.com.' }, { status: 502 });
  }

  const receipt = inquiryReceiptEmail(name.split(' ')[0]);
  await resend.emails.send({ from: FROM, to: email, replyTo: INBOX, subject: receipt.subject, html: receipt.html });

  // Optional: they ticked "send me updates"
  if (body.subscribe === true) {
    try {
      const segmentId = await getSegmentId(resend);
      const [firstName, ...rest] = name.split(' ');
      const created = await resend.contacts.create({
        email,
        firstName,
        lastName: rest.join(' ') || undefined,
        segments: [{ id: segmentId }],
      });
      if (created.error) await resend.contacts.segments.add({ email, segmentId });
    } catch (err) {
      console.error('Contact-form subscribe failed', err);
    }
  }

  return Response.json({ ok: true });
}
