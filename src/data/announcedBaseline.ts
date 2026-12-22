import { biologyLaunchKeys } from './biology-opportunities';

/**
 * Everything that was already on the site when update emails were switched on
 * (Dec 16, 2026). These are never emailed. Anything added after this, like a new
 * opportunity, achievement, featured student, news story or event, is picked up
 * by /api/cron/notify-updates and emailed to subscribers once.
 */
export const announcedBaseline: string[] = [
  'comp:9',
  'comp:8',
  'comp:4',
  'comp:5',
  'comp:7',
  'proj:3',
  'proj:4',
  'proj:5',
  'proj:6',
  'proj:7',
  'proj:8',
  'spot:1',
  'spot:2',
  'spot:4',
  'spot:26',
  'spot:24',
  'spot:5',
  'spot:8',
  'spot:9',
  'spot:10',
  'spot:11',
  'spot:12',
  'spot:13',
  'spot:14',
  'spot:15',
  'spot:16',
  'spot:17',
  'spot:18',
  'spot:20',
  'spot:21',
  'spot:22',
  'spot:23',
  'spot:31',
  'spot:29',
  'spot:27',
  'spot:28',
  'news:1',
  'news:2',
  'news:3',
  'event:1',
  'event:2',
  'event:3',
  'event:4',
];

/**
 * Items the daily cron must NOT email, because they go out in their own one-time email that a
 * person approves first (see scripts/biology-announcement.mts). The 59 verified Biology listings
 * added Dec 22, 2026 are here: without this, the daily cron would announce them automatically.
 */
export const announcedSeparately: string[] = [...biologyLaunchKeys];
