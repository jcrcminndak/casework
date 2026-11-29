import { addDays } from '@/server/lifecycle/window';

/** Remaining days in the Chicago calendar week, through Sunday. */
export function endOfDueWeek(today: string) {
  const weekday = new Date(today + 'T12:00:00Z').getUTCDay();
  return addDays(today, (7 - weekday) % 7);
}
