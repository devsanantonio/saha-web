const NS = 'https://www.devsa.community/ns/event-feed/1.0';

export type EventType = 'in-person' | 'virtual' | 'hybrid';

export type FeedEvent = {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  type?: EventType;
  venue?: string;
  address?: string;
  hosts: { id?: string; name: string }[];
  detailsUrl: string;
};

// Fields are omitted from the feed when unset, never empty, so every lookup is optional.
export function parseFeed(xml: string): FeedEvent[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('Feed is not valid XML');

  const events: FeedEvent[] = [];
  for (const item of Array.from(doc.getElementsByTagName('item'))) {
    const plain = (tag: string) => item.getElementsByTagName(tag)[0]?.textContent?.trim() || undefined;
    const devsa = (tag: string) => item.getElementsByTagNameNS(NS, tag)[0]?.textContent?.trim() || undefined;

    const start = toDate(devsa('eventStart'));
    const detailsUrl = devsa('detailsUrl') ?? plain('link');
    if (!start || !detailsUrl) continue;

    const type = devsa('eventType');
    events.push({
      id: plain('guid') ?? detailsUrl,
      title: plain('title') ?? 'SAHA meetup',
      start,
      end: toDate(devsa('eventEnd')),
      type: type === 'in-person' || type === 'virtual' || type === 'hybrid' ? type : undefined,
      venue: devsa('venue'),
      address: devsa('address'),
      hosts: Array.from(item.getElementsByTagNameNS(NS, 'host')).map((el) => ({
        id: el.getAttribute('id') ?? undefined,
        name: el.textContent?.trim() ?? '',
      })),
      detailsUrl: safeUrl(detailsUrl),
    });
  }
  return events;
}

function toDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

// Only allow http(s) links out of the feed.
function safeUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // fall through
  }
  return 'https://www.devsa.community/events';
}

export const coHosts = (event: FeedEvent) => event.hosts.filter((h) => h.id !== 'saha' && h.name);
