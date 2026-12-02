
import React from 'react';
import { WORLD_W, WORLD_H, WORLD_TOP, worldDots } from '../data/worldDots';
import '../styles/bandworld.css';

/* longitude / latitude -> map coordinates */
const pos = (lon, lat) => [lon + 180, WORLD_TOP - lat];

/* Dubai is the hub. It is also the UAE buyer, so it has no line of its own. */
const HUB = { at: pos(55.3, 25.2) };

/* label = [dx, dy] offset from the pin, anchor = start | middle | end */

/* SUPPLIERS: blue dotted lines */
const SUPPLIERS = [
  { name: 'India',       at: pos(72.9, 19.1),   label: [3.2, 4],     anchor: 'start' },
  { name: 'China',       at: pos(121.5, 31.2),  label: [3.2, 1.5],   anchor: 'start' },
  { name: 'Hong Kong',   at: pos(114.2, 22.3),  label: [-3, 4.5],    anchor: 'end' },
  { name: 'South Korea', at: pos(129.0, 35.1),  label: [3.2, -1.5],  anchor: 'start' },
];

/* BUYERS: green dotted lines */
const BUYERS = [
  { name: 'Pakistan',  at: pos(74.3, 31.5),   label: [0, -3.5],    anchor: 'middle' },
  { name: 'Malaysia',  at: pos(100.3, 5.4),   label: [3.2, -2],    anchor: 'start' },
  { name: 'Singapore', at: pos(103.8, 1.35),  label: [3.2, 3],     anchor: 'start' },
  { name: 'Kenya',     at: pos(36.8, -1.3),   label: [3, -1.2],    anchor: 'start' },
  { name: 'Rawanda',    at: pos(30.1, -1.95),  label: [-3, 0.8],    anchor: 'end' },
  { name: 'Tanzania',  at: pos(39.3, -6.8),   label: [3, 2],       anchor: 'start' },
  { name: 'Zambia',    at: pos(28.3, -15.4),  label: [-3, 1.5],    anchor: 'end' },
];

const PLACES = [
  ...SUPPLIERS.map((p) => ({ ...p, type: 'supplier' })),
  ...BUYERS.map((p) => ({ ...p, type: 'buyer' })),
];

/* curved route from Dubai to a country */
const route = ([x1, y1], [x2, y2]) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const lift = Math.hypot(x2 - x1, y2 - y1) * 0.28;
  return `M${x1} ${y1} Q${mx} ${my - lift} ${x2} ${y2}`;
};

export default function Band() {
  const [hx, hy] = HUB.at;

  return (
    <section className="band-world section">
      {/* left: heading, paragraph, legend */}
      <div className="bw-text">
        <div className="eyebrow"><span /> POSITIONED FOR POSSIBILITY</div>
        <h2>From Dubai.<br /><span>To the world.</span></h2>
        <p>Third-port and re-export trade, connecting sourcing requirements with supply across continents.</p>

        {/* <div className="bw-legend">
          <div className="bw-leg">
            <span className="bw-key bw-key-sup" />
            <div>
              <b>Suppliers</b>
              <small>{SUPPLIERS.map((s) => s.name).join(', ')}</small>
            </div>
          </div>
          <div className="bw-leg">
            <span className="bw-key bw-key-buy" />
            <div>
              <b>Buyers</b>
              <small>{['UAE', ...BUYERS.map((b) => b.name)].join(', ')}</small>
            </div>
          </div>
        </div> */}
      </div>

      {/* right: world map */}
      <svg
        className="bw-map"
        viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
        role="img"
        aria-label="Trade map. Suppliers in India, China, Hong Kong and South Korea. Buyers in UAE, Pakistan, Malaysia, Singapore, Kenya, Rwanda, Tanzania and Zambia."
      >
        <path className="bw-land" d={worldDots} />

        {/* dotted routes */}
        {PLACES.map((c, i) => (
          <path
            key={c.name}
            id={'bw-r' + i}
            className={'bw-route ' + c.type}
            d={route(HUB.at, c.at)}
          />
        ))}

        {/* pins, moving dots, labels */}
        {PLACES.map((c, i) => (
          <g key={c.name}>
            <circle className={'bw-pin ' + c.type} cx={c.at[0]} cy={c.at[1]} r="1.4" />

            <circle className={'bw-moving ' + c.type} r="0.9">
              {c.type === 'supplier' ? (
                /* suppliers: goods travel TO Dubai */
                <animateMotion
                  dur={5 + (i % 4) * 0.7 + 's'}
                  begin={i * 0.4 + 's'}
                  repeatCount="indefinite"
                  keyPoints="1;0"
                  keyTimes="0;1"
                  calcMode="linear"
                >
                  <mpath href={'#bw-r' + i} />
                </animateMotion>
              ) : (
                /* buyers: goods travel FROM Dubai */
                <animateMotion
                  dur={5 + (i % 4) * 0.7 + 's'}
                  begin={i * 0.4 + 's'}
                  repeatCount="indefinite"
                >
                  <mpath href={'#bw-r' + i} />
                </animateMotion>
              )}
            </circle>

            <text
              className="bw-label"
              x={c.at[0] + c.label[0]}
              y={c.at[1] + c.label[1]}
              textAnchor={c.anchor}
            >
              {c.name}
            </text>
          </g>
        ))}

        {/* Dubai hub (also the UAE buyer) */}
        <circle className="bw-ring" cx={hx} cy={hy} r="2.5" />
        <circle className="bw-hub" cx={hx} cy={hy} r="2.1" />
        <text className="bw-label bw-hub-label" x={hx - 3.5} y={hy - 3.2} textAnchor="end">Dubai, UAE</text>
      </svg>
    </section>
  );
}