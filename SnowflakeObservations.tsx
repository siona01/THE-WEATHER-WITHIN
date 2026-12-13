'use client';

import {CSSProperties, PointerEvent, WheelEvent, useEffect, useMemo, useRef, useState} from 'react';
import styles from './SnowflakeObservations.module.css';

const chapters = [
  {title:'自我', image:'/observations/story-01.jpg', primary:'痕迹与记忆', secondary:'从内部凝视', copy:'在被覆盖的痕迹里，辨认自我留下的重量。', path:'/branches/01/index.html'},
  {title:'身体', image:'/observations/story-02.jpg', primary:'感官与边界', secondary:'触碰正在发生', copy:'身体是一层持续变化的边界，也是一种感知世界的方法。', path:'/branches/02/index.html'},
  {title:'自然', image:'/observations/story-03.jpg', primary:'气候与循环', secondary:'读取自然信号', copy:'云层、温度与水汽，共同书写不可见的秩序。', path:'/branches/03/index.html'},
  {title:'社会', image:'/observations/story-04.jpg', primary:'个体与群体', secondary:'在关系中移动', copy:'个体围绕彼此移动，在距离中形成关系的轨迹。', path:'/branches/04/index.html'},
  {title:'技术', image:'/observations/story-05.jpg', primary:'连接与延伸', secondary:'重新定义触觉', copy:'连接将触觉、记忆与判断，延伸到身体之外。', path:'/branches/05/index.html'},
  {title:'宇宙', image:'/observations/story-06.jpg', primary:'引力与尺度', secondary:'向未知坠落', copy:'每一次坠落与扩散，都回应着更宏大的引力。', path:'/branches/06/index.html'},
];

const modulo = (value:number, divisor:number) => ((value % divisor) + divisor) % divisor;

