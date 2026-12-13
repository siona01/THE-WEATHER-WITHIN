'use client';
import {useEffect, useState} from 'react';

export default function GrowingImageSnowflake({src, alt, playKey}: {src:string; alt:string; playKey:number}) {
  const id = `sf-mask-${src.replace(/[^a-z0-9]/gi, '-')}`;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const image = new Image();
    image.onload = () => {
      void image.decode?.().catch(() => {}).finally(() => {if (live) setReady(true);});
    };
    image.onerror = () => {if (live) setReady(true);};
    image.src = src;
    return () => {live = false;};
  }, [src]);
  return <svg className={`sf-growing-image ${ready ? 'sf-ready' : ''}`} viewBox="-500 -500 1000 1000" role="img" aria-label={alt}>
    <defs><mask key={playKey} id={id} maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000">
      <rect x="-500" y="-500" width="1000" height="1000" fill="black" />
      <path className="sf-core" d="M0-20 17-10 17 10 0 20-17 10-17-10Z" fill="white" />
      {Array.from({length:6}, (_, branch) => <g key={branch} transform={`rotate(${branch * 60})`}>
        <path className="sf-mask-spire" d="M-20 0 C-42-105-70-252 0-448 C70-252 42-105 20 0Z" />
        {[72,132,196,262,326].map((distance, i) => <g key={distance}>
          {[-1,1].map(side => <path key={side} className={`sf-mask-side sf-side-${i}`} d={`M0 ${-distance} C${side * (18 + i * 3)} ${-distance - 10} ${side * (46 + i * 10)} ${-distance - (35 + i * 5)} ${side * (68 + i * 12)} ${-distance - (65 + i * 8)}`} pathLength="1" />)}
        </g>)}
      </g>)}
    </mask></defs>
    <image href={src} x="-500" y="-500" width="1000" height="1000" preserveAspectRatio="xMidYMid meet" mask={`url(#${id})`} />
    <image className="sf-final-image" href={src} x="-500" y="-500" width="1000" height="1000" preserveAspectRatio="xMidYMid meet" />
  </svg>;
}
