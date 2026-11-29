import type { CSSProperties } from 'react'

const MERIDIANS = [0, 30, 60, 90, 120, 150]

// Latitude rings at -60°, -30°, 0°, 30°, 60°:
// diameter scaled by cos(lat), offset vertically by R * sin(lat)
const LATITUDES = [
  { deg: -60, cos: 0.5, sin: -0.866025, equator: false },
  { deg: -30, cos: 0.866025, sin: -0.5, equator: false },
  { deg: 0, cos: 1, sin: 0, equator: true },
  { deg: 30, cos: 0.866025, sin: 0.5, equator: false },
  { deg: 60, cos: 0.5, sin: 0.866025, equator: false },
]

const ARCS = [
  {
    id: 'arc-1',
    d: 'M 18 118 Q 118 32 214 186',
    tone: 'red',
    delay: '0s',
    duration: '4.4s',
  },
  {
    id: 'arc-2',
    d: 'M 42 318 Q 116 218 186 276',
    tone: 'red',
    delay: '-1.5s',
    duration: '5.0s',
  },
  {
    id: 'arc-3',
    d: 'M 168 38 Q 268 -6 296 112',
    tone: 'cyan',
    delay: '-2.3s',
    duration: '5.4s',
  },
  {
    id: 'arc-4',
    d: 'M 652 84 Q 518 8 418 104',
    tone: 'red',
    delay: '-3.1s',
    duration: '4.8s',
  },
  {
    id: 'arc-5',
    d: 'M 188 518 Q 168 416 244 378',
    tone: 'red',
    delay: '-3.9s',
    duration: '5.2s',
  },
] as const

// Impact coordinates matched to the 680x560 SVG viewBox endpoints
const PINGS = [
  { id: 'ping-1', x: '31.47%', y: '33.21%', delay: '0.2s' },
  { id: 'ping-2', x: '27.35%', y: '49.29%', delay: '1.6s' },
  { id: 'ping-3', x: '61.47%', y: '18.57%', delay: '2.9s' },
  { id: 'ping-4', x: '35.88%', y: '67.50%', delay: '3.8s' },
] as const

export function ThreatGlobe() {
  return (
    <div className="threat-globe" aria-hidden="true">
      <div className="threat-globe-anchor">
        {/* 3D CSS Wireframe Sphere */}
        <div className="threat-globe-stage">
          <div className="threat-globe-halo" />
          <div className="threat-globe-sphere">
            {MERIDIANS.map((angle) => (
              <div
                key={`meridian-${angle}`}
                className="globe-ring globe-meridian"
                style={{ transform: `rotateY(${angle}deg)` }}
              />
            ))}
            {LATITUDES.map((lat) => (
              <div
                key={`lat-${lat.deg}`}
                className={`globe-ring globe-latitude ${lat.equator ? 'globe-equator' : ''}`}
                style={
                  {
                    '--lat-cos': lat.cos,
                    '--lat-sin': lat.sin,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* SVG Attack Trajectory Arcs */}
        <svg
          className="threat-arcs"
          viewBox="0 0 680 560"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
        >
          {ARCS.map((arc) => (
            <g key={arc.id} className={`threat-arc-group threat-arc--${arc.tone}`}>
              <path d={arc.d} className="threat-arc-guide" pathLength={100} />
              <path
                d={arc.d}
                className="threat-arc-tracer"
                pathLength={100}
                style={{
                  animationDelay: arc.delay,
                  animationDuration: arc.duration,
                }}
              />
            </g>
          ))}
          {/* Origin & Cyan Telemetry Nodes */}
          <circle cx="18" cy="118" r="2.5" className="threat-node-origin" />
          <circle cx="42" cy="318" r="2.5" className="threat-node-origin" />
          <circle cx="652" cy="84" r="2.5" className="threat-node-origin" />
          <circle cx="188" cy="518" r="2.5" className="threat-node-origin" />
          <circle cx="168" cy="38" r="2.5" className="threat-node-cyan" />
          <circle cx="296" cy="112" r="3" className="threat-node-cyan" />
        </svg>

        {/* Expanding Red Impact Pings */}
        <div className="threat-pings-layer">
          {PINGS.map((ping) => (
            <div
              key={ping.id}
              className="threat-ping"
              style={{ left: ping.x, top: ping.y }}
            >
              <span className="threat-ping-core" />
              <span
                className="threat-ping-ring"
                style={{ animationDelay: ping.delay }}
              />
              <span
                className="threat-ping-ring threat-ping-ring--alt"
                style={{ animationDelay: `calc(${ping.delay} + 1.3s)` }}
              />
            </div>
          ))}
        </div>

        {/* Conic-Gradient Sweep Radar */}
        <div className="threat-radar">
          <div className="threat-radar-ring threat-radar-ring--outer" />
          <div className="threat-radar-ring threat-radar-ring--inner" />
          <div className="threat-radar-axis threat-radar-axis--h" />
          <div className="threat-radar-axis threat-radar-axis--v" />
          <div className="threat-radar-sweep" />
          <span className="threat-radar-blip threat-radar-blip--one" />
          <span className="threat-radar-blip threat-radar-blip--two" />
          <span className="threat-radar-center" />
        </div>
      </div>
    </div>
  )
}
