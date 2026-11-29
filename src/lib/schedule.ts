export const TIME_ZONE = 'America/Chicago';

export type CalendarDay = { year: number; month: number; day: number };

function chicagoNow(now: Date): CalendarDay & { hour: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour') };
}

export function secondSunday(year: number, month: number): number {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return 1 + ((7 - firstWeekday) % 7) + 7;
}

// Meetups run 7 to 9 PM, so the current month's date still counts until 9 PM Central.
export function nextExpectedMeetup(now = new Date()): CalendarDay {
  const today = chicagoNow(now);
  const thisMonth = secondSunday(today.year, today.month);
  if (today.day < thisMonth || (today.day === thisMonth && today.hour < 21)) {
    return { year: today.year, month: today.month, day: thisMonth };
  }
  const year = today.month === 12 ? today.year + 1 : today.year;
  const month = today.month === 12 ? 1 : today.month + 1;
  return { year, month, day: secondSunday(year, month) };
}

export function formatCalendarDay({ year, month, day }: CalendarDay): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatEventDay(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatEventDayLong(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

type Clock = { hour: number; minute: number; period: 'AM' | 'PM' };

function clock(date: Date): Clock {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    period: get('dayPeriod').toUpperCase() === 'AM' ? 'AM' : 'PM',
  };
}

const hm = (c: Clock) => (c.minute ? `${c.hour}:${String(c.minute).padStart(2, '0')}` : `${c.hour}`);

// "7 to 9 PM", "11 AM to 1 PM", "7:30 PM"
export function formatTimeRange(start: Date, end?: Date): string {
  const s = clock(start);
  if (!end) return `${hm(s)} ${s.period}`;
  const e = clock(end);
  return s.period === e.period ? `${hm(s)} to ${hm(e)} ${e.period}` : `${hm(s)} ${s.period} to ${hm(e)} ${e.period}`;
}
