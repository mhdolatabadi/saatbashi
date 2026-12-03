import { formatDuration, midnight, type PrayerSchedule } from '../lib/prayerTimes';

export type RowKey = 'fajr' | 'sunrise' | 'dhuhr' | 'sunset' | 'maghrib' | 'midnight';

export const rows: { key: RowKey; label: string }[] = [
  { key: 'fajr', label: 'اذان صبح' },
  { key: 'sunrise', label: 'طلوع آفتاب' },
  { key: 'dhuhr', label: 'اذان ظهر' },
  { key: 'sunset', label: 'غروب آفتاب' },
  { key: 'maghrib', label: 'اذان مغرب' },
  { key: 'midnight', label: 'نیمه‌شب شرعی' },
];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function nextRowAfter(values: Record<RowKey, string>, nowMinutes: number) {
  return rows.find((row) => row.key !== 'midnight' && toMinutes(values[row.key]) > nowMinutes);
}

/** Time left to the next prayer after [nowMinutes] (minute of the day at the place). */
export function prayerCountdown(times: PrayerSchedule, nowMinutes: number): string {
  const values: Record<RowKey, string> = { ...times, midnight: midnight(times) };
  const nextRow = nextRowAfter(values, nowMinutes);
  if (!nextRow) {
    if (times.midnight && !times.tomorrowFajr) return 'جدول رسمی فردا در دسترس نیست.';
    return `${formatDuration(toMinutes(times.tomorrowFajr ?? times.fajr) + 1440 - nowMinutes)} تا اذان صبح فردا`;
  }
  return `${formatDuration(toMinutes(values[nextRow.key]) - nowMinutes)} تا ${nextRow.label}`;
}
