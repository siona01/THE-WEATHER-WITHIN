'use client';

import {useEffect, useState} from 'react';
import styles from './SnowflakeResult.module.css';

const profiles = [
  {name:'敏感细腻型', label:'雾粉羽状雪花', image:'/snowflakes/01-sensitive-soft-pink-feathery.webp', description:'你对周围的情绪、变化和细节很敏锐，容易察觉别人没有注意到的东西。你通常感受丰富、共情力强，也更容易被细小的事情触动。'},
  {name:'理性冷静型', label:'冰蓝几何雪花', image:'/snowflakes/02-rational-cool-ice-blue-geometric.webp', description:'你习惯先分析再行动，面对问题时更看重逻辑、秩序和判断。你不容易被情绪带着走，更倾向于找到清晰、有效的解决方式。'},
  {name:'自由探索型', label:'蓝紫蔓延雪花', image:'/snowflakes/03-free-exploration-blue-violet-spreading.webp', description:'你好奇心强，不喜欢被固定规则限制，更愿意不断尝试新的方向。对你来说，过程中的发现往往比一个确定答案更有吸引力。'},
  {name:'稳定秩序型', label:'银灰板晶雪花', image:'/snowflakes/04-stable-order-silver-gray-plate.webp', description:'你重视规律、结构和可控感，喜欢把事情安排得清楚有序。稳定的环境会让你更安心，你也常常是团队里比较可靠、踏实的那个人。'},
  {name:'温柔共情型', label:'珍珠白柔霜雪花', image:'/snowflakes/05-gentle-empath-pearl-white-frost.webp', description:'你很容易理解别人的感受，也愿意照顾身边人的情绪。相比竞争，你更在意关系是否舒服、彼此是否被理解和接纳。'},
  {name:'独立内敛型', label:'烟蓝极简雪花', image:'/snowflakes/06-independent-introverted-smoke-blue.webp', description:'你更习惯在自己的节奏里思考和行动，不太依赖外界的关注与评价。你可能话不多，但通常有很明确的个人边界和自己的判断。'},
  {name:'热烈行动型', label:'青蓝爆发雪花', image:'/snowflakes/07-passionate-action-cyan-blue-burst.webp', description:'你更愿意先去做、再从行动中寻找答案。你有较强的推动力和感染力，面对新鲜事物时通常反应直接，也更敢于尝试。'},
  {name:'好奇感知型', label:'青紫星芒雪花', image:'/snowflakes/08-curious-perceptive-cyan-violet-starburst.webp', description:'你对环境中的细节、变化和未知非常敏感，常常会主动观察和提问。你的兴趣范围可能很广，也很容易从一个小细节联想到更多可能。'},
  {name:'联结共生型', label:'冰青网状雪花', image:'/snowflakes/09-connected-symbiotic-ice-cyan-network.webp', description:'你很在意人与人之间的关系，也擅长在不同的人和事物之间找到联系。你更相信合作、交流和相互影响，而不是完全独立地存在。'},
  {name:'坚定自持型', label:'银蓝厚枝雪花', image:'/snowflakes/10-steadfast-silver-blue-thick-branch.webp', description:'你内在比较稳定，有自己的原则和判断，不容易因为外界变化而轻易动摇。面对压力时，你通常更倾向于坚持、承担和保持自己的节奏。'},
  {name:'幻想直觉型', label:'淡紫漂浮雪花', image:'/snowflakes/11-fantasy-intuitive-lavender-floating.webp', description:'你更相信感觉、想象和直觉，常常会从现实之外看到更多可能。你容易产生跳跃性的联想，也更愿意接受模糊、开放和不确定的答案。'},
  {name:'深度思考型', label:'深灰蓝层叠晶核雪花', image:'/snowflakes/12-deep-thinker-gray-blue-layered-core.webp', description:'你习惯把一个问题不断往深处追问，不太满足于表面的解释。你可能需要更多时间整理自己的想法，但往往能发现事情背后更复杂的关系。'},
];

export default function SnowflakeResult() {
  const [typeIndex, setTypeIndex] = useState<number | null>(null);

  useEffect(() => {
    try {
      const result = JSON.parse(localStorage.getItem('crystalline-final-profile-v1') || 'null');
      if (Number.isInteger(result?.typeIndex) && result.typeIndex >= 0 && result.typeIndex < profiles.length) setTypeIndex(result.typeIndex);
    } catch {}
  }, []);

  const profile = typeIndex === null ? null : profiles[typeIndex];

  return <main className={styles.page}>
    {profile ? <section className={styles.result} aria-labelledby="profile-title">
      <figure className={styles.flake}>
        <img src={profile.image} alt={`${profile.name}，${profile.label}`} />
      </figure>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>YOUR SNOWFLAKE · {String(typeIndex + 1).padStart(2, '0')} / 12</p>
        <h1 id="profile-title">{profile.name}</h1>
        <p className={styles.label}>{profile.label}</p>
        <p className={styles.description}>{profile.description}</p>
        <p className={styles.ending}>这片雪花，是这段旅程留下的形状。</p>
      </div>
    </section> : <section className={styles.empty}>
      <p className={styles.eyebrow}>THE JOURNEY IS NOT FINISHED</p>
      <h1>请先完成六重观察</h1>
      <p>完成六个观察页面的选择后，这里会生成与你的回答相对应的雪花。</p>
      <a href="/?chapter=observations&index=0#observations">返回六重观察</a>
    </section>}
  </main>;
}
