import type {CSSProperties} from 'react';

const flakes = [
  [3, 12, 13.4, -8.7, 7, .18], [9, 17, 16.2, -3.1, -5, .2],
  [16, 9, 12.8, -10.5, 9, .14], [23, 14, 18.1, -5.4, -8, .22],
  [31, 11, 14.7, -12.2, 6, .17], [38, 18, 19.5, -8.9, -7, .2],
  [46, 10, 13.9, -2.6, 8, .14], [54, 15, 17.3, -14.1, -6, .2],
  [61, 8, 12.4, -6.8, 5, .13], [68, 13, 15.8, -1.4, -8, .18],
  [75, 17, 20.2, -11.7, 7, .21], [82, 10, 14.2, -4.6, -5, .14],
  [89, 14, 17.8, -13.2, 8, .19], [96, 9, 13.1, -7.3, -7, .13],
] as const;

export default function Snowfall() {
  return <div className="switcher-snowfall" aria-hidden="true">
    {flakes.map(([x, size, duration, delay, drift, opacity], index) => <span
      className="switcher-falling-flake"
      key={index}
      style={{
        '--snow-x': `${x}vw`,
        '--snow-size': `${size}px`,
        '--snow-duration': `${duration}s`,
        '--snow-delay': `${delay}s`,
        '--snow-drift': `${drift}vw`,
        '--snow-opacity': opacity,
      } as CSSProperties}
    >
      <svg viewBox="-12 -12 24 24">
        {Array.from({length:6}, (_, branch) => <g key={branch} transform={`rotate(${branch * 60})`}>
          <path d="M0 0V-10M0-6l-3-2M0-6l3-2" />
        </g>)}
      </svg>
    </span>)}
  </div>;
}
