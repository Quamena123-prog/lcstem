import { SITE_URL } from './resend';

/** Escapes user or content text before it goes into email HTML. */
export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

const PURPLE = '#7C3AED';
const INK = '#0C0614';
const LIME = '#E3FC51';

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:${LIME};color:${INK};font-weight:800;font-size:14px;text-decoration:none;padding:12px 22px;border-radius:999px">${label}</a>`;
}

/** Shared frame for every LC STEM email: dark header, white card, footer. */
function layout({ preheader, body, footer }: { preheader: string; body: string; footer: string }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F4F2EE;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#1F2937">
<span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2EE;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #E5E7EB">
<tr><td style="background:${INK};padding:28px 32px">
  <a href="${SITE_URL}" style="text-decoration:none">
    <span style="font-size:13px;letter-spacing:3px;color:#C4B5FD;font-weight:700">LIVINGSTONE COLLEGE</span><br>
    <span style="font-size:26px;font-weight:800;color:#ffffff">LC <span style="color:${LIME}">STEM</span></span>
  </a>
</td></tr>
<tr><td style="padding:32px">${body}</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #F3F4F6;font-size:12px;line-height:1.6;color:#6B7280">${footer}</td></tr>
</table>
</td></tr></table></body></html>`;
}

function card(href: string, emoji: string, title: string, text: string) {
  return `<tr><td style="padding:6px 0"><a href="${href}" style="display:block;text-decoration:none;border:1px solid #EDE9FE;background:#FAF5FF;border-radius:14px;padding:14px 16px">
  <span style="font-size:20px">${emoji}</span>
  <span style="font-size:15px;font-weight:800;color:${INK}">&nbsp;${title}</span><br>
  <span style="font-size:13px;color:#4B5563">${text}</span>
</a></td></tr>`;
}

const MAJORS: Record<string, { label: string; slug: string }> = {
  cis: { label: 'CIS', slug: 'cis' },
  biology: { label: 'Biology', slug: 'biology' },
  mathematics: { label: 'Mathematics', slug: 'mathematics' },
};

export function welcomeEmail({ firstName, major }: { firstName: string; major?: string }) {
  const name = firstName ? esc(firstName) : 'there';
  const dept = major ? MAJORS[major] : undefined;
  const oppsHref = `${SITE_URL}/opportunities${dept ? `/${dept.slug}` : ''}`;
  const body = `
<h1 style="margin:0 0 8px;font-size:26px;line-height:1.2;color:${INK}">Thanks for subscribing, ${name}! 🎉</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.7">You're officially on the LC STEM list. Whenever something new goes up on <a href="${SITE_URL}" style="color:${PURPLE};font-weight:700">lcstem.com</a>, you'll hear about it here first, with a link straight to where it was posted.</p>
<p style="margin:0 0 8px;font-size:13px;font-weight:800;letter-spacing:1.5px;color:${PURPLE}">HERE'S WHAT YOU'LL GET</p>
<ul style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.8">
  <li><b>New opportunities</b>: internships, scholarships, hackathons, research and conferences${dept ? ` (we'll point out the ones for <b>${dept.label}</b>)` : ''}</li>
  <li><b>Student wins</b>: competitions, awards and projects from your classmates</li>
  <li><b>News &amp; events</b>: workshops, info sessions and what's happening on campus</li>
</ul>
<p style="margin:0 0 8px;font-size:13px;font-weight:800;letter-spacing:1.5px;color:${PURPLE}">START EXPLORING</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${card(oppsHref, '🚀', dept ? `${dept.label} opportunities` : 'Student opportunities', 'Internships, scholarships, hackathons, research and conferences.')}
${card(`${SITE_URL}/projects`, '🏆', 'Achievements', 'See what LC STEM students have built and won.')}
${card(`${SITE_URL}/spotlight`, '⭐', 'Featured students', 'Meet classmates putting Livingstone College on the map.')}
${card(`${SITE_URL}/news-events`, '📅', 'News & events', 'Workshops, info sessions and campus news.')}
</table>
<p style="margin:20px 0 0;font-size:15px;line-height:1.7"><b>Pro tip:</b> tracking a lot of applications? Check out <a href="https://getsheppy.com" style="color:${PURPLE};font-weight:700">Sheppy</a>, a free internship tracker for students.</p>
<p style="margin:24px 0 0">${button(oppsHref, 'Browse opportunities →')}</p>
<p style="margin:24px 0 0;font-size:15px;line-height:1.7">Got a question or a win to share? Just reply to this email.<br>The LC STEM Team</p>`;
  return {
    subject: `Thanks for subscribing to LC STEM, ${firstName || 'friend'}! 🎉`,
    html: layout({
      preheader: "You're on the list. Here's what's coming your way.",
      body,
      footer: `You're getting this because you subscribed at <a href="${SITE_URL}" style="color:#6B7280">lcstem.com</a>. Every update email has a one-click unsubscribe link.<br>LC STEM · Livingstone College · Salisbury, NC`,
    }),
  };
}

