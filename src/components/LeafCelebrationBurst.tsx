import React from 'react';

interface LeafCelebrationBurstProps {
  active: boolean;
}

const PARTICLES = [
  { left: '14%', dx: '-48px', dy: '210px', rot: '-185deg', delay: '0ms', color: '#78C441', kind: 'leaf' },
  { left: '22%', dx: '-24px', dy: '250px', rot: '220deg', delay: '50ms', color: '#1B663E', kind: 'leaf' },
  { left: '30%', dx: '18px', dy: '195px', rot: '-140deg', delay: '80ms', color: '#E09F3E', kind: 'spark' },
  { left: '38%', dx: '-34px', dy: '240px', rot: '260deg', delay: '30ms', color: '#A3D995', kind: 'leaf' },
  { left: '46%', dx: '26px', dy: '225px', rot: '-210deg', delay: '90ms', color: '#C96D2E', kind: 'petal' },
  { left: '50%', dx: '-12px', dy: '265px', rot: '195deg', delay: '10ms', color: '#78C441', kind: 'leaf' },
  { left: '55%', dx: '38px', dy: '215px', rot: '245deg', delay: '60ms', color: '#EAB308', kind: 'spark' },
  { left: '62%', dx: '-22px', dy: '245px', rot: '-230deg', delay: '40ms', color: '#4E8C3A', kind: 'leaf' },
  { left: '70%', dx: '42px', dy: '205px', rot: '185deg', delay: '70ms', color: '#A3D995', kind: 'leaf' },
  { left: '78%', dx: '28px', dy: '235px', rot: '-160deg', delay: '20ms', color: '#E09F3E', kind: 'spark' },
  { left: '86%', dx: '-30px', dy: '220px', rot: '210deg', delay: '85ms', color: '#78C441', kind: 'leaf' },
  { left: '34%', dx: '44px', dy: '260px', rot: '275deg', delay: '110ms', color: '#C96D2E', kind: 'petal' },
  { left: '66%', dx: '-46px', dy: '255px', rot: '-260deg', delay: '100ms', color: '#1B663E', kind: 'leaf' },
  { left: '48%', dx: '52px', dy: '190px', rot: '165deg', delay: '130ms', color: '#78C441', kind: 'leaf' },
];

export const LeafCelebrationBurst: React.FC<LeafCelebrationBurstProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="vs-leaf-particle absolute top-[26%]"
          style={
            {
              left: p.left,
              animationDelay: p.delay,
              '--dx': p.dx,
              '--dy': p.dy,
              '--rot': p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === 'leaf' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 21C12 21 5 16 5 10C5 6 8.5 3 12 4.5C15.5 3 19 6 19 10C19 16 12 21 12 21Z"
                fill={p.color}
              />
              <path d="M12 19V7" stroke="#1A3B29" strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
            </svg>
          ) : p.kind === 'spark' ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
                fill={p.color}
              />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <ellipse cx="12" cy="12" rx="6" ry="9" fill={p.color} />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
};
