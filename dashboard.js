function renderDashboard(root, data) {
  const p = (data && data.progress) || {};
  const str = v => (typeof v === 'string' ? v : '');
  const arr = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()) : []);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const TAG = /^\s*【(确证|推断|待确认)】\s*/;
  const SYM = { done: '✓', doing: '✱', todo: '○', unknown: '?' };
  const MARK = { '✓': 'done', '✱': 'doing', '○': 'todo' };
  const STATE = { '未动': ['todo', 0], '材料中': ['doing', 25], '起草中': ['doing', 50], '修改中': ['doing', 75], '成稿': ['done', 100], '待确认': ['unknown', 0] };

  const textWithTag = (s) => {
    const f = document.createDocumentFragment();
    const m = s.match(TAG);
    if (m) { const t = el('span', 'db-tag', m[1]); t.dataset.tag = m[1]; f.append(t); s = s.slice(m[0].length); }
    f.append(el('span', 'db-text', s));
    return f;
  };
  const markEl = mark => { const m = el('span', 'db-mark'); m.append(el('span', null, SYM[mark])); return m; };
  const set = (name, value, fallback) => root.querySelectorAll(`[data-field="${name}"]`).forEach(n => { n.textContent = str(value) || fallback; });

  set('title', p.title, '论文工作台');
  set('subtitle', p.subtitle, '');
  set('updated', p.updated, '—');
  set('stage', p.stage, '未导入');

  const argument = arr(p.argument), next = arr(p.next), chapters = arr(p.chapters);
  const fill = (name, items, make) => {
    const list = root.querySelector(`[data-list="${name}"]`);
    if (!list) return;
    list.replaceChildren(...items.map((s, i) => { const li = make(s); li.style.setProperty('--i', i); return li; }));
  };

  fill('argument', argument, s => { const li = el('li'); li.append(textWithTag(s)); return li; });

  const parseNext = s => {
    const m = s.match(/^\s*([✓✱○])\s*/);
    return { mark: m ? MARK[m[1]] : 'todo', body: m ? s.slice(m[0].length) : s };
  };
  fill('next', next, s => {
    const { mark, body } = parseNext(s);
    const li = el('li'); li.dataset.mark = mark;
    const t = el('span'); t.append(textWithTag(body));
    li.append(markEl(mark), t);
    return li;
  });

  const counts = { done: 0, doing: 0, todo: 0, unknown: 0 };
  let known = 0, sum = 0;
  fill('chapters', chapters, s => {
    const [name = '', state = '', ...rest] = s.split(/[｜|]/).map(x => x.trim());
    const [mark, pct] = STATE[state] || (state ? ['unknown', 0] : ['unknown', 0]);
    counts[mark]++;
    if (mark !== 'unknown') { known++; sum += pct; }
    const li = el('li'); li.dataset.mark = mark;
    li.append(markEl(mark), el('span', 'db-ch-name', name), el('span', 'db-ch-state', state || '待确认'));
    const note = el('span', 'db-ch-note'); const n = rest.join('｜'); if (n) note.append(textWithTag(n));
    li.append(note);
    return li;
  });

  const first = next.map(parseNext).find(x => x.mark !== 'done');
  const now = root.querySelector('[data-field="now"]');
  if (now) now.replaceChildren(...(first ? [textWithTag(first.body)] : []));
}

function dashboardEnter(root) {
  root.classList.remove('db-enter', 'db-leave');
  void root.offsetWidth; // 让浏览器从头播放
  root.classList.add('db-enter');
  const ring = root.querySelector('.db-ring');
  if (ring) { ring.style.setProperty('--db-pct', '0'); requestAnimationFrame(() => requestAnimationFrame(() => ring.style.setProperty('--db-pct', ring.dataset.pct || '0'))); }
}

function bindDashboardJumps(root) {
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-jump]');
    if (!a) return;
    const t = document.getElementById(a.dataset.jump);
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
}

