import type { ProjectItem } from '../data/portfolio';
import { ResilientImage } from './ResilientImage';

/**
 * ProjectCover renders high-resolution photography when available,
 * and bespoke architectural matte-black + champagne SVG artwork tailored to
 * each algorithmic/product project so ALL 10 project cards share cohesive visuals.
 */
export function ProjectCover({ project }: { project: ProjectItem }) {
  if (project.image) {
    return (
      <div className="relative overflow-hidden rounded-sm border border-[#24211d] bg-[#0e0d0c] aspect-[16/9]">
        <ResilientImage
          src={project.image}
          alt={`${project.title} preview`}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-sm border border-[#24211d] bg-[#090807] aspect-[16/9]">
      <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        {project.demoType === 'course-prereq' && (
          <svg viewBox="0 0 400 225" className="h-full w-full" aria-hidden="true">
            <rect width="400" height="225" fill="#090807" />
            <g stroke="#2c2721" strokeWidth="1.2">
              <line x1="90" y1="70" x2="200" y2="70" />
              <line x1="90" y1="155" x2="200" y2="112" />
              <line x1="90" y1="70" x2="200" y2="112" />
              <line x1="200" y1="70" x2="310" y2="112" />
              <line x1="200" y1="112" x2="310" y2="112" />
            </g>
            <g stroke="#d4b483" strokeOpacity="0.65" strokeWidth="1.5">
              <line x1="90" y1="70" x2="200" y2="112" />
              <line x1="200" y1="112" x2="310" y2="112" />
            </g>
            {[
              { x: 90, y: 70, label: '101', active: true },
              { x: 90, y: 155, label: '102', active: true },
              { x: 200, y: 70, label: '202', active: false },
              { x: 200, y: 112, label: '201', active: true },
              { x: 310, y: 112, label: '301', active: true },
            ].map((n) => (
              <g key={n.label}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="20"
                  fill={n.active ? '#191510' : '#0f0e0d'}
                  stroke={n.active ? '#d4b483' : '#332f2a'}
                  strokeWidth="1.4"
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fill={n.active ? '#f3efe6' : '#7c766e'}
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {n.label}
                </text>
              </g>
            ))}
            <text x="22" y="206" fill="#7c766e" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
              DIRECTED DEPENDENCY GRAPH
            </text>
          </svg>
        )}

        {project.demoType === 'event-seating' && (
          <svg viewBox="0 0 400 225" className="h-full w-full" aria-hidden="true">
            <rect width="400" height="225" fill="#090807" />
            <path d="M 105 34 Q 200 18 295 34" fill="none" stroke="#d4b483" strokeOpacity="0.6" strokeWidth="1.5" />
            <text x="200" y="24" textAnchor="middle" fill="#a8a29a" fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
              STAGE
            </text>
            {[0, 1, 2, 3].map((row) =>
              Array.from({ length: 8 }, (_, col) => {
                const reserved =
                  (row === 1 && col >= 2 && col <= 4) ||
                  (row === 2 && col >= 4 && col <= 6) ||
                  (row === 0 && col === 3);
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={74 + col * 33}
                    y={58 + row * 31}
                    width="23"
                    height="20"
                    rx="3"
                    fill={reserved ? '#d4b483' : '#141311'}
                    fillOpacity={reserved ? 0.85 : 1}
                    stroke={reserved ? '#e3caa2' : '#2a2723'}
                    strokeWidth="1"
                  />
                );
              })
            )}
            <text x="22" y="206" fill="#7c766e" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
              CONFLICT-FREE SEAT MATRIX
            </text>
          </svg>
        )}

        {project.demoType === 'coin-change' && (
          <svg viewBox="0 0 400 225" className="h-full w-full" aria-hidden="true">
            <rect width="400" height="225" fill="#090807" />
            {[1, 1, 2, 2, 3, 4, 5, 6, 7, 8, 10].map((val, idx) => {
              const h = 14 + val * 9.5;
              const isLast = idx === 10;
              return (
                <g key={idx}>
                  <rect
                    x={40 + idx * 30}
                    y={165 - h}
                    width="20"
                    height={h}
                    rx="2"
                    fill={isLast ? '#d4b483' : '#1d1b18'}
                    stroke={isLast ? '#e3caa2' : '#2f2b26'}
                    strokeWidth="1"
                  />
                  <text
                    x={50 + idx * 30}
                    y={179}
                    textAnchor="middle"
                    fill={isLast ? '#d4b483' : '#736d65'}
                    fontSize="8"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {idx}
                  </text>
                </g>
              );
            })}
            <text x="22" y="206" fill="#7c766e" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
              BOTTOM-UP DP LATTICE · O(N × W)
            </text>
          </svg>
        )}

        {project.demoType === 'budget-splitter' && (
          <svg viewBox="0 0 400 225" className="h-full w-full" aria-hidden="true">
            <rect width="400" height="225" fill="#090807" />
            {[
              { label: 'ACADEMICS', pct: 0.72, y: 54, tone: '#d4b483' },
              { label: 'ESSENTIALS', pct: 0.56, y: 90, tone: '#b79e76' },
              { label: 'SAVINGS', pct: 0.42, y: 126, tone: '#8e7d62' },
              { label: 'TRANSPORT', pct: 0.28, y: 162, tone: '#585046' },
            ].map((bar) => (
              <g key={bar.label}>
                <text x="38" y={bar.y + 4} fill="#9a938a" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" letterSpacing="1">
                  {bar.label}
                </text>
                <rect x="132" y={bar.y - 6} width="228" height="12" rx="2" fill="#141311" stroke="#24211d" />
                <rect x="132" y={bar.y - 6} width={228 * bar.pct} height="12" rx="2" fill={bar.tone} />
              </g>
            ))}
            <text x="22" y="206" fill="#7c766e" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
              PRIORITY WEIGHTED ALLOCATION
            </text>
          </svg>
        )}

        {project.demoType === 'potasquee' && (
          <svg viewBox="0 0 400 225" className="h-full w-full" aria-hidden="true">
            <rect width="400" height="225" fill="#090807" />
            {[
              { x: 46, code: 'Q-100', sub: 'SERVING', active: true },
              { x: 158, code: 'Q-101', sub: 'NEXT', active: false },
              { x: 270, code: 'Q-102', sub: 'WAITING', active: false },
            ].map((card) => (
              <g key={card.code}>
                <rect
                  x={card.x}
                  y="62"
                  width="92"
                  height="96"
                  rx="6"
                  fill={card.active ? '#181410' : '#100f0d'}
                  stroke={card.active ? '#d4b483' : '#282520'}
                  strokeWidth="1.2"
                />
                <text
                  x={card.x + 46}
                  y="108"
                  textAnchor="middle"
                  fill={card.active ? '#f3efe6' : '#9a938a'}
                  fontSize="16"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {card.code}
                </text>
                <text
                  x={card.x + 46}
                  y="132"
                  textAnchor="middle"
                  fill={card.active ? '#d4b483' : '#6c665f'}
                  fontSize="8"
                  fontFamily="IBM Plex Mono, monospace"
                  letterSpacing="1.6"
                >
                  {card.sub}
                </text>
              </g>
            ))}
            <line x1="138" y1="110" x2="158" y2="110" stroke="#d4b483" strokeOpacity="0.55" strokeWidth="1.2" />
            <line x1="250" y1="110" x2="270" y2="110" stroke="#3c3730" strokeWidth="1.2" />
            <text x="22" y="206" fill="#7c766e" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">
              DIGITAL QUEUE TOKEN FLOW
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}
