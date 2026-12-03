import { toHijri, type HijriDate } from '../lib/hijriDate';

// First days of lunar months in Iran's published 1405 and 1406 calendars, in Gregorian civil dates.
// 1405: https://www.avazehgostar.com/file/pdf/calendar_1405
// 1406: https://calendar.ut.ac.ir/ (تقویم سال ۱۴۰۶)
const months = [
  [1447, 10, 2026, 3, 21],
  [1447, 11, 2026, 4, 19],
  [1447, 12, 2026, 5, 18],
  [1448, 1, 2026, 6, 16],
  [1448, 2, 2026, 7, 16],
  [1448, 3, 2026, 8, 14],
  [1448, 4, 2026, 9, 13],
  [1448, 5, 2026, 10, 12],
  [1448, 6, 2026, 11, 11],
  [1448, 7, 2026, 12, 11],
  [1448, 8, 2027, 1, 10],
  [1448, 9, 2027, 2, 8],
  [1448, 10, 2027, 3, 10],
  [1448, 11, 2027, 4, 8],
  [1448, 12, 2027, 5, 8],
  [1449, 1, 2027, 6, 6],
  [1449, 2, 2027, 7, 6],
  [1449, 3, 2027, 8, 4],
  [1449, 4, 2027, 9, 2],
  [1449, 5, 2027, 10, 2],
  [1449, 6, 2027, 10, 31],
  [1449, 7, 2027, 11, 30],
  [1449, 8, 2027, 12, 30],
  [1449, 9, 2028, 1, 28],
  [1449, 10, 2028, 2, 27],
].map(([year, month, gy, gm, gd]) => ({ year, month, start: Date.UTC(gy, gm - 1, gd) }));

export function officialLunarDate(date: Date): HijriDate | undefined {
  const civilDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  if (civilDay >= Date.UTC(2028, 2, 20)) return;
  // The official calendar also states the lunar date of Nowruz eve.
  if (civilDay === Date.UTC(2026, 2, 20)) return { year: 1447, month: 9, day: 30 };
  const month = months.findLast(({ start }) => start <= civilDay);
  if (!month) return;
  return { year: month.year, month: month.month, day: 1 + (civilDay - month.start) / 86_400_000 };
}

export function calendarLunarDate(date: Date): HijriDate {
  return officialLunarDate(date) ?? toHijri(date);
}
