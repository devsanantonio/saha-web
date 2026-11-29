import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MapBase } from './MapBase';
import {
  MAX_ARROWS,
  TARGET,
  VIEW_H,
  VIEW_W,
  captionFor,
  initialArrows,
  makeArrow,
  type Arrow,
} from '../lib/arrows';
import { DISCORD_PATH, MAPS_URL, VENUE_ADDRESS } from '../lib/site';

const FLIGHT_MS = 520;
const STAGGER_MS = 140;

function usePrefersReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function ArrowMap() {
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const reduced = usePrefersReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);
  const nextId = useRef(0);

  // Hold the opening volley until the map scrolls into view so people actually see it land.
  useEffect(() => {
    const el = frameRef.current;
    const start = () => {
      const first = initialArrows();
      nextId.current = first.length;
      setArrows(first);
    };
    if (!el || !('IntersectionObserver' in window)) return start();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pulse = useCallback(() => {
    if (reduced) return;
    pulseRef.current?.animate(
      [
        { transform: 'scale(1)', opacity: 0.9 },
        { transform: 'scale(6)', opacity: 0 },
      ],
      { duration: 480, easing: 'ease-out' },
    );
  }, [reduced]);

  const shake = useCallback(() => {
    if (reduced) return;
    layerRef.current?.animate(
      [0, -9, 9, -7, 7, -4, 4, 0].map((x) => ({ transform: `translate(${x}px, 0)` })),
      { duration: 480, easing: 'ease-in-out' },
    );
  }, [reduced]);

  const addArrow = () => {
    if (arrows.length >= MAX_ARROWS) {
      shake();
      return;
    }
    const arrow = makeArrow(nextId.current++, Math.random() * Math.PI * 2);
    setArrows((prev) => [...prev, arrow]);
    if (arrows.length + 1 === MAX_ARROWS) setTimeout(shake, reduced ? 0 : FLIGHT_MS + 60);
  };

  const count = arrows.length;
  const stage = captionFor(count);

  return (
    <figure className="arrow-map">
      <div ref={frameRef} className="arrow-map-frame">
        <button
          type="button"
          className="arrow-map-button"
          onClick={addArrow}
          aria-label={`Map of ${VENUE_ADDRESS}, near Bandera Rd and Huebner Rd. Arrows point at the entrance. Press to add another arrow.`}
        >
          <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="presentation" focusable="false">
            <MapBase />
            <circle ref={pulseRef} cx={TARGET.x} cy={TARGET.y} r="6"
              className="arrow-pulse"
              style={{ transformOrigin: `${TARGET.x}px ${TARGET.y}px` }}
            />
            <g ref={layerRef}>
              {arrows.map((arrow, i) => (
                <ArrowShape
                  key={arrow.id}
                  arrow={arrow}
                  delay={arrow.id < 6 ? i * STAGGER_MS : 0}
                  reduced={reduced}
                  onLand={pulse}
                />
              ))}
            </g>
          </svg>
        </button>
      </div>
      <figcaption>
        <p className="arrow-caption" aria-live="polite">
          {stage === 'start' && 'The entrance. Tap if you still can’t find it.'}
          {stage === 'there' && 'It’s right there.'}
          {stage === 'look' && 'Look for the arrows.'}
          {stage === 'running-out' && 'We’re running out of arrows.'}
          {stage === 'out' && (
            <>
              Out of arrows. <a href={DISCORD_PATH}>Ask in Discord.</a>
            </>
          )}
        </p>
        <p className="arrow-address">
          {VENUE_ADDRESS}
          <br />
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
            Directions in Google Maps
          </a>
        </p>
      </figcaption>
    </figure>
  );
}

type ArrowShapeProps = { arrow: Arrow; delay: number; reduced: boolean; onLand: () => void };

const ArrowShape = memo(function ArrowShape({ arrow, delay, reduced, onLand }: ArrowShapeProps) {
  const groupRef = useRef<SVGGElement>(null);
  const shaftRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGPathElement>(null);

  // Animate once on mount. fill: 'backwards' holds the first frame through the stagger delay.
  useLayoutEffect(() => {
    if (reduced) return;
    const { dir } = arrow;
    const back = (d: number) => `translate(${-dir.x * d}px, ${-dir.y * d}px)`;
    groupRef.current?.animate(
      [
        { transform: back(160), opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { transform: back(-10), offset: 0.82 },
        { transform: back(0), opacity: 1 },
      ],
      { duration: FLIGHT_MS, delay, easing: 'cubic-bezier(.2,.75,.3,1)', fill: 'backwards' },
    );
    shaftRef.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: FLIGHT_MS * 0.8,
      delay,
      easing: 'ease-out',
      fill: 'backwards',
    });
    headRef.current?.animate(
      [{ transform: 'scale(0)' }, { transform: 'scale(1.3)', offset: 0.7 }, { transform: 'scale(1)' }],
      { duration: 220, delay: delay + FLIGHT_MS * 0.6, easing: 'ease-out', fill: 'backwards' },
    );
    const t = setTimeout(onLand, delay + FLIGHT_MS * 0.82);
    return () => clearTimeout(t);
    // Mount-only: an arrow animates in exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <g ref={groupRef} className="arrow">
      <path ref={shaftRef} d={arrow.shaft} pathLength={1} className="arrow-shaft" />
      <path
        ref={headRef}
        d={arrow.head}
        className="arrow-head"
        style={{ transformOrigin: `${arrow.tip.x}px ${arrow.tip.y}px` }}
      />
    </g>
  );
});
