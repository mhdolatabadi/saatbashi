import { fromDate } from '../lib/persianDate';
import type { PrayerSchedule } from '../lib/prayerTimes';
import tables1405 from './official-prayer-times-1405.json';

// University of Tehran Calendar Center tables, from official-prayer-data at 5010231508afedcd4bce85ed70880b5fab53f523.
// Each day stores six four-digit clocks in publication order, without punctuation.
export const OFFICIAL_PRAYER_SOURCE = 'https://calendar.ut.ac.ir/اوقات-شرعي-مراکز-استانها';
const tables: Record<number, Partial<Record<string, string[]>>> = { 1405: tables1405 };

export function officialPrayerTimes(city: string, date: Date): (PrayerSchedule & { midnight: string }) | undefined {
  const { year, month, day } = fromDate(date);
  const monthTable = tables[year]?.[city]?.[month - 1];
  const start = (day - 1) * 24;
  const row = monthTable?.slice(start, start + 24);
  if (row?.length !== 24) return;
  const clock = (index: number) => `${row.slice(index, index + 2)}:${row.slice(index + 2, index + 4)}`;
  return { fajr: clock(0), sunrise: clock(4), dhuhr: clock(8), sunset: clock(12), maghrib: clock(16), midnight: clock(20) };
}
