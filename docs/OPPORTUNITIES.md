# Opportunities: listings, expiry, and emails

## Adding or updating a listing
1. Open the program's **official** page and confirm this cycle's dates. Never reuse last year's deadline.
2. Edit `src/data/biology-opportunities.ts` (or add a file per department and import it in `src/data/opportunities.ts`).
   - Dates are `YYYY-MM-DD`. Set `deadlineOn` and `expiresOn` to the deadline.
   - Next cycle not announced: `datesStatus: 'tba'`, no dates, `expiresOn` = a re-check date.
   - Application live but no deadline posted: `datesStatus: 'deadline-not-posted'`, `expiresOn` = a re-check date.
   - `verifiedOn` = the day you checked; `addedOn` = the day it first goes on the site.
3. Run `npm run check:opportunities` and `npm run build`, then push.

## Automatic expiry
- Labels come from today's date (Eastern): **Opening Soon**, **Closing Soon** (deadline within 14 days),
  **Applications Open**, **Dates To Be Announced**.
- A listing hides the day after its deadline, or after `expiresOn` when no deadline is confirmed. Records stay
  in the file (archived) so they can be rolled over to the next cycle.
- Pages rebuild hourly on Vercel and also re-check dates in the visitor's browser.

## Weekly maintenance
`.github/workflows/opportunities-check.yml` runs every Monday (or from the Actions tab). It lists listings closing
soon, closed ones to update for the next cycle, unconfirmed ones about to hide, entries not verified in 45+ days,
and broken links. The run fails when something needs attention, so GitHub emails you.

## Emails (Resend, sender updates@lcstem.com, replies to info@lcstem.com)
- **Signup** (`/api/subscribe`) adds the person to the "LC STEM Updates" segment and sends a welcome email.
  Biology subscribers get the current open Biology opportunities in it. Signing up again doesn't send a second welcome.
- **Daily job** (`/api/cron/notify-updates`, 14:00 UTC) emails anything new on the site exactly once.
- **Biology launch (Dec 22, 2026)**: the 59 verified Biology listings are excluded from the daily update list
  (`announcedSeparately`). Instead they go out once in their own category-grouped email, named
  `biology-launch-2027` in Resend, so it can never send twice. Preview it with `npm run email:biology`.
- Every update email has Resend's unsubscribe link. Subscriber addresses only live in Resend.
