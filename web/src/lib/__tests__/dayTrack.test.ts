import { describe, expect, it } from 'vitest';
import { dayTiles, dayTrack, nextRow } from '../dayTrack';
import type { PrayerSchedule, PrayerTimes } from '../prayerTimes';

const times: PrayerTimes = {
  fajr: '04:30',
  sunrise: '06:00',
  dhuhr: '12:00',
  asr: '15:30',
  sunset: '18:00',
  maghrib: '18:20',
  isha: '19:30',
};

describe('next row', () => {
  it('picks the next row of the day, sunrise and sunset included', () => {
    expect(nextRow(times, 5 * 60)).toMatchObject({ key: 'sunrise', shortLabel: 'طلوع', minutesLeft: 60, tomorrow: false });
    expect(nextRow(times, 15 * 60)).toMatchObject({ key: 'asr', label: 'اذان عصر', time: '15:30', minutesLeft: 30 });
  });
  it("counts to tomorrow's dawn after Isha", () => {
    expect(nextRow(times, 23 * 60)).toMatchObject({ key: 'fajr', minutesLeft: 330, tomorrow: true });
  });
});

describe('day track', () => {
  it('shows Shar’i midnight after the five adhans during the day', () => {
    const track = dayTrack(times, 15 * 60);
    expect(track.night).toBe(false);
    expect(track.marks.map((m) => m.key)).toEqual(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'midnight']);
    expect(track.marks.map((m) => m.state)).toEqual(['past', 'past', 'next', 'future', 'future', 'future']);
    expect(track.marks[0].position).toBe(0);
    expect(track.marks[5]).toMatchObject({ time: '23:15', position: 1 });
    expect(track.progress).toBeCloseTo((15 * 60 - 270) / (1395 - 270));
  });
  it('places marks at their true time and lifts a crowded label above the bar', () => {
    const track = dayTrack(times, 15 * 60);
    // Dawn 04:30 to midnight 23:15 is 1,125 minutes.
    expect(track.marks.map((m) => m.position)).toEqual([0, 450 / 1125, 660 / 1125, 830 / 1125, 900 / 1125, 1]);
    // Maghrib is too close to Asr to share its lane.
    expect(track.marks.map((m) => m.lane)).toEqual([0, 0, 0, 1, 0, 0]);
  });
  it('places midnight after Isha when it falls after 00:00', () => {
    const track = dayTrack({ ...times, fajr: '05:00', sunset: '20:00', maghrib: '20:20', isha: '21:00' }, 15 * 60);
    expect(track.marks[4].position).toBeLessThan(1);
    expect(track.marks[5]).toMatchObject({ key: 'midnight', time: '00:30', position: 1 });
  });
  it('runs from Isha through midnight to the next dawn at night', () => {
    // Shar'i midnight is halfway from sunset (18:00) to the next dawn (04:30): 23:15.
    const evening = dayTrack(times, 21 * 60);
    expect(evening.night).toBe(true);
    expect(evening.marks.map((m) => [m.key, m.time, m.state])).toEqual([
      ['isha', '19:30', 'past'],
      ['midnight', '23:15', 'next'],
      ['fajr', '04:30', 'future'],
    ]);
    const beforeDawn = dayTrack(times, 2 * 60);
    expect(beforeDawn.marks.map((m) => m.state)).toEqual(['past', 'past', 'next']);
    expect(beforeDawn.progress).toBeCloseTo((2 * 60 + 1440 - 1170) / (270 + 1440 - 1170));
  });
});

describe('day tiles', () => {
  it('dims elapsed rows and marks the next one', () => {
    const tiles = dayTiles(times, 15 * 60);
    expect(tiles.map((t) => t.state)).toEqual(['past', 'past', 'past', 'next', 'future', 'future', 'future', 'future']);
    expect(tiles[7]).toMatchObject({ key: 'midnight', time: '23:15' });
  });
  it("marks dawn as next after Isha, standing in for tomorrow's", () => {
    expect(dayTiles(times, 23 * 60).map((t) => t.state)).toEqual(['next', 'past', 'past', 'past', 'past', 'past', 'past', 'future']);
  });
});

it('uses the official midnight and dawn without calculating unpublished prayers', () => {
  const official: PrayerSchedule = {
    fajr: '05:28', sunrise: '06:57', dhuhr: '11:54', sunset: '16:51', maghrib: '17:11', midnight: '23:09',
    previousEvening: { maghrib: '17:12', midnight: '23:08' }, tomorrowFajr: '05:29',
  };
  expect(dayTrack(official, 15 * 60).marks.map(({ key, time }) => [key, time])).toEqual([
    ['fajr', '05:28'], ['dhuhr', '11:54'], ['maghrib', '17:11'], ['midnight', '23:09'],
  ]);
  expect(dayTrack(official, 2 * 60).marks.map(({ time }) => time)).toEqual(['17:12', '23:08', '05:28']);
  expect(dayTrack(official, 21 * 60).marks.map(({ time }) => time)).toEqual(['17:11', '23:09', '05:29']);
  expect(nextRow(official, 21 * 60)).toMatchObject({ time: '05:29', tomorrow: true });
  expect(dayTiles(official, 15 * 60)).toHaveLength(6);
});
