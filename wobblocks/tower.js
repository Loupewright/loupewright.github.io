// The little tower on the Wobblocks page. Not the game: one row per block, and a real balance rule.
// At every joint, the blocks above must have their middle over what holds them up, or they tip.
(() => {
  const svg = document.getElementById('tower'), out = document.getElementById('say'), drop = document.getElementById('drop');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', U = 46, FLOOR = 430, GOAL = 5, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PLAN = [[3, '#ffc928'], [2, '#2ec4f0'], [3, '#ff5fae'], [1, '#ff8a2b'], [2, '#a45bf0'], [3, '#3fd07b'], [2, '#f0485c'], [1, '#2ec4f0']];
  const PLOT = { x: 200, w: 4 * U };
  let tower = [], next = 0, x = 250, busy = false, tries = 0, held, hook, stack;
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const block = (w, c, p) => { const g = el('g', {}, p); for (let i = 0; i < w; i++) { const l = (i - w / 2) * U;
    el('rect', { x: l, y: -U, width: U, height: U, rx: 7, fill: c }, g); el('path', { d: `M${l + 7} ${-U}h${U - 14}a7 7 0 0 1 7 7h${-U}a7 7 0 0 1 7-7z`, fill: '#fff', opacity: .35 }, g);
    el('path', { d: `M${l} ${-8}h${U}v1a7 7 0 0 1-7 7h${14 - U}a7 7 0 0 1-7-7z`, opacity: .22 }, g); el('rect', { x: l + 9, y: -U + 13, width: 15, height: 6, rx: 3, fill: '#fff', opacity: .55 }, g); } return g; };
  const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));
  const go = (e, frames, o) => calm ? wait(0) : e.animate(frames, o).finished.catch(() => {});
  const at = (e, a, b) => e.setAttribute('transform', `translate(${a} ${b})`);
  const tell = t => { out.textContent = t; };
  const aim = v => { const [w] = PLAN[next % PLAN.length]; x = Math.max(w * U / 2 + 6, Math.min(400 - w * U / 2 - 6, v)); at(held, x, 118); hook.setAttribute('d', `M${x} 0V62M${x - 9} 72v-10h18v10`); };
  const hang = () => { if (held) held.remove(); const [w, c] = PLAN[next % PLAN.length]; held = block(w, c, svg); aim(x); held.style.display = hook.style.display = ''; };
  // Which way does it tip, if at all? Checks every joint from the ground up.
  const tips = t => { for (let k = 0; k < t.length; k++) { const up = t.slice(k), m = up.reduce((s, b) => s + b.w, 0), c = up.reduce((s, b) => s + b.w * b.x, 0) / m;
    const under = k ? t[k - 1] : { x: PLOT.x, w: PLOT.w / U }, b = t[k], l = Math.max(b.x - b.w * U / 2, under.x - under.w * U / 2), r = Math.min(b.x + b.w * U / 2, under.x + under.w * U / 2);
    if (c < l) return { k, edge: l, way: -1 }; if (c > r) return { k, edge: r, way: 1 }; } return null; };
  function fresh(text) { stack.replaceChildren(); tower = []; next = 0; hang(); busy = false; drop.textContent = 'Drop'; tell(text); }
  async function letGo() {
    if (busy) return; if (tower.length >= GOAL) return fresh('Aim, then drop. Five blocks to the line.');
    busy = true; const [w, c] = PLAN[next % PLAN.length], top = FLOOR - tower.length * U, under = tower.at(-1) || { x: PLOT.x, w: PLOT.w / U };
    const lands = Math.abs(x - under.x) < (w + under.w) * U / 2, g = block(w, c, stack); held.style.display = 'none'; at(g, x, lands ? top : 560);
    const fall = (lands ? top : 560) - 118;
    await go(g, [{ transform: `translate(${x}px,118px)`, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: `translate(${x}px,${118 + fall}px)` }], { duration: 160 + fall * .9 });
    if (!lands) { g.remove(); tell('Missed! Aim over the tower.'); held.style.display = ''; busy = false; return; }
    tower.push({ x, w, g }); const t = tips(tower);
    if (t) { tell('Whoa...'); const part = el('g', {}, stack); tower.slice(t.k).forEach(b => part.append(b.g)); const y = FLOOR - t.k * U; part.style.transformOrigin = `${t.edge}px ${y}px`;
      await go(part, [{ transform: 'rotate(0)' }, { transform: `rotate(${t.way * 9}deg)`, offset: .45 }, { transform: `translate(${t.way * 70}px,260px) rotate(${t.way * 105}deg)` }], { duration: 1050, easing: 'ease-in', fill: 'forwards' });
      tries++; return fresh(tries > 1 ? 'Down it goes. Keep each block over the middle.' : 'Down it goes. Try again!'); }
    const lean = Math.min(3, 1 + Math.abs(x - under.x) / 22) * (x < under.x ? -1 : 1) * tower.length / 4; stack.style.transformOrigin = `${PLOT.x}px ${FLOOR}px`;
    const sway = go(stack, [0, lean, -lean * .6, lean * .3, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 850, easing: 'ease-in-out' }); next++;
    if (tower.length < GOAL) { const left = GOAL - tower.length; tell(left === 1 ? 'One more to the line!' : `Holding. ${left} to go.`); await sway; hang(); busy = false; return; }
    for (const n of ['3', '2', '1']) { tell(`Hold it... ${n}`); await wait(620); } tell('Level clear!'); party(); drop.textContent = 'Build another'; busy = false; }
  function party() { if (calm) return; const cs = PLAN.map(p => p[1]); for (let i = 0; i < 42; i++) { const r = el('rect', { width: 8, height: 8, rx: 2, x: 200, y: 170, fill: cs[i % cs.length] }, svg), a = Math.random() * 6.3, d = 60 + Math.random() * 150;
    r.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 230}px)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' }).finished.then(() => r.remove(), () => {}); } }
  // The still scene: grid, goal line, the plot of ground.
  for (let i = 1; i < 9; i++) el('path', { d: `M${i * U - 7} 0V480M0 ${i * U + 16}H400`, stroke: '#fff', opacity: .05 }, svg);
  el('path', { d: `M0 ${FLOOR - GOAL * U + 6}H400`, stroke: '#ffd23f', 'stroke-width': 3, 'stroke-dasharray': '12 9' }, svg); const lab = el('text', { x: 392, y: FLOOR - GOAL * U - 4, 'text-anchor': 'end', fill: '#ffd23f', 'font-size': 15, 'font-family': 'Lilita One' }, svg); lab.textContent = 'Goal';
  el('rect', { x: PLOT.x - PLOT.w / 2, y: FLOOR, width: PLOT.w, height: 60, fill: '#6b4023' }, svg); let d = `M${PLOT.x - PLOT.w / 2 - 5} ${FLOOR}h${PLOT.w + 10}v9`; for (let i = 0; i < 10; i++) d += 'q-9.7 10-19.4 0'; el('path', { d: d + 'z', fill: '#58cc45' }, svg);
  stack = el('g', {}, svg); hook = el('path', { stroke: '#ffd23f', 'stroke-width': 3, fill: 'none' }, svg);
  const px = e => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 400; };
  svg.addEventListener('pointermove', e => { if (!busy) aim(px(e)); }); let from = null; svg.addEventListener('pointerdown', e => { from = e.clientX; if (!busy) aim(px(e)); });
  svg.addEventListener('pointerup', e => { if (from !== null && (e.pointerType === 'mouse' || Math.abs(e.clientX - from) < 8)) letGo(); from = null; });
  drop.onclick = letGo; document.getElementById('left').onclick = () => { if (!busy) aim(x - U / 4); }; document.getElementById('right').onclick = () => { if (!busy) aim(x + U / 4); };
  document.getElementById('toy').addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s && !busy) { e.preventDefault(); aim(x + s * U / 4); } });
  fresh('Aim, then drop. Five blocks to the line.'); document.getElementById('toy').hidden = false;
})();
