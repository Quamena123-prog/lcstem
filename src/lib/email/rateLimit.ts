// Best-effort, per-instance limit so one visitor can't spam the forms.
const hits = new Map<string, number[]>();

export function tooManyRequests(request: Request, max = 5, windowMs = 10 * 60 * 1000): boolean {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
