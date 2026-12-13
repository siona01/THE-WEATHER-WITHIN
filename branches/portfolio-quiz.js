(() => {
  const branchId = Number(location.pathname.match(/branches\/(\d+)/)?.[1]);
  if (!Number.isInteger(branchId) || branchId < 1 || branchId > 6) return;
  const key = 'crystalline-six-branches-v1';
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return {completed: Array.isArray(value.completed) ? value.completed : [], answers: value.answers && typeof value.answers === 'object' ? value.answers : {}};
    } catch { return {completed: [], answers: {}}; }
  };
  const save = value => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  let state = read();
  const answer = { ...(state.answers[branchId] || {}) };
  let explicitSense = false, bodySelection = false, environment = '', imageChoice = '';
  let phaseOne = '', phaseTwo = '', firstChoice = '', secondChoice = '', pickedForm = false, confirmedForm = false;

  const style = document.createElement('style');
  style.textContent = `
    .portfolio-quiz-action{position:fixed;z-index:2147483646;left:50%;bottom:26px;transform:translateX(-50%);max-width:calc(100vw - 34px);padding:12px 17px;border:1px solid currentColor!important;border-radius:999px;background:rgba(250,251,250,.78)!important;color:#29363b!important;font:500 10px/1 Arial,sans-serif!important;letter-spacing:.1em;white-space:nowrap;backdrop-filter:blur(9px);opacity:.78;transition:opacity .25s,transform .25s,border-color .25s;cursor:pointer}
    .portfolio-quiz-action:hover,.portfolio-quiz-action:focus-visible{opacity:1;transform:translateX(-50%) translateY(-2px)}
    .portfolio-quiz-action:disabled{opacity:.28;cursor:default;transform:translateX(-50%)}
    body:has(.first-title) .portfolio-quiz-action,body:has(.second-title) .portfolio-quiz-action{background:rgba(4,7,16,.64)!important;color:#f7f8ff!important}
    @media(max-width:640px){.portfolio-quiz-action{bottom:16px;padding:11px 14px;font-size:9px}}
  `;
  document.head.append(style);
  const action = document.createElement('button');
  action.className = 'portfolio-quiz-action';
  action.type = 'button';
  action.disabled = true;
  document.body.append(action);

  function ready() {
    if (state.completed.includes(branchId)) return true;
    if (branchId === 1) return !!document.querySelector('.screen-two.active .answer.selected');
    if (branchId === 2) return !!(document.querySelector('.body-panel.is-visible') && explicitSense && bodySelection);
    if (branchId === 3) return !!(document.querySelector('.gallery-screen.is-visible') && environment && imageChoice);
    if (branchId === 4) return !!(phaseOne && phaseTwo && /^You chose/.test(document.querySelector('#status')?.textContent || ''));
    if (branchId === 5) return pickedForm && confirmedForm;
    if (branchId === 6) return !!(firstChoice && secondChoice);
    return false;
  }

  function refresh() {
    state = read();
    const done = state.completed.length;
    const currentDone = state.completed.includes(branchId);
    action.disabled = !ready();
    action.textContent = currentDone
      ? `已完成 ${done} / 6 · 更新本页并继续`
      : `完成本页 · ${String(Math.min(done + 1, 6)).padStart(2, '0')} / 06`;
  }

  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (branchId === 1) {
      const picked = target.closest('.answer');
      if (picked) answer.instinct = picked.textContent.trim();
      const origin = document.querySelector('.screen-one .choice.active');
      if (origin) answer.origin = origin.textContent.replace(/^\s*\d+\s*/, '').trim();
    } else if (branchId === 2) {
      const sense = target.closest('.sense-nav button');
      if (sense) explicitSense = true;
      if (target.closest('.body-hotspot')) bodySelection = true;
      if (target.closest('#stage-target') && document.querySelector('.body-panel.is-visible')) bodySelection = true;
      answer.sense = document.querySelector('#sense-word')?.textContent.trim() || answer.sense;
      answer.body = document.querySelector('#body-word')?.textContent.trim() || answer.body;
    } else if (branchId === 3) {
      const first = target.closest('.question-screen .choice');
      if (first) environment = first.dataset.choice || first.textContent.trim();
      const card = target.closest('.image-card');
      if (card) imageChoice = card.dataset.label || card.querySelector('h2')?.textContent.trim() || '';
      if (environment) answer.environment = environment;
      if (imageChoice) answer.place = imageChoice;
    } else if (branchId === 4) {
      const choice = target.closest('#choices button');
      if (choice) {
        const phase = document.querySelector('#eyebrow')?.textContent || '';
        if (phase.includes('02')) phaseTwo = choice.textContent.trim();
        else phaseOne = choice.textContent.trim();
        answer.position = phaseOne;
        answer.connection = phaseTwo;
      }
    } else if (branchId === 5) {
      const form = target.closest('.shape-label');
      if (form) { pickedForm = true; answer.trace = form.textContent.trim(); }
      if (target.closest('#morphButton')) confirmedForm = true;
    } else if (branchId === 6) {
      const choice = target.closest('.first .choice');
      if (choice) firstChoice = choice.textContent.trim();
      const depth = target.closest('.depth-choice');
      if (depth) secondChoice = depth.textContent.trim();
      answer.place = firstChoice;
      answer.scale = secondChoice;
    }
    window.setTimeout(refresh, 40);
  }, true);

  const score = answers => {
    const totals = Array(12).fill(0);
    const vote = (ids, value) => { for (const id of ids) totals[id - 1] += 1; };
    const includes = (value, word) => String(value || '').toUpperCase().includes(word);
    const a = answers[1] || {}, b = answers[2] || {}, c = answers[3] || {}, d = answers[4] || {}, e = answers[5] || {}, f = answers[6] || {};
    if (includes(a.origin,'MEMORY')) vote([1,12]); else if (includes(a.origin,'PERSON')) vote([5,9]); else if (includes(a.origin,'PLACE')) vote([4,6]); else if (includes(a.origin,'CHANGE')) vote([3,11]);
    if (includes(a.instinct,'OBSERVE')) vote([6,8]); else if (includes(a.instinct,'APPROACH')) vote([7,5]); else if (includes(a.instinct,'QUESTION')) vote([12,8]); else if (includes(a.instinct,'FOLLOW')) vote([11,9]);
    if (includes(b.sense,'SEE')) vote([8,2]); else if (includes(b.sense,'HEAR')) vote([5,1]); else if (includes(b.sense,'TOUCH')) vote([1,5]); else if (includes(b.sense,'MOVE')) vote([7,3]);
    if (includes(b.body,'MOVE') || includes(b.body,'FIND')) vote([3,8]);
    if (includes(c.environment,'HOME')) vote([4,1]); else if (includes(c.environment,'NATURE')) vote([8,3]); else if (includes(c.environment,'CULTURE')) vote([9,2]); else if (includes(c.environment,'CHANGE')) vote([3,11]);
    if (includes(c.place,'HOME')) vote([4,6]); else if (includes(c.place,'NATURE')) vote([8,3]); else if (includes(c.place,'CULTURE')) vote([9,2]); else if (includes(c.place,'CHANGE')) vote([3,11]);
    if (includes(d.position,'APPROACH')) vote([7,9]); else if (includes(d.position,'OBSERVE')) vote([6,12]); else if (includes(d.position,'CONNECT')) vote([9,5]); else if (includes(d.position,'WITHDRAW')) vote([6,2]);
    if (includes(d.connection,'FAMILY')) vote([5,10]); else if (includes(d.connection,'FRIEND')) vote([9,5]); else if (includes(d.connection,'COMMUNITY')) vote([9,4]); else if (includes(d.connection,'STRANGER')) vote([3,8]);
    if (includes(e.trace,'SOUND')) vote([7,8]); else if (includes(e.trace,'MEMORY')) vote([12,1]); else if (includes(e.trace,'RELATION')) vote([9,5]); else if (includes(e.trace,'TRACE')) vote([6,10]);
    if (includes(f.place,'INDIVIDUAL')) vote([6,10]); else if (includes(f.place,'CONNECTED')) vote([9,5]); else if (includes(f.place,'SYSTEM')) vote([12,2]); else if (includes(f.place,'UNKNOWN')) vote([11,3]);
    if (includes(f.scale,'PERSON')) vote([1,5]); else if (includes(f.scale,'CITY')) vote([4,9]); else if (includes(f.scale,'EARTH')) vote([8,3]); else if (includes(f.scale,'COSMOS')) vote([11,12]);
    return totals.indexOf(Math.max(...totals));
  };

  action.addEventListener('click', () => {
    if (!ready()) return;
    state = read();
    if (branchId === 2) {
      answer.sense = document.querySelector('#sense-word')?.textContent.trim() || answer.sense;
      answer.body = document.querySelector('#body-word')?.textContent.trim() || answer.body;
    }
    if (branchId === 4) {
      answer.position = phaseOne || answer.position;
      answer.connection = phaseTwo || answer.connection;
    }
    if (branchId === 6) { answer.place = firstChoice || answer.place; answer.scale = secondChoice || answer.scale; }
    state.answers[branchId] = answer;
    state.completed = [...new Set([...state.completed, branchId])].sort((x,y) => x-y);
    save(state);
    if (state.completed.length === 6) {
      const typeIndex = score(state.answers);
      try { localStorage.setItem('crystalline-final-profile-v1', JSON.stringify({typeIndex, answers:state.answers, createdAt:Date.now()})); } catch {}
      location.assign('/result');
      return;
    }
    const next = [1,2,3,4,5,6].find(id => !state.completed.includes(id)) || 1;
    location.assign(`/?chapter=observations&index=${next - 1}#observations`);
  });

  refresh();
  window.setInterval(refresh, 500);
})();
