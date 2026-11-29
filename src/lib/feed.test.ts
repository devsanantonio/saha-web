import { describe, expect, it } from 'vitest';
import { coHosts, parseFeed } from './feed';

const rss = (items: string) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:devsa="https://www.devsa.community/ns/event-feed/1.0"><channel>${items}</channel></rss>`;

const UPCOMING = rss(`
  <item>
    <title>Monthly Meetup</title>
    <link>https://www.devsa.community/events/monthly-meetup-dec-13</link>
    <guid isPermaLink="true">https://www.devsa.community/events/monthly-meetup-dec-13</guid>
    <devsa:eventStart>2026-12-13T19:00:00-06:00</devsa:eventStart>
    <devsa:eventEnd>2026-12-13T21:00:00-06:00</devsa:eventEnd>
    <devsa:eventType>in-person</devsa:eventType>
    <devsa:venue>Esta Noche Dance Studio and Event Center</devsa:venue>
    <devsa:address>7007 Bandera Rd Suite 10, Leon Valley, TX 78238</devsa:address>
    <devsa:host id="saha">San Antonio Hackers Association (SAHA)</devsa:host>
    <devsa:detailsUrl>https://www.devsa.community/events/monthly-meetup-dec-13</devsa:detailsUrl>
  </item>`);

describe('parseFeed', () => {
  it('reads the devsa namespace fields', () => {
    const [event] = parseFeed(UPCOMING);
    expect(event.title).toBe('Monthly Meetup');
    expect(event.start.toISOString()).toBe('2026-12-14T01:00:00.000Z');
    expect(event.end?.toISOString()).toBe('2026-12-14T03:00:00.000Z');
    expect(event.type).toBe('in-person');
    expect(event.venue).toBe('Esta Noche Dance Studio and Event Center');
    expect(event.detailsUrl).toBe('https://www.devsa.community/events/monthly-meetup-dec-13');
    expect(coHosts(event)).toEqual([]);
  });

  it('handles omitted optional fields and lists co-hosts', () => {
    const [event] = parseFeed(
      rss(`<item>
        <title>Access Granted</title>
        <devsa:eventStart>2026-09-30T13:00:00-05:00</devsa:eventStart>
        <devsa:host id="defcongroup-sa">DEF CON Group SATX</devsa:host>
        <devsa:host id="saha">San Antonio Hackers Association (SAHA)</devsa:host>
        <devsa:detailsUrl>https://www.devsa.community/events/access-granted</devsa:detailsUrl>
      </item>`),
    );
    expect(event.end).toBeUndefined();
    expect(event.venue).toBeUndefined();
    expect(coHosts(event).map((h) => h.name)).toEqual(['DEF CON Group SATX']);
  });

  it('skips items without a usable start and rejects non-http links', () => {
    const events = parseFeed(
      rss(`<item><title>No date</title><devsa:detailsUrl>https://x.test</devsa:detailsUrl></item>
        <item><title>Bad link</title><devsa:eventStart>2026-12-13T19:00:00-06:00</devsa:eventStart>
        <devsa:detailsUrl>javascript:alert(1)</devsa:detailsUrl></item>`),
    );
    expect(events).toHaveLength(1);
    expect(events[0].detailsUrl).toBe('https://www.devsa.community/events');
  });

  it('returns an empty list for an empty channel and throws on bad XML', () => {
    expect(parseFeed(rss(''))).toEqual([]);
    expect(() => parseFeed('<rss><channel>')).toThrow();
  });
});
