import { describe, expect, it } from 'vitest';
import { formatCalendarDay, formatTimeRange, nextExpectedMeetup, secondSunday } from './schedule';

describe('secondSunday', () => {
  it('finds the 2nd Sunday', () => {
    expect(secondSunday(2026, 12)).toBe(13);
    expect(secondSunday(2027, 1)).toBe(10);
    expect(secondSunday(2026, 2)).toBe(8); // month starting on a Sunday
  });
});

describe('nextExpectedMeetup', () => {
  it('uses this month before the meetup ends', () => {
    expect(nextExpectedMeetup(new Date('2026-12-01T12:00:00-06:00'))).toEqual({ year: 2026, month: 12, day: 13 });
    expect(nextExpectedMeetup(new Date('2026-12-13T20:30:00-06:00'))).toEqual({ year: 2026, month: 12, day: 13 });
  });

  it('rolls to next month (and year) once it has passed', () => {
    expect(nextExpectedMeetup(new Date('2026-12-13T21:00:00-06:00'))).toEqual({ year: 2027, month: 1, day: 10 });
    expect(nextExpectedMeetup(new Date('2026-11-29T02:00:00-06:00'))).toEqual({ year: 2026, month: 12, day: 13 });
  });

  it('judges the date in Central time, not UTC', () => {
    // 2027-01-11T02:00Z is still Jan 10, 8 PM in San Antonio.
    expect(nextExpectedMeetup(new Date('2027-01-11T02:00:00Z'))).toEqual({ year: 2027, month: 1, day: 10 });
  });

  it('formats as a short day', () => {
    expect(formatCalendarDay({ year: 2027, month: 1, day: 10 })).toBe('Sun, Jan 10');
  });
});

describe('formatTimeRange', () => {
  const at = (iso: string) => new Date(iso);
  it('shares the period when both ends match', () => {
    expect(formatTimeRange(at('2026-12-13T19:00:00-06:00'), at('2026-12-13T21:00:00-06:00'))).toBe('7 to 9 PM');
  });
  it('spells out both periods and minutes when needed', () => {
    expect(formatTimeRange(at('2026-09-30T11:30:00-05:00'), at('2026-09-30T13:00:00-05:00'))).toBe('11:30 AM to 1 PM');
  });
  it('handles a missing end', () => {
    expect(formatTimeRange(at('2026-12-13T19:00:00-06:00'))).toBe('7 PM');
  });
});
