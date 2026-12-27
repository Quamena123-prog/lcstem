import { Resend } from 'resend';

export const SITE_URL = 'https://www.lcstem.com';
export const FROM = 'LC STEM <updates@lcstem.com>';
// Admin inbox: contact inquiries, replies to welcome/announcement emails, and
// new-subscriber notices land here. Announcements still send from updates@lcstem.com
// (the verified Resend domain); Resend cannot send as a gmail.com address.
export const INBOX = 'lcstem1879@gmail.com';
// Public address shown on the site. Direct mail to it forwards via ImprovMX;
// point that forwarding at INBOX so it lands in the same place.
export const PUBLIC_INBOX = 'info@lcstem.com';
const SEGMENT_NAME = 'LC STEM Updates';

let client: Resend | null = null;

/** Returns the Resend client, or null when RESEND_API_KEY isn't set (e.g. local dev). */
export function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

let segmentId: string | null = null;

/** Finds (or creates once) the segment every subscriber is added to and every update is sent to. */
export async function getSegmentId(resend: Resend): Promise<string> {
  if (segmentId) return segmentId;
  const { data, error } = await resend.segments.list({ limit: 100 });
  if (error) throw new Error(`Could not list segments: ${error.message}`);
  const existing = data?.data.find((s) => s.name === SEGMENT_NAME);
  if (existing) return (segmentId = existing.id);
  const created = await resend.segments.create({ name: SEGMENT_NAME });
  if (created.error || !created.data) throw new Error(`Could not create segment: ${created.error?.message}`);
  return (segmentId = created.data.id);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}