export type UpdateItem = { key: string; section: string; title: string; summary: string; href: string; cta: string };

const SECTION_EMOJI: Record<string, string> = {
  Opportunities: '🚀',
  Achievements: '🏆',
  'Featured Students': '⭐',
  'News & Events': '📅',
};

export function updatesEmail(items: UpdateItem[]) {
  const sections = [...new Set(items.map((i) => i.section))];
  const lead = items[0];
  const subject =
    items.length === 1 ? `New on LC STEM: ${lead.title}` : `New on LC STEM: ${lead.title} + ${items.length - 1} more`;
  const blocks = sections
    .map((section) => {
      const rows = items
        .filter((i) => i.section === section)
        .map(
          (i) => `<tr><td style="padding:6px 0"><div style="border:1px solid #EDE9FE;background:#FAF5FF;border-radius:14px;padding:16px">
  <div style="font-size:16px;font-weight:800;color:${INK};margin-bottom:4px">${esc(i.title)}</div>
  <div style="font-size:14px;line-height:1.6;color:#4B5563;margin-bottom:10px">${esc(i.summary)}</div>
  <a href="${i.href}" style="font-size:14px;font-weight:800;color:${PURPLE};text-decoration:none">${esc(i.cta)} →</a>
</div></td></tr>`,
        )
        .join('');
      return `<p style="margin:20px 0 6px;font-size:13px;font-weight:800;letter-spacing:1.5px;color:${PURPLE}">${SECTION_EMOJI[section] ?? '✨'} ${esc(section.toUpperCase())}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`;
    })
    .join('');
  const body = `
<h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:${INK}">Hey {{{contact.first_name|there}}}, there's something new on LC STEM 👀</h1>
<p style="margin:0;font-size:15px;line-height:1.7">Here's what just went up on lcstem.com. Tap any link to jump straight to it.</p>
${blocks}
<p style="margin:26px 0 0">${button(SITE_URL, 'Visit lcstem.com →')}</p>`;
  return {
    subject,
    html: layout({
      preheader: `${lead.title}${items.length > 1 ? ` and ${items.length - 1} more update${items.length > 2 ? 's' : ''}` : ''}`,
      body,
      footer: `You subscribed to updates at <a href="${SITE_URL}" style="color:#6B7280">lcstem.com</a>. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#6B7280">Unsubscribe</a> anytime.<br>LC STEM · Livingstone College · Salisbury, NC`,
    }),
  };
}

export function inquiryEmail(i: { name: string; email: string; topic: string; major: string; message: string }) {
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;font-size:13px;color:#6B7280;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:6px 0;font-size:14px;color:${INK}">${v}</td></tr>`;
  return layout({
    preheader: `New inquiry from ${i.name}`,
    body: `<h1 style="margin:0 0 12px;font-size:22px;color:${INK}">New inquiry from the website</h1>
<table role="presentation" cellpadding="0" cellspacing="0">
${row('Name', esc(i.name))}${row('Email', `<a href="mailto:${esc(i.email)}" style="color:${PURPLE}">${esc(i.email)}</a>`)}${row('Topic', esc(i.topic))}${i.major ? row('Program', esc(i.major)) : ''}
</table>
<div style="margin-top:16px;padding:16px;border-radius:14px;background:#F9FAFB;border:1px solid #E5E7EB;font-size:15px;line-height:1.7;white-space:pre-wrap">${esc(i.message)}</div>
<p style="margin:16px 0 0;font-size:13px;color:#6B7280">Hit reply to answer ${esc(i.name)} directly.</p>`,
    footer: 'Sent from the contact form on lcstem.com.',
  });
}

export function inquiryReceiptEmail(name: string) {
  return {
    subject: 'We got your message 👋',
    html: layout({
      preheader: 'Thanks for reaching out to LC STEM.',
      body: `<h1 style="margin:0 0 8px;font-size:24px;color:${INK}">Thanks, ${esc(name)}!</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.7">We got your message and someone from LC STEM will get back to you soon. If you think of anything else, just reply to this email.</p>
<p style="margin:0">${button(`${SITE_URL}/opportunities`, 'See student opportunities →')}</p>`,
      footer: `LC STEM · Livingstone College · Salisbury, NC · <a href="${SITE_URL}" style="color:#6B7280">lcstem.com</a>`,
    }),
  };
}
