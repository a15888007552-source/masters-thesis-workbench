/* 文献综述对比矩阵 · 人物、概念与作品关系图 */
'use strict';
window.WorkbenchAtlas115 = function (env) {
  const { h, btn, link, slug, read, save, message, byId, code, noteData, chapterList, chapterData, route, norm, shortName, plain19, quoteText, extraNotes, visible, resume, desk, desk107 } = env;

  const MATRIX_KEY = 'thesis:v1:matrix';
  const NAMES_KEY = 'thesis:v1:names';
  const TIME_KEY = 'thesis:v1:timeline';
  const CLAIMS_KEY = 'thesis:v1:claims';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const STANCES = [
    ['', '未标'],
    ['support', '支持'],
    ['oppose', '反驳'],
    ['nuance', '补充'],
    ['source', '史料'],
  ];
  const STANCE_LABEL = Object.fromEntries(STANCES);

  const svgEl = (tag, attrs = {}, children = []) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v != null && v !== false) el.setAttribute(k, String(v));
    }
    for (const c of children) {
      if (c != null && c !== false) el.append(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  };

  const layered = (key, seed) => {
    const m = read(key, {}) || {};
    return [
      ...(seed || []).map((x) => ({ ...x, ...(m.edit?.[x.id] || {}), seed: true })),
      ...(m.added || []),
    ].filter((x) => x && !x.hidden);
  };

  const liveNotes = (arr) => (Array.isArray(arr) ? arr.filter((x) => x && !x.hidden) : []);

  const stripHtml = (html) => {
    try {
      return new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
    } catch {
      return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
  };

  const getAllClaims = (data) => {
    const out = [];
    const parts = data?.parts || {};
    const mine = read(CLAIMS_KEY, {}) || {};
    for (const [cid, part] of Object.entries(parts)) {
      for (const [sk, secObj] of Object.entries(part?.sections || {})) {
        for (const n of secObj?.nodes || []) {
          const srcs = [...(n.src || [])];
          out.push({ cid, sk: +sk || 0, t: String(n.t || ''), s: n.s || '', srcs });
        }
      }
    }
    for (const [id, x] of Object.entries(mine)) {
      const m = id.match(/^([^/]+)\/(\d+)\//);
      if (!m || !x?.src?.length) continue;
      const valid = x.src.filter((y) => y && !y.hidden);
      if (valid.length) out.push({ cid: m[1], sk: +m[2] || 0, t: String(x.t || ''), s: '', srcs: valid.map((y) => [y.doc, y.v || 0, y.p || 1, y.label || '']) });
    }
    return out;
  };

  const foldClaimKey = (t) => {
    let a = 5381;
    const s = String(t || '').replace(/[\s，。；：、“”‘’（）()《》〈〉,.;:!?？！→=＝-]+/g, '');
    for (const c of s) a = (a * 33 ^ c.codePointAt(0)) >>> 0;
    return a.toString(36);
  };

  /* ==================== 文献综述对比矩阵 ==================== */
  function collectMatrixRows(s, sec, outlineData) {
    const ch = chapterData(s.id);
    const readSet = outlineData?.read ? new Set(outlineData.read) : null;
    const cards = (ch.cards || []).filter((c) => (sec === 0 || (+c.section || 0) === sec) && (!readSet || visible(c)));
    const byDoc = new Map();
    for (const c of cards) {
      if (!byDoc.has(c.doc)) byDoc.set(c.doc, []);
      byDoc.get(c.doc).push(c);
    }

    const claimByDoc = new Map();
    const part = outlineData?.parts?.[s.id];
    const mineClaims = read(CLAIMS_KEY, {}) || {};
    if (part) {
      const keys = s.sections?.length ? (sec ? [String(sec)] : s.sections.map((_, i) => String(i + 1))) : ['0'];
      for (const k of keys) {
        for (const n of part.sections?.[k]?.nodes || []) {
          const cid = s.id + '/' + k + '/' + foldClaimKey(n.t);
          const extra = (mineClaims[cid]?.src || []).filter((x) => x && !x.hidden).map((x) => [x.doc, x.v || 0, x.p || 1, x.label || '']);
          for (const src of [...(n.src || []), ...extra]) {
            const did = src[0];
            if (!claimByDoc.has(did)) claimByDoc.set(did, []);
            claimByDoc.get(did).push({ text: n.t, p: src[2], label: src[3] || '' });
          }
        }
      }
    }

    const saved = read(MATRIX_KEY, {}) || {};
    const rows = [];
    for (const [docId, list] of byDoc) {
      const d = byId(docId);
      const user = saved[s.id + '::' + docId] || saved[docId] || {};
      const notes = [];
      const quotes = [];
      const refs = [];
      const seenRef = new Set();

      for (const c of list) {
        const v = c.v || 0;
        const p = c.p || 1;
        const rk = v + ':' + p;
        if (!seenRef.has(rk)) {
          seenRef.add(rk);
          const parts = String(c.label || '').split(' · ').filter((x) => !['已读', '待读', '阅读中', '已用', '未读'].includes(x));
          refs.push({ v, p, label: parts.join(' · ') || ('第 ' + p + ' 页'), href: slug(docId, { v: v + 1, p, ch: s.id, sec: sec || 0 }) });
        }
        const t = plain19(c.text || '').trim();
        if (t && !notes.includes(t)) notes.push(t);
        const q = quoteText(c).trim();
        if (q && !quotes.includes(q)) quotes.push(q);
      }

      if (d) {
        for (let iv = 0; iv < (d.versions || []).length; iv++) {
          const all = liveNotes(read(code(docId, iv), [])).concat(extraNotes(docId, iv));
          for (const n of all) {
            const q = quoteText(n).trim();
            if (q && !quotes.includes(q) && quotes.length < 3) quotes.push(q);
            const b = plain19(n.body || '').trim();
            if (b && !notes.includes(b) && notes.length < 3) notes.push(b);
          }
        }
      }

      const linkedClaims = claimByDoc.get(docId) || [];
      const yearNum = parseInt(String(d?.year || '').match(/\d{4}/)?.[0] || '9999', 10);
      rows.push({
        docId,
        doc: d,
        title: d?.title || list[0]?.title || docId,
        subtitle: d?.subtitle || '',
        author: d?.author || '',
        year: d?.year || '',
        yearNum,
        level: d?.level || '',
        kind: d?.kind || '',
        source: [d?.journal || d?.publisher, d?.volume ? d.volume + (d.issue ? '(' + d.issue + ')' : '') : ''].filter(Boolean).join(' · '),
        stance: user.stance || '',
        point: user.point != null ? user.point : notes[0] || '',
        materials: user.materials != null ? user.materials : '',
        quotes,
        notes,
        refs: refs.slice(0, 12),
        claimCount: linkedClaims.length,
        claims: linkedClaims.slice(0, 4),
        firstHref: refs[0]?.href || slug(docId, { v: 1, p: 1 }),
      });
    }

    rows.sort((a, b) => a.yearNum - b.yearNum || a.author.localeCompare(b.author, 'zh-CN') || a.title.localeCompare(b.title, 'zh-CN'));
    return rows;
  }

  function saveMatrixField(chId, docId, patch) {
    const all = read(MATRIX_KEY, {}) || {};
    const k = chId + '::' + docId;
    all[k] = { ...(all[k] || {}), ...patch, updated: Date.now() };
    return save(MATRIX_KEY, all);
  }

  function toMarkdownTable(s, sec, rows) {
    const esc = (x) => String(x || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
    const head = '| 年份 | 作者 | 文献题名 | 类型 | 立场 | 核心观点与论证关系 | 关键页码与引文 |';
    const sep = '| --- | --- | --- | --- | --- | --- | --- |';
    const body = rows.map((r) => {
      const refStr = r.refs.slice(0, 5).map((x) => x.label).join('；');
      const qt = r.quotes[0] ? '「' + r.quotes[0].slice(0, 60) + (r.quotes[0].length > 60 ? '…' : '') + '」' : '';
      return '| ' + [esc(r.year), esc(r.author), esc(r.title), esc([r.level, r.kind].filter(Boolean).join('·')), esc(STANCE_LABEL[r.stance] || '未标'), esc(r.point || r.claims[0]?.text || ''), esc([refStr, qt].filter(Boolean).join(' '))].join(' | ') + ' |';
    });
    const secName = sec && s.sections?.[sec - 1] ? ' · ' + s.sections[sec - 1] : '';
    return `## 文献综述对比矩阵：${s.title}${secName}\n\n${[head, sep, ...body].join('\n')}\n`;
  }

  function downloadCsv(s, sec, rows) {
    const q = (x) => '"' + String(x || '').replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
    const lines = [
      ['年份', '作者', '题名', '来源/出版社', '级别', '类型', '立场', '核心观点/与本论点关系', '所用史料/备注', '关联论点数', '关键页码', '代表引文'].map(q).join(','),
      ...rows.map((r) => [
        r.year,
        r.author,
        r.title,
        r.source,
        r.level,
        r.kind,
        STANCE_LABEL[r.stance] || '未标',
        r.point || '',
        r.materials || '',
        r.claimCount,
        r.refs.map((x) => x.label).join('；'),
        r.quotes[0] || '',
      ].map(q).join(',')),
    ];
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `综述矩阵_${s.title.replace(/[\\/:*?"<>|]/g, '_')}${sec ? '_节' + sec : ''}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function matrixView(s, sec, outlineData) {
    const rows = collectMatrixRows(s, sec, outlineData);
    const wrap = h('div', { class: 'mx115' });
    if (!rows.length) {
      wrap.append(h('p', { class: 'ch-none' }, '本节还没有归入任何文献。请先在「文献表」中添加文献。'));
      return wrap;
    }

    let filterLevel = 'all';
    let filterStance = 'all';
    let searchKw = '';
    let sortBy = 'year';

    const statsEl = h('span', { class: 'mx115-stat' });
    const tableBody = h('div', { class: 'mx115-body', role: 'rowgroup' });

    const visibleRows = () => {
      const kw = norm(searchKw);
      const list = rows.filter((r) => {
        if (filterLevel !== 'all' && r.level !== filterLevel) return false;
        if (filterStance !== 'all' && r.stance !== filterStance) return false;
        if (kw) {
          const hay = norm([r.title, r.subtitle, r.author, r.year, r.point, r.materials, r.quotes.join(' '), r.claims.map((c) => c.text).join(' ')].join(' '));
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
      if (sortBy === 'year') list.sort((a, b) => a.yearNum - b.yearNum || a.author.localeCompare(b.author, 'zh-CN'));
      else if (sortBy === 'author') list.sort((a, b) => a.author.localeCompare(b.author, 'zh-CN') || a.yearNum - b.yearNum);
      else if (sortBy === 'claims') list.sort((a, b) => b.claimCount - a.claimCount || a.yearNum - b.yearNum);
      return list;
    };

    const drawStats = (shown) => {
      const cFirst = rows.filter((r) => r.level === '一手').length;
      const cSecond = rows.filter((r) => r.level === '二手').length;
      const cMarked = rows.filter((r) => r.stance).length;
      const cPoint = rows.filter((r) => (r.point || '').trim()).length;
      statsEl.textContent = `显示 ${shown} / ${rows.length} 份　·　一手 ${cFirst} / 二手 ${cSecond}　·　已标立场 ${cMarked}　·　已写观点 ${cPoint}`;
    };

    const renderRows = () => {
      const list = visibleRows();
      drawStats(list.length);
      if (!list.length) {
        tableBody.replaceChildren(h('p', { class: 'ch-none' }, '没有符合当前筛选条件的文献。'));
        return;
      }
      tableBody.replaceChildren(...list.map((r) => {
        const stanceSel = h('select', {
          class: 'mx115-stance',
          'data-s': r.stance || 'none',
          'aria-label': r.title + ' 的立场标签',
          onchange: () => {
            r.stance = stanceSel.value;
            stanceSel.dataset.s = r.stance || 'none';
            if (saveMatrixField(s.id, r.docId, { stance: r.stance })) drawStats(visibleRows().length);
          },
        }, STANCES.map(([k, lbl]) => h('option', { value: k, selected: r.stance === k }, lbl)));

        const pointEd = h('textarea', {
          class: 'mx115-ed',
          rows: 2,
          placeholder: '概括核心观点、与本论点的关系…',
          'aria-label': r.title + ' 核心观点',
          onblur: () => {
            const val = pointEd.value.trim();
            if (val !== r.point) {
              r.point = val;
              if (saveMatrixField(s.id, r.docId, { point: val })) drawStats(visibleRows().length);
            }
          },
        }, r.point);

        const matEd = h('textarea', {
          class: 'mx115-ed is-sub',
          rows: 2,
          placeholder: '所用史料、分析方法或待核处…',
          'aria-label': r.title + ' 所用史料',
          onblur: () => {
            const val = matEd.value.trim();
            if (val !== r.materials) {
              r.materials = val;
              saveMatrixField(s.id, r.docId, { materials: val });
            }
          },
        }, r.materials);

        const refChips = h('div', { class: 'mx115-refs' },
          r.refs.slice(0, 6).map((rf) => h('a', { href: rf.href, title: rf.label }, rf.label)),
          r.refs.length > 6 ? h('span', { class: 'mx115-more' }, `+${r.refs.length - 6}`) : null
        );

        const quoteEl = r.quotes[0]
          ? h('blockquote', { class: 'mx115-quote', title: r.quotes[0] }, '“' + (r.quotes[0].length > 96 ? r.quotes[0].slice(0, 96) + '…' : r.quotes[0]) + '”')
          : null;

        const claimEl = r.claimCount
          ? h('small', { class: 'mx115-claim-badge', title: r.claims.map((c) => c.text).join('\n') }, `支撑 ${r.claimCount} 条论点`)
          : null;

        return h('div', { class: 'mx115-row', role: 'row', 'data-s': r.stance || 'none' },
          h('div', { class: 'mx115-c-doc', role: 'cell' },
            h('a', { class: 'mx115-title', href: r.firstHref, title: [r.title, r.subtitle].filter(Boolean).join('\n') }, r.title),
            h('div', { class: 'mx115-meta' },
              r.author ? h('span', {}, r.author) : null,
              r.year ? h('span', { class: 'mx115-yr' }, r.year) : null,
              r.kind ? h('i', { class: 'ch-kind' + (r.level === '一手' ? ' first' : '') }, r.kind) : null
            ),
            r.source ? h('small', { class: 'mx115-pub' }, r.source) : null
          ),
          h('div', { class: 'mx115-c-stance', role: 'cell' }, stanceSel, claimEl),
          h('div', { class: 'mx115-c-point', role: 'cell' }, pointEd, matEd),
          h('div', { class: 'mx115-c-ev', role: 'cell' }, refChips, quoteEl)
        );
      }));
    };

    const searchInput = h('input', {
      type: 'search',
      class: 'mx115-search',
      placeholder: '筛题名、作者、观点或引文…',
      'aria-label': '筛选综述矩阵',
      oninput: () => { searchKw = searchInput.value.trim(); renderRows(); },
    });

    const levelSel = h('div', { class: 'mx115-chips' },
      [['all', '全部'], ['一手', '一手'], ['二手', '二手']].map(([k, t], idx) =>
        btn(t, (e) => {
          filterLevel = k;
          for (const b of levelSel.children) b.setAttribute('aria-pressed', String(b === e.target));
          renderRows();
        }, { 'aria-pressed': String(idx === 0) })
      )
    );

    const stanceFilter = h('select', {
      class: 'mx115-sel',
      'aria-label': '按立场筛选',
      onchange: () => { filterStance = stanceFilter.value; renderRows(); },
    }, h('option', { value: 'all' }, '全部立场'), STANCES.map(([k, lbl]) => h('option', { value: k }, lbl)));

    const sortSel = h('select', {
      class: 'mx115-sel',
      'aria-label': '排序方式',
      onchange: () => { sortBy = sortSel.value; renderRows(); },
    }, [['year', '按年份排序'], ['author', '按作者排序'], ['claims', '按支撑论点数']].map(([k, lbl]) => h('option', { value: k }, lbl)));

    const actions = h('div', { class: 'mx115-acts' },
      btn('关系图', () => { location.hash = '#/chapters?tool=graph'; }, { class: 'ch-edit' }),
      btn('复制 Markdown', async () => {
        const md = toMarkdownTable(s, sec, visibleRows());
        try {
          await navigator.clipboard.writeText(md);
          message('已复制 Markdown 综述对比表。');
        } catch {
          message('复制失败，请检查浏览器剪贴板权限。');
        }
      }, { class: 'ch-edit' }),
      btn('导出 CSV', () => downloadCsv(s, sec, visibleRows()), { class: 'ch-edit' })
    );

    const toolbar = h('div', { class: 'mx115-bar' },
      h('div', { class: 'mx115-bar-l' }, levelSel, stanceFilter, sortSel, searchInput),
      actions
    );

    const thead = h('div', { class: 'mx115-row mx115-th', role: 'row' },
      ['文献 / 作者 / 年份', '立场与关联', '核心观点 / 所用史料（可直接编辑，失焦自动保存）', '页码与代表引文'].map((t) => h('span', { role: 'columnheader' }, t))
    );

    renderRows();
    wrap.append(toolbar, h('p', { class: 'mx115-stat-line' }, statsEl), h('div', { class: 'mx115-table', role: 'table' }, thead, tableBody));
    return wrap;
  }

  /* ==================== 人物、概念与作品关系图 ==================== */
  const CAT_META = {
    person: { label: '人物', color: 'var(--db-clay)' },
    role: { label: '角色', color: 'var(--db-plum, #6d4c7d)' },
    work: { label: '作品', color: 'var(--db-amber)' },
    concept: { label: '概念', color: 'var(--db-sage)' },
    doc: { label: '文献', color: 'var(--db-ink-2)' },
  };

  function classifyEntity(kind, orig) {
    const k = String(kind || '');
    if (/概念|术语|体裁|技法|美学|理论/.test(k)) return 'concept';
    if (/角色/.test(k) && !/作品/.test(k)) return 'role';
    if (/作品/.test(k)) return 'work';
    if (/人物|作曲家|学者|作家/.test(k)) return 'person';
    if (/^[A-Z][a-z]+ [A-Z]/.test(String(orig || ''))) return 'person';
    return 'concept';
  }

  function buildGraphData(outlineData) {
    const d107 = desk() || {};
    const names = layered(NAMES_KEY, d107.names);
    const times = layered(TIME_KEY, d107.time);
    const claims = getAllClaims(outlineData);
    const dataNotes = noteData() || {};

    const nodes = new Map();
    const edges = new Map();

    const addNode = (id, info) => {
      if (!nodes.has(id)) nodes.set(id, { id, refs: [], chapters: new Set(), weight: 1, ...info });
      return nodes.get(id);
    };
    const addEdge = (a, b, kind, weight = 1, label = '', ref = null) => {
      if (a === b || !nodes.has(a) || !nodes.has(b)) return;
      const [u, v] = a < b ? [a, b] : [b, a];
      const key = u + '|' + v;
      if (!edges.has(key)) edges.set(key, { u, v, kind, weight: 0, labels: new Set(), refs: [] });
      const e = edges.get(key);
      e.weight += weight;
      if (kind === 'cite') e.kind = 'cite';
      if (label && e.labels.size < 4) e.labels.add(label);
      if (ref && e.refs.length < 4) e.refs.push(ref);
    };

    // 1) Entity nodes from names table
    const matchers = [];
    for (const nm of names) {
      const zhArr = Array.isArray(nm.zh) ? nm.zh.filter(Boolean) : [String(nm.zh || '')].filter(Boolean);
      const label = zhArr[0] || nm.orig || nm.id;
      const cat = classifyEntity(nm.kind, nm.orig);
      const nid = 'e:' + nm.id;
      const node = addNode(nid, {
        label,
        orig: nm.orig || '',
        aliases: zhArr.slice(1),
        kindText: nm.kind || CAT_META[cat].label,
        cat,
        note: nm.note || '',
      });
      const terms = [...new Set([...zhArr, String(nm.orig || '').replace(/（.*$/, '').trim()].filter((t) => t && t.length >= 2 && !['医生', '神父', '修道院长', '丑角', '情节剧', '说话者'].includes(t)))];
      matchers.push({ nid, terms: terms.map((t) => t.toLowerCase()), label });

      for (const src of nm.src || []) {
        const did = src[0];
        const d = byId(did);
        if (!d) continue;
        const p = src[2] || 1;
        const v = src[1] || 0;
        const refObj = { docId: did, title: shortName(d, did), p, v, label: src[3] || ('第 ' + p + ' 页'), href: slug(did, { v: v + 1, p }) };
        node.refs.push(refObj);
        node.weight += 0.8;
        const dnid = 'd:' + did;
        const dNode = addNode(dnid, {
          label: shortName(d, did).slice(0, 18),
          fullTitle: d.title || did,
          orig: d.author ? [d.author, d.year].filter(Boolean).join(' · ') : (d.year || ''),
          aliases: [],
          kindText: [d.level, d.kind].filter(Boolean).join('·') || '文献',
          cat: 'doc',
          note: d.subtitle || '',
          docHref: slug(did, { v: v + 1, p }),
        });
        dNode.weight += 0.9;
        dNode.refs.push(refObj);
        addEdge(nid, dnid, 'cite', 2, '出处：' + (refObj.label || ''), refObj);
      }
    }

    // 2) Text corpus co-occurrence (timeline events, claims, chapter notes, papers)
    const snippets = [];
    for (const ev of times) {
      snippets.push({ text: [ev.date, ev.text, ev.note].filter(Boolean).join(' '), tag: '年表 ' + (ev.date || ''), srcs: ev.src || [] });
    }
    for (const cl of claims) {
      const ch = chapterList().find((c) => c.id === cl.cid);
      snippets.push({ text: cl.t, tag: ch ? ch.title : '论点', srcs: cl.srcs || [], chId: cl.cid });
    }
    for (const ch of chapterList()) {
      const cd = chapterData(ch.id);
      if (cd.text) for (const para of cd.text.split(/\n+/)) if (para.trim().length > 8) snippets.push({ text: para, tag: ch.title, chId: ch.id });
      for (const c of cd.cards || []) {
        const t = [c.quote, c.excerpt, c.text].filter(Boolean).join(' ');
        if (t.length > 8) snippets.push({ text: t, tag: ch.title, chId: ch.id, srcs: [[c.doc, c.v || 0, c.p || 1, c.label || '']] });
      }
    }
    for (const [k, v] of Object.entries(dataNotes)) {
      if (k.startsWith('thesis:v1:paper:') && v?.html) {
        const plain = stripHtml(v.html);
        for (const chunk of plain.split(/[。！？\n]+/)) {
          if (chunk.length >= 14) snippets.push({ text: chunk, tag: v.title || '论文正文' });
        }
      }
    }

    for (const sn of snippets) {
      const low = sn.text.toLowerCase();
      const hit = [];
      for (const m of matchers) {
        if (m.terms.some((t) => low.includes(t))) {
          hit.push(m.nid);
          const node = nodes.get(m.nid);
          node.weight += 0.25;
          if (sn.tag) node.chapters.add(sn.tag);
        }
      }
      for (let i = 0; i < hit.length; i++) {
        for (let j = i + 1; j < hit.length; j++) {
          addEdge(hit[i], hit[j], 'co', 0.6, sn.tag);
        }
      }
      // Also attach frequently cited formal sources appearing alongside entities
      for (const src of sn.srcs || []) {
        const did = src[0];
        const dnid = 'd:' + did;
        if (!nodes.has(dnid)) continue;
        const d = byId(did);
        const refObj = d ? { docId: did, title: shortName(d, did), p: src[2] || 1, v: src[1] || 0, label: src[3] || ('第 ' + (src[2] || 1) + ' 页'), href: slug(did, { v: (src[1] || 0) + 1, p: src[2] || 1 }) } : null;
        for (const nid of hit.slice(0, 4)) {
          addEdge(nid, dnid, 'cite', 0.7, sn.tag, refObj);
          if (refObj && nodes.get(nid).refs.length < 10) {
            const exist = nodes.get(nid).refs.some((x) => x.docId === refObj.docId && x.p === refObj.p);
            if (!exist) nodes.get(nid).refs.push(refObj);
          }
        }
      }
    }

    // Keep graph crisp: cap doc nodes at top 26 by weight and prune weak orphan co-edges
    const docNodes = [...nodes.values()].filter((n) => n.cat === 'doc').sort((a, b) => b.weight - a.weight);
    const dropIds = new Set(docNodes.slice(26).map((n) => n.id));
    for (const id of dropIds) nodes.delete(id);

    const nodeArr = [...nodes.values()];
    const edgeArr = [...edges.values()].filter((e) => nodes.has(e.u) && nodes.has(e.v) && (e.kind === 'cite' || e.weight >= 0.6));

    // Deterministic radial + force-relaxed layout so every visit looks tidy and repeatable
    const W = 980;
    const H = 640;
    const cx = W / 2;
    const cy = H / 2;
    const groups = ['person', 'role', 'work', 'concept', 'doc'];
    groups.forEach((g, gi) => {
      const list = nodeArr.filter((n) => n.cat === g).sort((a, b) => b.weight - a.weight);
      const baseR = g === 'person' ? 120 : g === 'role' ? 175 : g === 'work' ? 215 : g === 'concept' ? 245 : 295;
      list.forEach((n, idx) => {
        const ang = (gi * 0.7) + (idx / Math.max(1, list.length)) * Math.PI * 2;
        n.x = cx + Math.cos(ang) * baseR * 1.28;
        n.y = cy + Math.sin(ang) * baseR * 0.9;
        n.vx = 0;
        n.vy = 0;
      });
    });

    const nodeById = new Map(nodeArr.map((n) => [n.id, n]));
    for (let iter = 0; iter < 140; iter++) {
      const step = 0.08 * (1 - iter / 160);
      // Repulsion
      for (let i = 0; i < nodeArr.length; i++) {
        for (let j = i + 1; j < nodeArr.length; j++) {
          const a = nodeArr[i];
          const b = nodeArr[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy + 80;
          const f = 9200 / d2;
          const dist = Math.sqrt(d2);
          const fx = (dx / dist) * f;
          const fy = (dy / dist) * f;
          a.vx -= fx * step;
          a.vy -= fy * step;
          b.vx += fx * step;
          b.vy += fy * step;
        }
      }
      // Springs along edges
      for (const e of edgeArr) {
        const a = nodeById.get(e.u);
        const b = nodeById.get(e.v);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const target = e.kind === 'cite' ? 115 : 145;
        const k = (dist - target) * 0.018 * Math.min(2, 0.7 + e.weight * 0.25);
        const fx = (dx / dist) * k;
        const fy = (dy / dist) * k;
        a.vx += fx * step * 6;
        a.vy += fy * step * 6;
        b.vx -= fx * step * 6;
        b.vy -= fy * step * 6;
      }
      // Center gravity + clamp
      for (const n of nodeArr) {
        n.vx += (cx - n.x) * 0.008 * step;
        n.vy += (cy - n.y) * 0.011 * step;
        n.vx *= 0.72;
        n.vy *= 0.72;
        n.x = Math.max(76, Math.min(W - 76, n.x + n.vx));
        n.y = Math.max(54, Math.min(H - 54, n.y + n.vy));
      }
    }

    return { nodes: nodeArr, edges: edgeArr, width: W, height: H };
  }

  function graphView(outlineData) {
    const graph = buildGraphData(outlineData);
    const wrap = h('main', { class: 'ch-main ch-clean-main gp115' });

    let activeCats = new Set(Object.keys(CAT_META));
    let kw = '';
    let selectedId = null;
    let hoveredId = null;
    let viewBox = { x: 0, y: 0, w: graph.width, h: graph.height };

    const svg = svgEl('svg', {
      class: 'gp115-svg',
      viewBox: `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`,
      role: 'img',
      'aria-label': '人物、概念与作品关系图',
    });
    const edgeLayer = svgEl('g', { class: 'gp115-edges' });
    const nodeLayer = svgEl('g', { class: 'gp115-nodes' });
    svg.append(edgeLayer, nodeLayer);

    const side = h('aside', { class: 'gp115-side' });
    const statLine = h('span', { class: 'gp115-stat' });

    const adj = new Map();
    for (const n of graph.nodes) adj.set(n.id, new Set());
    for (const e of graph.edges) {
      adj.get(e.u)?.add(e.v);
      adj.get(e.v)?.add(e.u);
    }
    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));

    const applyViewBox = () => {
      svg.setAttribute('viewBox', `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`);
    };

    const matchesKw = (n) => {
      if (!kw) return true;
      const q = norm(kw);
      return norm([n.label, n.orig, n.fullTitle || '', ...(n.aliases || []), n.note || ''].join(' ')).includes(q);
    };

    const renderSide = () => {
      const n = selectedId ? nodeMap.get(selectedId) : null;
      if (!n) {
        side.replaceChildren(
          h('div', { class: 'gp115-empty' },
            h('h3', {}, '点选任意节点查看依据'),
            h('p', {}, `当前聚合了 ${graph.nodes.length} 个真实实体与核心文献、${graph.edges.length} 条出处与共现关联。`),
            h('p', {}, '数据直接来自你的译名表、年表、论点证据、书库批注和论文正文，不添加未经核实的连线。'),
            h('ul', { class: 'gp115-legend' },
              Object.entries(CAT_META).map(([k, m]) =>
                h('li', {}, h('i', { style: `background:${m.color}` }), m.label, h('small', {}, ` ${graph.nodes.filter((x) => x.cat === k).length}`))
              )
            ),
            h('p', { class: 'gp115-hint' }, '可拖拽节点调整构图、滚轮缩放、拖拽空白平移；导出 SVG 可直接放进答辩 PPT。')
          )
        );
        return;
      }

      const relEdges = graph.edges
        .filter((e) => e.u === n.id || e.v === n.id)
        .map((e) => ({ e, other: nodeMap.get(e.u === n.id ? e.v : e.u) }))
        .filter((x) => x.other)
        .sort((a, b) => b.e.weight - a.e.weight);

      side.replaceChildren(
        h('div', { class: 'gp115-detail' },
          h('div', { class: 'gp115-dhead' },
            h('i', { class: 'gp115-dot', style: `background:${CAT_META[n.cat].color}` }),
            h('span', {}, n.kindText || CAT_META[n.cat].label),
            btn('×', () => { selectedId = null; draw(); }, { class: 'gp115-close', 'aria-label': '关闭详情' })
          ),
          h('h2', {}, n.fullTitle || n.label),
          n.orig ? h('p', { class: 'gp115-orig' }, n.orig) : null,
          n.aliases?.length ? h('p', { class: 'gp115-alias' }, '其他译名：' + n.aliases.join('、')) : null,
          n.note ? h('p', { class: 'gp115-note' }, n.note) : null,
          n.docHref ? link('打开原书 ↗', n.docHref, 'gp115-open') : null,
          n.refs?.length ? h('section', { class: 'gp115-sec' },
            h('h4', {}, `关联书页 (${n.refs.length})`),
            h('ul', { class: 'gp115-refs' },
              n.refs.slice(0, 12).map((rf) => h('li', {}, h('a', { href: rf.href }, h('b', {}, rf.title), h('span', {}, rf.label))))
            )
          ) : null,
          relEdges.length ? h('section', { class: 'gp115-sec' },
            h('h4', {}, `直接相连 (${relEdges.length})`),
            h('div', { class: 'gp115-chips' },
              relEdges.slice(0, 20).map(({ e, other }) =>
                h('button', {
                  type: 'button',
                  class: 'gp115-rel',
                  title: [...e.labels].join(' · ') || other.label,
                  onclick: () => { selectedId = other.id; draw(); },
                }, h('i', { style: `background:${CAT_META[other.cat].color}` }), other.label, e.kind === 'cite' ? h('small', {}, '出处') : null)
              )
            )
          ) : null
        )
      );
    };

    const draw = () => {
      const focusId = hoveredId || selectedId;
      const focusNbr = focusId ? adj.get(focusId) : null;
      const visibleIds = new Set(graph.nodes.filter((n) => activeCats.has(n.cat)).map((n) => n.id));
      let shownE = 0;

      edgeLayer.replaceChildren();
      for (const e of graph.edges) {
        if (!visibleIds.has(e.u) || !visibleIds.has(e.v)) continue;
        const a = nodeMap.get(e.u);
        const b = nodeMap.get(e.v);
        const isHit = focusId && (e.u === focusId || e.v === focusId);
        const isDim = focusId && !isHit;
        shownE++;
        const line = svgEl('line', {
          x1: a.x.toFixed(1),
          y1: a.y.toFixed(1),
          x2: b.x.toFixed(1),
          y2: b.y.toFixed(1),
          class: 'gp115-edge' + (e.kind === 'cite' ? ' is-cite' : '') + (isHit ? ' is-hit' : '') + (isDim ? ' is-dim' : ''),
          'stroke-width': (isHit ? 2.4 : e.kind === 'cite' ? 1.35 : Math.min(2.0, 0.8 + e.weight * 0.22)).toFixed(2),
        });
        edgeLayer.append(line);
      }

      nodeLayer.replaceChildren();
      for (const n of graph.nodes) {
        if (!visibleIds.has(n.id)) continue;
        const kwOk = matchesKw(n);
        const isSel = n.id === selectedId;
        const isHov = n.id === hoveredId;
        const isNbr = focusNbr && focusNbr.has(n.id);
        const isDim = (focusId && !isSel && !isHov && !isNbr) || (kw && !kwOk);
        const r = Math.max(5.5, Math.min(13, 5 + Math.sqrt(n.weight) * 2.1));

        const g = svgEl('g', {
          class: 'gp115-node' + (isSel ? ' is-sel' : '') + (isDim ? ' is-dim' : '') + (kw && kwOk ? ' is-kw' : ''),
          transform: `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`,
          'data-id': n.id,
          tabindex: '0',
          role: 'button',
          'aria-label': `${n.kindText} ${n.label}`,
        });
        g.append(
          svgEl('circle', { r: (r + (isSel ? 3 : 0)).toFixed(1), fill: CAT_META[n.cat].color, class: 'gp115-c' }),
          svgEl('text', { x: 0, y: (r + 13).toFixed(1), 'text-anchor': 'middle', class: 'gp115-lbl' }, n.label)
        );

        g.addEventListener('pointerenter', () => {
          if (!draggingNode) { hoveredId = n.id; updateHighlight(); }
        });
        g.addEventListener('pointerleave', () => {
          if (!draggingNode && hoveredId === n.id) { hoveredId = null; updateHighlight(); }
        });
        g.addEventListener('pointerdown', (ev) => {
          if (ev.button !== 0) return;
          ev.stopPropagation();
          draggingNode = n;
          dragMoved = false;
          dragStart = { x: ev.clientX, y: ev.clientY, nx: n.x, ny: n.y };
          svg.setPointerCapture?.(ev.pointerId);
        });
        g.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectedId = n.id;
            draw();
          }
        });
        nodeLayer.append(g);
      }

      statLine.textContent = `节点 ${visibleIds.size} · 连线 ${shownE}`;
      renderSide();
    };

    const updateHighlight = () => {
      const focusId = hoveredId || selectedId;
      const focusNbr = focusId ? adj.get(focusId) : null;
      for (const el of nodeLayer.children) {
        const nid = el.getAttribute('data-id');
        const n = nodeMap.get(nid);
        const kwOk = matchesKw(n);
        const dim = (focusId && nid !== focusId && !(focusNbr && focusNbr.has(nid))) || (kw && !kwOk);
        el.classList.toggle('is-dim', !!dim);
        el.classList.toggle('is-sel', nid === selectedId);
      }
      let idx = 0;
      const visibleIds = new Set(graph.nodes.filter((n) => activeCats.has(n.cat)).map((n) => n.id));
      for (const e of graph.edges) {
        if (!visibleIds.has(e.u) || !visibleIds.has(e.v)) continue;
        const line = edgeLayer.children[idx++];
        if (!line) break;
        const hit = focusId && (e.u === focusId || e.v === focusId);
        line.classList.toggle('is-hit', !!hit);
        line.classList.toggle('is-dim', Boolean(focusId && !hit));
      }
    };

    // Drag nodes + pan canvas + wheel zoom
    let draggingNode = null;
    let panning = false;
    let dragMoved = false;
    let dragStart = null;

    svg.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 || ev.target.closest?.('.gp115-node')) return;
      panning = true;
      dragMoved = false;
      dragStart = { x: ev.clientX, y: ev.clientY, vx: viewBox.x, vy: viewBox.y };
      svg.setPointerCapture?.(ev.pointerId);
    });
    svg.addEventListener('pointermove', (ev) => {
      if (!draggingNode && !panning) return;
      const rect = svg.getBoundingClientRect();
      const sx = viewBox.w / Math.max(1, rect.width);
      const sy = viewBox.h / Math.max(1, rect.height);
      const dx = ev.clientX - dragStart.x;
      const dy = ev.clientY - dragStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;
      if (draggingNode) {
        draggingNode.x = dragStart.nx + dx * sx;
        draggingNode.y = dragStart.ny + dy * sy;
        draw();
      } else if (panning) {
        viewBox.x = dragStart.vx - dx * sx;
        viewBox.y = dragStart.vy - dy * sy;
        applyViewBox();
      }
    });
    const endDrag = () => {
      if (draggingNode && !dragMoved) {
        selectedId = draggingNode.id;
        draw();
      } else if (panning && !dragMoved && selectedId) {
        selectedId = null;
        draw();
      }
      draggingNode = null;
      panning = false;
      dragStart = null;
    };
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      const factor = ev.deltaY > 0 ? 1.12 : 0.89;
      const rect = svg.getBoundingClientRect();
      const rx = (ev.clientX - rect.left) / Math.max(1, rect.width);
      const ry = (ev.clientY - rect.top) / Math.max(1, rect.height);
      const nw = Math.max(260, Math.min(2400, viewBox.w * factor));
      const nh = nw * (graph.height / graph.width);
      viewBox.x += (viewBox.w - nw) * rx;
      viewBox.y += (viewBox.h - nh) * ry;
      viewBox.w = nw;
      viewBox.h = nh;
      applyViewBox();
    }, { passive: false });

    const exportSvg = () => {
      const clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', SVG_NS);
      const cs = getComputedStyle(document.body);
      const bg = cs.getPropertyValue('--db-bg').trim() || '#f4ede0';
      const ink = cs.getPropertyValue('--db-ink').trim() || '#241e18';
      const line = cs.getPropertyValue('--db-line-2').trim() || '#cfc4b1';
      clone.insertBefore(svgEl('rect', { x: viewBox.x, y: viewBox.y, width: viewBox.w, height: viewBox.h, fill: bg }), clone.firstChild);
      const style = document.createElementNS(SVG_NS, 'style');
      style.textContent = `
        text{font-family:"Noto Serif SC","Songti SC","Microsoft YaHei",sans-serif;font-size:11.5px;fill:${ink}}
        .gp115-edge{stroke:${line};stroke-opacity:.65}
        .gp115-edge.is-cite{stroke:#a65336;stroke-opacity:.58}
        .gp115-edge.is-dim,.gp115-node.is-dim{opacity:.18}
      `;
      clone.insertBefore(style, clone.firstChild);
      // Resolve CSS variables on circles
      const varMap = {
        'var(--db-clay)': cs.getPropertyValue('--db-clay').trim() || '#a65336',
        'var(--db-plum, #6d4c7d)': cs.getPropertyValue('--db-plum').trim() || '#6d4c7d',
        'var(--db-amber)': cs.getPropertyValue('--db-amber').trim() || '#a6741f',
        'var(--db-sage)': cs.getPropertyValue('--db-sage').trim() || '#457158',
        'var(--db-ink-2)': cs.getPropertyValue('--db-ink-2').trim() || '#5f5549',
      };
      for (const c of clone.querySelectorAll('circle')) {
        const fv = c.getAttribute('fill');
        if (varMap[fv]) c.setAttribute('fill', varMap[fv]);
      }
      const data = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '论文关系图_人物概念作品.svg';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      message('已导出高清 SVG 关系图，可直接插入答辩 PPT。');
    };

    const catBar = h('div', { class: 'gp115-cats' },
      Object.entries(CAT_META).map(([k, m]) =>
        h('button', {
          type: 'button',
          'aria-pressed': 'true',
          onclick: (e) => {
            if (activeCats.has(k) && activeCats.size > 1) activeCats.delete(k);
            else activeCats.add(k);
            e.currentTarget.setAttribute('aria-pressed', String(activeCats.has(k)));
            draw();
          },
        }, h('i', { style: `background:${m.color}` }), m.label)
      )
    );

    const searchEl = h('input', {
      type: 'search',
      class: 'gp115-search',
      placeholder: '搜人物、概念、作品或文献…',
      'aria-label': '搜索关系图节点',
      oninput: () => { kw = searchEl.value.trim(); updateHighlight(); },
    });

    const zoomBtn = (lbl, factor) => btn(lbl, () => {
      const nw = Math.max(260, Math.min(2400, viewBox.w * factor));
      const nh = nw * (graph.height / graph.width);
      viewBox.x += (viewBox.w - nw) / 2;
      viewBox.y += (viewBox.h - nh) / 2;
      viewBox.w = nw;
      viewBox.h = nh;
      applyViewBox();
    }, { class: 'ch-edit' });

    const head = h('div', { class: 'ch-heading' },
      h('h1', {}, '人物、概念与作品关系图'),
      h('div', { class: 'ch-head-r' },
        statLine,
        zoomBtn('＋', 0.82),
        zoomBtn('－', 1.22),
        btn('重置视图', () => { viewBox = { x: 0, y: 0, w: graph.width, h: graph.height }; applyViewBox(); }, { class: 'ch-edit' }),
        btn('导出 SVG', exportSvg, { class: 'ch-edit' })
      )
    );

    const bar = h('div', { class: 'gp115-bar' }, catBar, searchEl);
    const stage = h('div', { class: 'gp115-stage' }, h('div', { class: 'gp115-canvas' }, svg), side);

    draw();
    wrap.append(head, bar, stage);
    return wrap;
  }

  return {
    matrixView,
    tool: (name, outlineData) => (name === 'graph' ? graphView(outlineData) : null),
  };
};
