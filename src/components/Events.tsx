import { useEffect, useState } from 'react';
import { coHosts, parseFeed, type FeedEvent } from '../lib/feed';
import {
  formatCalendarDay,
  formatEventDay,
  formatEventDayLong,
  formatTimeRange,
  nextExpectedMeetup,
} from '../lib/schedule';
import { DEVSA_EVENTS_URL, DISCORD_PATH, MAPS_URL, VENUE_ADDRESS } from '../lib/site';

const VISIBLE_UPCOMING = 3;

type FeedState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; upcoming: FeedEvent[]; past: FeedEvent[] | null };

function useSahaEvents(): FeedState {
  const [state, setState] = useState<FeedState>({ status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch('/api/events', { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: { upcoming: string | null; past: string | null } = await res.json();
        if (data.upcoming === null) throw new Error('Upcoming feed unavailable');
        const past = data.past === null ? null : safeParse(data.past);
        setState({ status: 'ready', upcoming: parseFeed(data.upcoming), past });
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' });
      }
    })();
    return () => controller.abort();
  }, []);
  return state;
}

function safeParse(xml: string): FeedEvent[] | null {
  try {
    return parseFeed(xml);
  } catch {
    return null;
  }
}

export function Events() {
  const state = useSahaEvents();
  const [showAll, setShowAll] = useState(false);

  return (
    <section className="section events" aria-labelledby="events-heading" aria-busy={state.status === 'loading'}>
      <h2 id="events-heading">Next meetup</h2>

      {state.status === 'loading' && (
        <ul className="event-list" aria-hidden="true">
          <li className="event-card event-card--skeleton" />
        </ul>
      )}

      {state.status === 'error' && <Fallback />}

      {state.status === 'ready' && state.upcoming.length === 0 && <Expected />}

      {state.status === 'ready' && state.upcoming.length > 0 && (
        <>
          <ul className="event-list">
            {(showAll ? state.upcoming : state.upcoming.slice(0, VISIBLE_UPCOMING)).map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
          {!showAll && state.upcoming.length > VISIBLE_UPCOMING && (
            <button type="button" className="text-button" onClick={() => setShowAll(true)}>
              Show {state.upcoming.length - VISIBLE_UPCOMING} more upcoming
            </button>
          )}
        </>
      )}

      {state.status === 'ready' && state.past && state.past.length > 0 && (
        <details className="past-events">
          <summary>Past events ({state.past.length})</summary>
          <ul className="past-list">
            {state.past.map((event) => (
              <li key={event.id}>
                <a href={event.detailsUrl} target="_blank" rel="noopener noreferrer">
                  {event.title}
                </a>
                <span className="past-meta">
                  <time dateTime={event.start.toISOString()}>{formatEventDayLong(event.start)}</time>
                  {event.venue && <> · {event.venue}</>}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <p className="events-source">
        Events come from the <a href={DEVSA_EVENTS_URL}>DEVSA community calendar</a>.
      </p>
    </section>
  );
}

function EventCard({ event }: { event: FeedEvent }) {
  const others = coHosts(event);
  return (
    <article className="event-card">
      <p className="event-when">
        <time dateTime={event.start.toISOString()}>
          <span className="event-day">{formatEventDay(event.start)}</span>
          <span className="event-time">{formatTimeRange(event.start, event.end)}</span>
        </time>
        {event.type && event.type !== 'in-person' && <span className="event-badge">{event.type}</span>}
      </p>
      <h3 className="event-title">{event.title}</h3>
      {(event.venue || event.address) && (
        <p className="event-where">
          {event.venue && <span>{event.venue}</span>}
          {event.address && <span>{event.address}</span>}
        </p>
      )}
      {others.length > 0 && <p className="event-hosts">With {others.map((h) => h.name).join(', ')}</p>}
      <a className="event-link" href={event.detailsUrl} target="_blank" rel="noopener noreferrer">
        Details and RSVP<span className="visually-hidden"> for {event.title}</span>
      </a>
    </article>
  );
}

function Expected() {
  const next = nextExpectedMeetup();
  const day = formatCalendarDay(next);
  if (next.month === 8) {
    return (
      <p className="event-expected">
        Next meetup is usually <strong className="nowrap">{day} · 7 to 9 PM</strong>, but August moves around for DEFCON. It&rsquo;ll be
        confirmed here once it&rsquo;s on the calendar.
      </p>
    );
  }
  return (
    <p className="event-expected">
      Next meetup expected <strong className="nowrap">{day} · 7 to 9 PM</strong>. It&rsquo;ll be confirmed here once it&rsquo;s on the
      calendar.
    </p>
  );
}

function Fallback() {
  return (
    <div className="event-expected">
      <p>
        We meet <strong>7 to 9 PM on the 2nd Sunday of every month</strong> (except during DEFCON) at{' '}
        <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
          {VENUE_ADDRESS}
        </a>
        .
      </p>
      <p>
        The calendar didn&rsquo;t load. Check the <a href={DEVSA_EVENTS_URL}>DEVSA calendar</a> or ask in{' '}
        <a href={DISCORD_PATH}>Discord</a>.
      </p>
    </div>
  );
}
