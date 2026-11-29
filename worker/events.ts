export const FEEDS = {
  upcoming: 'https://www.devsa.community/api/events/feed?communityId=saha',
  past: 'https://www.devsa.community/api/events/feed/past?communityId=saha',
} as const;

// Raw RSS XML per feed. The browser parses it with DOMParser; Workers have no DOMParser.
// null means that feed failed, so the page can fall back for just that section.
export type EventsPayload = { upcoming: string | null; past: string | null };

export async function loadFeeds(fetchFeed: (url: string) => Promise<Response>): Promise<EventsPayload> {
  const [upcoming, past] = await Promise.all(
    [FEEDS.upcoming, FEEDS.past].map(async (url) => {
      try {
        const res = await fetchFeed(url);
        return res.ok ? await res.text() : null;
      } catch {
        return null;
      }
    }),
  );
  return { upcoming, past };
}