export default function SnowflakeObservations({initialIndex = 0, onReturnHome, inputLocked = false, directEntry = false}:{initialIndex?:number; onReturnHome:()=>void; inputLocked?:boolean; directEntry?:boolean}) {
  const [active, setActive] = useState(Math.max(0, Math.min(chapters.length - 1, initialIndex)));
  const [radius, setRadius] = useState(560);
  const [compact, setCompact] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const wheelLocked = useRef(false);
  const hasEnteredChapter = useRef(directEntry);
  const dragStart = useRef<number | null>(null);
  const dragActive = useRef(active);
  const data = chapters[active];

  useEffect(() => {
    const resize = () => {
      setCompact(window.innerWidth < 900);
      setRadius(Math.min(580, window.innerWidth * (window.innerWidth < 900 ? .5 : .42)));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {setActive(Math.max(0, Math.min(chapters.length - 1, initialIndex)));}, [initialIndex]);
  useEffect(() => {if (inputLocked) setActive(0);}, [inputLocked]);
  useEffect(() => {if (directEntry) hasEnteredChapter.current = true;}, [directEntry]);

  const cards = useMemo(() => chapters.map((chapter, index) => {
    const offset = modulo(index - active + chapters.length / 2, chapters.length) - chapters.length / 2;
    const angle = offset * (compact ? 61 : 54);
    const rad = angle * Math.PI / 180;
    const x = Math.sin(rad) * radius;
    const z = (Math.cos(rad) - 1) * radius;
    const proximity = Math.max(0, 1 - Math.abs(offset) / 1.5);
    return {chapter, index, offset, style:{
      transform:`translate3d(${x}px,0,${z}px) rotateY(${-angle}deg) scale(${.5 + proximity * .5})`,
      opacity:Math.max(.06, Math.min(1, 1 - Math.abs(offset) * .84)),
      filter:`blur(${Math.min(6, Math.abs(offset) * 2.8)}px)`,
      pointerEvents:Math.abs(offset) < 1.65 ? 'auto' : 'none',
      zIndex:Math.abs(offset) < .5 ? 20 : 10 - Math.round(Math.abs(offset)),
    } as CSSProperties};
  }), [active, compact, radius]);

  function step(direction:number) {
    setActive(value => modulo(value + direction, chapters.length));
  }

  function enterBranch(index:number) {
    if (leaving) return;
    sessionStorage.setItem('observations-index', String(index));
    setActive(index);
    setLeaving(true);
    window.setTimeout(() => window.location.assign(chapters[index].path), 520);
  }

  function onWheel(event:WheelEvent<HTMLElement>) {
    event.preventDefault();
    if (!hasEnteredChapter.current) {
      hasEnteredChapter.current = true;
      setActive(0);
      wheelLocked.current = true;
      window.setTimeout(() => {wheelLocked.current = false;}, 1000);
      return;
    }
    if (inputLocked) return;
    if (wheelLocked.current || leaving || Math.abs(event.deltaY) < 18) return;
    if (active === 0 && event.deltaY < -38) {
      wheelLocked.current = true;
      onReturnHome();
      window.setTimeout(() => {wheelLocked.current = false;}, 850);
      return;
    }
    wheelLocked.current = true;
    step(event.deltaY > 0 ? 1 : -1);
    window.setTimeout(() => {wheelLocked.current = false;}, 520);
  }

  function onPointerDown(event:PointerEvent<HTMLElement>) {
    dragStart.current = event.clientY;
    dragActive.current = active;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event:PointerEvent<HTMLElement>) {
    if (dragStart.current !== null) {
      const distance = event.clientY - dragStart.current;
      if (Math.abs(distance) > 46) step(distance < 0 ? 1 : -1);
    }
    dragStart.current = null;
    setDragging(false);
  }

  return <section id="observations" className={`${styles.chapter} ${leaving ? styles.leaving : ''}`} aria-label="雪的六重观察">
    <svg className={styles.filterDefs} aria-hidden="true" width="0" height="0">
      <filter id="cloth-warp" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.024" numOctaves="2" seed="7" result="noise"/><feGaussianBlur in="noise" stdDeviation="0.45" result="softNoise"/><feDisplacementMap in="SourceGraphic" in2="softNoise" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    </svg>
    <div className={`${styles.gallery} ${dragging ? styles.dragging : ''}`} onWheel={onWheel} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} tabIndex={0} onKeyDown={event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') step(1);
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowUp' && active === 0) onReturnHome();
      else if (event.key === 'ArrowUp') step(-1);
      if (event.key === 'Enter') enterBranch(active);
    }}>
      <div className={styles.grain} aria-hidden="true"/>
      <aside className={styles.meta}><div><span>观察切片</span><strong>{data.primary}</strong></div><div><span>感知路径</span><strong>{data.secondary}</strong></div></aside>
      <div className={styles.snowflakeScene} aria-hidden="true"><div className={styles.snowflakeRotor}><img src="/observations/snowflake-ice-v2.webp" alt=""/></div><div className={styles.snowShadow}/></div>
      <div className={styles.carouselWrap}><div className={styles.carousel}>
        {cards.map(({chapter, index, offset, style}) => <button key={chapter.title} type="button" className={`${styles.card} ${Math.abs(offset) < .5 ? styles.active : ''}`} style={style} onPointerDown={event => event.stopPropagation()} onClick={() => enterBranch(index)} aria-label={`进入${chapter.title}研究分支`}>
          <span className={styles.cloth}><img src={chapter.image} alt={`${chapter.title}章节图像`} draggable={false}/></span>
        </button>)}
      </div></div>
      <div className={styles.title}><span>CHAPTER</span><div><strong key={data.title}>{data.title}</strong></div><p><b>{String(active + 1).padStart(2,'0')}</b> / 06</p></div>
      <div className={styles.caption}><i/><p key={data.copy}>{data.copy}</p></div>
      <div className={styles.progress}><span style={{transform:`scaleX(${(active + 1) / chapters.length})`}}/></div>
      <p className={styles.hint}><span>SCROLL</span> 滚动 · 拖动 · 点击图片进入</p>
    </div>
  </section>;
}
