import { ArrowMap } from './components/ArrowMap';
import { Events } from './components/Events';
import { Rules } from './components/Rules';
import { DISCORD_PATH, MAPS_URL, VENUE_ADDRESS } from './lib/site';

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <p className="schedule">7 to 9 PM · 2nd Sunday every month (except during DEFCON)</p>
        <h1 className="logo">
          <img src="/logo.webp" width={1064} height={570} alt="SAHA, San Antonio Hackers Association" />
        </h1>
        <dl className="contact">
          <div>
            <dt>chat</dt>
            <dd>
              <a href={DISCORD_PATH}>discord</a>
            </dd>
          </div>
          <div>
            <dt>where</dt>
            <dd>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                {VENUE_ADDRESS}
              </a>
            </dd>
          </div>
        </dl>
      </header>

      <main id="main">
        <Events />
        <Rules />
        <section className="section" aria-labelledby="find-heading">
          <h2 id="find-heading">Finding the door</h2>
          <ArrowMap />
        </section>
      </main>

      <footer className="site-footer">
        <p>San Antonio Hackers Association. Community, not corporate. No tracking on this site.</p>
      </footer>
    </>
  );
}
