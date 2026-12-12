/** State of the clock. It does not infer focus, intention, or wasted time. */
export interface TimeAwarenessState {
  dayProgress: number;
  secondsInDay: number;
  secondsElapsed: number;
  secondProgress: number;
  quarterProgress: number;
  quarterMinute: number;
  remainingMinutes: number;
}

/** Based on local day boundaries (DST may make a day != 24 hours). */
export function timeAwarenessAt(instant: Date): TimeAwarenessState {
  const start = new Date(instant.getFullYear(), instant.getMonth(), instant.getDate());
  const end = new Date(instant.getFullYear(), instant.getMonth(), instant.getDate() + 1);
  const durationMs = end.getTime() - start.getTime();
  const elapsedMs = Math.max(0, Math.min(durationMs, instant.getTime() - start.getTime()));
  const elapsedSeconds = elapsedMs / 1000;
  const secondsInDay = durationMs / 1000;
  const quarterSeconds = 15 * 60;
  return {
    dayProgress: elapsedMs / durationMs,
    secondsInDay,
    secondsElapsed: elapsedSeconds,
    secondProgress: (elapsedSeconds % 60) / 60,
    quarterProgress: (elapsedSeconds % quarterSeconds) / quarterSeconds,
    quarterMinute: Math.floor((elapsedSeconds % quarterSeconds) / 60),
    remainingMinutes: Math.ceil((durationMs - elapsedMs) / 60000),
  };
}

/** A local calendar-day minute for the optional visual demo, never used for real timing. */
export function demoTimeToday(today: Date, hour: number, minute: number): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour, minute);
}
