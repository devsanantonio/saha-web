// Line-art trace of the Bandera Rd and Huebner Rd corner (north is up).
// Coordinates share the arrow layer's 1000x609 viewBox.

const BANDERA_ANGLE = 60.1;
const HUEBNER_ANGLE = -53.9;

export function MapBase() {
  return (
    <g className="map-base" aria-hidden="true">
      <defs>
        <pattern id="stalls" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(48)">
          <line x1="0" y1="0" x2="0" y2="16" className="map-stall" />
        </pattern>
        <pattern id="yard" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <circle cx="5" cy="5" r="1" className="map-dot" />
        </pattern>
      </defs>

      <rect width="1000" height="609" className="map-ground" />

      {/* Neighborhood east of Huebner */}
      <polygon points="985,0 1000,0 1000,609 545,609" className="map-yard" />
      <g className="map-house">
        <rect x="860" y="236" width="32" height="26" transform="rotate(-20 876 249)" />
        <rect x="915" y="212" width="30" height="26" transform="rotate(-20 930 225)" />
        <rect x="955" y="178" width="32" height="26" transform="rotate(-20 971 191)" />
        <rect x="930" y="300" width="34" height="28" transform="rotate(-20 947 314)" />
        <rect x="830" y="340" width="32" height="26" transform="rotate(-20 846 353)" />
        <rect x="790" y="430" width="32" height="28" transform="rotate(32 806 444)" />
        <rect x="870" y="470" width="32" height="28" transform="rotate(32 886 484)" />
        <rect x="935" y="510" width="32" height="28" transform="rotate(32 951 524)" />
      </g>

      {/* Apartments and pool north of the strip */}
      <g className="map-building">
        <polygon points="560,40 640,10 690,80 610,110" />
        <polygon points="600,120 660,96 710,170 650,194" />
        <polygon points="700,20 760,0 800,60 740,84" />
      </g>
      <rect x="560" y="172" width="34" height="20" rx="8" transform="rotate(-25 577 182)" className="map-pool" />

      {/* West side of Bandera */}
      <polygon points="0,330 175,330 335,609 0,609" className="map-lot" />
      <g className="map-building">
        <polygon points="0,116 70,110 80,210 0,216" />
        <polygon points="60,255 150,250 160,315 70,320" />
        <polygon points="206,29 262,22 270,76 214,82" />
      </g>

      {/* Parking for the strip center */}
      <polygon points="250,69 325,62 350,281 275,250" className="map-lot" />
      <polygon points="360,300 472,256 600,385 525,412 400,375" className="map-lot" />

      {/* Strip center with SAHA. Suite 10 is at the elbow. */}
      <polygon points="331,60 412,38 481,144 648,328 606,375 475,248 356,290" className="map-building map-strip" />
      <g className="map-units">
        {[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((t) => {
          const ax = 481 + (648 - 481) * t;
          const ay = 144 + (328 - 144) * t;
          const bx = 475 + (606 - 475) * t;
          const by = 248 + (375 - 248) * t;
          return <line key={t} x1={ax} y1={ay} x2={bx} y2={by} />;
        })}
        <line x1="348" y1="140" x2="440" y2="122" />
        <line x1="352" y1="200" x2="462" y2="186" />
      </g>
      <polygon points="387,362 444,350 455,410 398,425" className="map-building" />
      <polygon points="640,470 860,520 830,609 600,609" className="map-building" />

      {/* Roads */}
      <polygon points="62,0 126,0 476,609 412,609" className="map-road" />
      <polygon points="935,0 975,0 531,609 491,609" className="map-road" />
      <path d="M735,330 L1000,232" className="map-street" />
      <path d="M748,352 L1000,520" className="map-street" />

      <g className="map-label">
        <text transform={`translate(212 220) rotate(${BANDERA_ANGLE})`}>BANDERA RD</text>
        <text transform={`translate(846 156) rotate(${HUEBNER_ANGLE})`}>HUEBNER RD</text>
        <text className="map-label-sm" transform="translate(890 258) rotate(-20)">PEPPER WOOD</text>
        <text className="map-label-sm" transform="translate(892 424) rotate(34)">TWINSPUR ST</text>
        <text className="map-label-sm" transform="translate(560 292) rotate(48)">CHURROS</text>
        <text className="map-label-sm" transform="translate(468 330) rotate(48)">SPEEDY CASH</text>
      </g>

      <g className="map-compass" transform="translate(34 560)">
        <path d="M0,18 L0,-14 M-7,-6 L0,-14 L7,-6" />
        <text x="12" y="6">N</text>
      </g>
    </g>
  );
}
