import { describe, expect, it } from 'vitest';
import { demoTimeToday, timeAwarenessAt } from './timeAwareness';

describe('time awareness progression', () => {
  it('starts empty at midnight and resets cleanly the following day', () => {
    const today = new Date(2026, 11, 12, 0, 0, 0);
    const next = new Date(2026, 11, 13, 0, 0, 0);
    expect(timeAwarenessAt(today).dayProgress).toBe(0);
    expect(timeAwarenessAt(today).quarterProgress).toBe(0);
    expect(timeAwarenessAt(next).dayProgress).toBe(0);
  });

  it('uses the actual local day length, including DST', () => {
    const sample = new Date(2026, 2, 29, 12, 0, 0);
    const midnight = new Date(2026, 2, 29);
    const tomorrow = new Date(2026, 2, 30);
    const result = timeAwarenessAt(sample);
    expect(result.secondsInDay).toBe((tomorrow.getTime() - midnight.getTime()) / 1000);
    expect(result.dayProgress).toBeCloseTo((sample.getTime() - midnight.getTime()) / (tomorrow.getTime() - midnight.getTime()), 9);
  });

  it('tracks a visible minute and the 15 minute cycle independently', () => {
    const state = timeAwarenessAt(new Date(2026, 11, 12, 10, 7, 30));
    expect(state.secondProgress).toBeCloseTo(0.5);
    expect(state.quarterMinute).toBe(7);
    expect(state.quarterProgress).toBeCloseTo(0.5);
  });

  it('creates a demo time on the same local date', () => {
    const original = new Date(2026, 11, 12, 22, 10);
    const demo = demoTimeToday(original, 8, 24);
    expect([demo.getFullYear(), demo.getMonth(), demo.getDate(), demo.getHours(), demo.getMinutes()])
      .toEqual([2026, 11, 12, 8, 24]);
  });
});
