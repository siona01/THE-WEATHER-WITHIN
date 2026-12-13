'use client';

import {useEffect, useRef, useState} from 'react';
import ParticleBlurText from './ParticleBlurText';
import GrowingImageSnowflake from './GrowingImageSnowflake';
import Snowfall from './Snowfall';

const forms = [
  {image:'/snowflakes/snowflake_gradient.webp', title:'WHO AM I?', dimension:'SELF'},
  {image:'/snowflakes/snowflake_02.webp', title:'HOW DO I EXIST?', dimension:'BODY'},
  {image:'/snowflakes/snowflake_04.webp', title:'WHAT SHAPES ME?', dimension:'NATURE'},
  {image:'/snowflakes/snowflake_01.webp', title:'HOW DO I CONNECT?', dimension:'SOCIETY'},
  {image:'/snowflakes/snowflake_separate_02.webp', title:'WHAT DO I BECOME?', dimension:'TECHNOLOGY'},
  {image:'/snowflakes/snowflake_separate_03.webp', title:'WHERE DO I BELONG?', dimension:'COSMOS'},
];

export function SnowflakeSwitcher({onEnterNextPage, onEntryChange}:{onEnterNextPage?:()=>void; onEntryChange?:(ready:boolean)=>void} = {}) {
  const [index, setIndex] = useState(0);
  const [replayToken, setReplayToken] = useState(0);
  const [navigating, setNavigating] = useState(false);
  const touchStartY = useRef<number | null>(null);
  const isEntry = index === forms.length;
  const form = forms[index];
  useEffect(() => { onEntryChange?.(isEntry); }, [isEntry, onEntryChange]);
  useEffect(() => {
    forms.forEach(({image}) => {
      const preload = new Image();
      preload.src = image;
      void preload.decode?.().catch(() => {});
    });
  }, []);

  function next() {
    if (isEntry) return;
    setIndex(value => Math.min(value + 1, forms.length));
  }

  function enterNextPage() {
    if (!isEntry || navigating) return;
    setNavigating(true);
    if (onEnterNextPage) {
      onEnterNextPage();
      window.setTimeout(() => setNavigating(false), 900);
      return;
    }
    window.location.assign('/?chapter=observations#observations');
  }

  return <main
    className={`snowflake-switcher ${isEntry ? 'switcher-entry' : ''} ${navigating ? 'switcher-navigating' : ''}`}
    onWheel={event => {
      if (!isEntry) {
        event.preventDefault();
        return;
      }
      if (event.deltaY > 12) {
        event.preventDefault();
        enterNextPage();
      }
    }}
    onTouchStart={event => {touchStartY.current = event.touches[0]?.clientY ?? null;}}
    onTouchEnd={event => {
      const endY = event.changedTouches[0]?.clientY;
      if (isEntry && touchStartY.current !== null && endY !== undefined && touchStartY.current - endY > 34) enterNextPage();
      touchStartY.current = null;
    }}
    onKeyDown={event => {
      if (isEntry && ['ArrowDown', 'PageDown', ' '].includes(event.key)) enterNextPage();
    }}
    tabIndex={isEntry ? 0 : -1}
  >
    <div className="switcher-header" role="banner">
      <div><strong>CRYSTALLINE</strong><span>HUMAN × SNOWFLAKE</span></div>
      <span>AN INTERACTIVE STUDY</span>
    </div>
    <Snowfall />
    <section className="switcher-stage" aria-label="Six snowflake forms and entrance">
      <div className="switcher-copy switcher-copy-left">
        <h1 className={`is-active ${isEntry ? 'switcher-entry-title' : ''}`}>
          {isEntry ? <ParticleBlurText key="entry" text="向下滑动进入下一页" />
            : <ParticleBlurText key={index} text={form.title} />}
        </h1>
      </div>
      <div className="switcher-flake-slot">
        {!isEntry && <button className="switcher-flake" type="button" onClick={next} onPointerEnter={() => setReplayToken(value => value + 1)} aria-label={`Show next state. Current snowflake ${index + 1} of 6`}>
          <GrowingImageSnowflake key={index} playKey={replayToken} src={form.image} alt={form.title} />
        </button>}
      </div>
      <div className="switcher-copy switcher-copy-right"><p className="is-active" key={index}>{isEntry ? 'SNOWFLAKE FORMS → SIX OBSERVATIONS ↓' : form.dimension}</p></div>
    </section>
    <p className="switcher-live" aria-live="polite">{isEntry ? 'Scroll down to explore the six observations' : `${form.title}: ${form.dimension}`}</p>
  </main>;
}
