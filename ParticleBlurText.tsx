import type {CSSProperties} from 'react';

export default function ParticleBlurText({text}: {text: string}) {
  let index = 0;
  return <span className="sf-particle-text" aria-label={text}>
    {text.split(' ').map((word, wordIndex) => <span key={wordIndex} className="sf-word" aria-hidden="true">
      {Array.from(word).map(char => {
        const i = index++;
        return <span key={i} className="sf-char" style={{'--delay':`${i / Math.max(text.length, 1) * .15}s`, '--dx':`${(i % 3 - 1) * 2}px`, '--dy':`${i % 2 ? 2 : -2}px`} as CSSProperties}>{char}</span>;
      })}{wordIndex < text.split(' ').length - 1 ? ' ' : ''}
    </span>)}
  </span>;
}
