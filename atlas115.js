/* 文献综述对比矩阵 · 人物、概念与作品关系图 · 全稿译名与术语一致性巡检 */
'use strict';
window.WorkbenchAtlas115 = function (env) {
  const { h, btn, link, slug, read, save, saveDevice, saveChapter, message, byId, code, noteData, chapterList, chapterData, route, norm, shortName, plain19, quoteText, extraNotes, visible, resume, desk, desk107 } = env;

  const MATRIX_KEY = 'thesis:v1:matrix';
  const NAMES_KEY = 'thesis:v1:names';
  const TIME_KEY = 'thesis:v1:timeline';
  const CLAIMS_KEY = 'thesis:v1:claims';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let pendingMatrixQuery = '';
  let lastAuditUndo = null;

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

  /* ==================== 论文正文引文命中识别 ==================== */
  function collectPaperCorpus() {
    const dataNotes = noteData() || {};
    const out = [];
    for (const [k, v] of Object.entries(dataNotes)) {
      if (!k.startsWith('thesis:v1:paper:') || !v?.html) continue;
      const pid = k.slice(16);
      const html = String(v.html || '');
      const plain = stripHtml(html);
      out.push({
        key: k,
        id: pid,
        title: (v.title || pid).split('——')[0] || pid,
        html,
        plain,
        plainLow: plain.toLowerCase(),
        href: '#/paper' + (pid === 'shuogeishuiting' ? '' : '/' + encodeURIComponent(pid)),
        raw: v,
      });
    }
    return out;
  }

  function detectPaperCitations(docId, d, papers) {
    const hits = [];
    if (!papers.length) return hits;
    const title = String(d?.title || '').trim();
    const shortT = d ? shortName(d, docId) : '';
    const author = String(d?.author || '').trim();
    const year = String(d?.year || '').match(/\d{4}/)?.[0] || '';
    const surname = author ? author.split(/[,，、·\s]+/).map((x) => x.trim()).filter(Boolean)[0] || '' : '';
    const titleNeedles = [...new Set([title, shortT].filter((x) => x && x.length >= 4))].map((x) => x.toLowerCase());
    const idNeedle1 = 'doc=' + docId.toLowerCase();
    const idNeedle2 = '/' + docId.toLowerCase();

    for (const p of papers) {
      const hLow = p.html.toLowerCase();
      let matched = hLow.includes(idNeedle1) || hLow.includes(idNeedle2);
      if (!matched && titleNeedles.some((t) => p.plainLow.includes(t))) matched = true;
      if (!matched && surname && surname.length >= 2 && year) {
        const sLow = surname.toLowerCase();
        const idx = p.plainLow.indexOf(sLow);
        if (idx >= 0) {
          const win = p.plainLow.slice(Math.max(0, idx - 30), Math.min(p.plainLow.length, idx + 80));
          if (win.includes(year)) matched = true;
        }
      }
      if (matched) hits.push({ id: p.id, title: p.title, href: p.href });
    }
    return hits;
  }

  /* ==================== 文献综述对比矩阵 ==================== */
  function collectMatrixRows(s, sec, outlineData) {
    const ch = chapterData(s.id);
    const readSet = outlineData?.read ? new Set(outlineData.read) : null;
    const cards = (ch.cards || []).filter((c) => (sec === 0 || (+c.section || 0) === sec) && (!readSet || visible(c)));
    const papers = collectPaperCorpus();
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
      const paperHits = detectPaperCitations(docId, d, papers);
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
        inPaper: paperHits.length > 0,
        paperHits,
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
    const head = '| 年份 | 作者 | 文献题名 | 类型 | 正文引用 | 立场 | 核心观点与论证关系 | 关键页码与引文 |';
    const sep = '| --- | --- | --- | --- | --- | --- | --- | --- |';
    const body = rows.map((r) => {
      const refStr = r.refs.slice(0, 5).map((x) => x.label).join('；');
      const qt = r.quotes[0] ? '「' + r.quotes[0].slice(0, 60) + (r.quotes[0].length > 60 ? '…' : '') + '」' : '';
      return '| ' + [esc(r.year), esc(r.author), esc(r.title), esc([r.level, r.kind].filter(Boolean).join('·')), r.inPaper ? '正文已引' : '尚未引入', esc(STANCE_LABEL[r.stance] || '未标'), esc(r.point || r.claims[0]?.text || ''), esc([refStr, qt].filter(Boolean).join(' '))].join(' | ') + ' |';
    });
    const secName = sec && s.sections?.[sec - 1] ? ' · ' + s.sections[sec - 1] : '';
    return `## 文献综述对比矩阵：${s.title}${secName}\n\n${[head, sep, ...body].join('\n')}\n`;
  }

  function downloadCsv(s, sec, rows) {
    const q = (x) => '"' + String(x || '').replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
    const lines = [
      ['年份', '作者', '题名', '来源/出版社', '级别', '类型', '正文引用状态', '立场', '核心观点/与本论点关系', '所用史料/备注', '关联论点数', '关键页码', '代表引文'].map(q).join(','),
      ...rows.map((r) => [
        r.year,
        r.author,
        r.title,
        r.source,
        r.level,
        r.kind,
        r.inPaper ? '正文已引' : '尚未引入',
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
    let filterPaper = 'all';
    let searchKw = pendingMatrixQuery || '';
    const linkedBannerKw = pendingMatrixQuery || '';
    pendingMatrixQuery = '';
    let sortBy = 'year';

    const statsEl = h('span', { class: 'mx115-stat' });
    const tableBody = h('div', { class: 'mx115-body', role: 'rowgroup' });

    const visibleRows = () => {
      const kw = norm(searchKw);
      const list = rows.filter((r) => {
        if (filterLevel !== 'all' && r.level !== filterLevel) return false;
        if (filterStance !== 'all' && r.stance !== filterStance) return false;
        if (filterPaper === 'cited' && !r.inPaper) return false;
        if (filterPaper === 'uncited' && r.inPaper) return false;
        if (kw) {
          const hay = norm([r.title, r.subtitle, r.author, r.year, r.point, r.materials, r.quotes.join(' '), r.claims.map((c) => c.text).join(' ')].join(' '));
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
      if (sortBy === 'year') list.sort((a, b) => a.yearNum - b.yearNum || a.author.localeCompare(b.author, 'zh-CN'));
      else if (sortBy === 'author') list.sort((a, b) => a.author.localeCompare(b.author, 'zh-CN') || a.yearNum - b.yearNum);
      else if (sortBy === 'claims') list.sort((a, b) => b.claimCount - a.claimCount || a.yearNum - b.yearNum);
      else if (sortBy === 'paper') list.sort((a, b) => Number(b.inPaper) - Number(a.inPaper) || a.yearNum - b.yearNum);
      return list;
    };

    const drawStats = (shown) => {
      const cFirst = rows.filter((r) => r.level === '一手').length;
      const cSecond = rows.filter((r) => r.level === '二手').length;
      const cCited = rows.filter((r) => r.inPaper).length;
      const cMarked = rows.filter((r) => r.stance).length;
      const cPoint = rows.filter((r) => (r.point || '').trim()).length;
      statsEl.textContent = `显示 ${shown} / ${rows.length} 份　·　一手 ${cFirst} / 二手 ${cSecond}　·　正文已引 ${cCited}　·　已标立场 ${cMarked}　·　已写观点 ${cPoint}`;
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

        const paperEl = r.inPaper
          ? h('a', { class: 'mx115-paper is-cited', href: r.paperHits[0].href, title: '已在论文正文引用：' + r.paperHits.map((x) => x.title).join('、') }, '正文已引')
          : h('small', { class: 'mx115-paper is-uncited', title: '当前扫描的论文正文暂未检测到此文献' }, '尚未引入');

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
          h('div', { class: 'mx115-c-stance', role: 'cell' }, stanceSel, paperEl, claimEl),
          h('div', { class: 'mx115-c-point', role: 'cell' }, pointEd, matEd),
          h('div', { class: 'mx115-c-ev', role: 'cell' }, refChips, quoteEl)
        );
      }));
    };

    const searchInput = h('input', {
      type: 'search',
      class: 'mx115-search',
      value: searchKw,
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

    const paperFilter = h('select', {
      class: 'mx115-sel',
      'aria-label': '按正文引用状态筛选',
      onchange: () => { filterPaper = paperFilter.value; renderRows(); },
    }, [['all', '全部引用状态'], ['cited', '仅正文已引'], ['uncited', '仅尚未引入']].map(([k, lbl]) => h('option', { value: k }, lbl)));

    const stanceFilter = h('select', {
      class: 'mx115-sel',
      'aria-label': '按立场筛选',
      onchange: () => { filterStance = stanceFilter.value; renderRows(); },
    }, h('option', { value: 'all' }, '全部立场'), STANCES.map(([k, lbl]) => h('option', { value: k }, lbl)));

    const sortSel = h('select', {
      class: 'mx115-sel',
      'aria-label': '排序方式',
      onchange: () => { sortBy = sortSel.value; renderRows(); },
    }, [['year', '按年份排序'], ['paper', '按正文已引优先'], ['author', '按作者排序'], ['claims', '按支撑论点数']].map(([k, lbl]) => h('option', { value: k }, lbl)));

    const actions = h('div', { class: 'mx115-acts' },
      btn('关系图', () => { location.hash = '#/chapters?tool=graph'; }, { class: 'ch-edit' }),
      btn('全稿巡检', () => { location.hash = '#/chapters?tool=audit'; }, { class: 'ch-edit' }),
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
      h('div', { class: 'mx115-bar-l' }, levelSel, paperFilter, stanceFilter, sortSel, searchInput),
      actions
    );

    const linkedBar = linkedBannerKw ? h('p', { class: 'mx115-linked' },
      `已按关系图节点「${linkedBannerKw}」自动筛选综述矩阵`,
      btn('清除筛选', () => {
        searchKw = '';
        searchInput.value = '';
        linkedBar.remove();
        renderRows();
      }, { class: 'mx115-clear' })
    ) : null;

    const thead = h('div', { class: 'mx115-row mx115-th', role: 'row' },
      ['文献 / 作者 / 年份', '立场与引用', '核心观点 / 所用史料（可直接编辑，失焦自动保存）', '页码与代表引文'].map((t) => h('span', { role: 'columnheader' }, t))
    );

    renderRows();
    wrap.append(toolbar, linkedBar, h('p', { class: 'mx115-stat-line' }, statsEl), h('div', { class: 'mx115-table', role: 'table' }, thead, tableBody));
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

      const openInMatrix = () => {
        const chs = chapterList() || [];
        const q = n.cat === 'doc' ? (n.fullTitle || n.label) : n.label;
        const qNorm = norm(q);
        const relDocIds = new Set(
          (n.cat === 'doc' ? [n.id.slice(2)] : (n.refs || []).map((r) => r.docId)).filter(Boolean)
        );
        let bestCh = chs[0]?.id || '';
        let bestScore = -1;
        for (const ch of chs) {
          const cd = chapterData(ch.id);
          let score = 0;
          for (const c of cd.cards || []) {
            if (relDocIds.has(c.doc)) score += 3;
            const hay = norm([c.title, c.text, c.quote, c.excerpt].filter(Boolean).join(' '));
            if (qNorm && hay.includes(qNorm)) score += 2;
          }
          if (qNorm && norm(cd.text || '').includes(qNorm)) score += 1;
          if (score > bestScore) { bestScore = score; bestCh = ch.id; }
        }
        pendingMatrixQuery = q;
        if (saveDevice) saveDevice('thesis:chapterMode2', 'matrix');
        location.hash = '#/chapters' + (bestCh ? '?id=' + encodeURIComponent(bestCh) : '');
      };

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
          h('div', { class: 'gp115-dacts' },
            n.docHref ? link('打开原书 ↗', n.docHref, 'gp115-open') : null,
            btn('在综述矩阵中查看 →', openInMatrix, { class: 'gp115-open-btn' })
          ),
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
        btn('全稿巡检', () => { location.hash = '#/chapters?tool=audit'; }, { class: 'ch-edit' }),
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

  /* ==================== 全稿译名与术语一致性巡检 ==================== */
  const GENERIC_SKIP = new Set(['医生', '神父', '修道院长', '丑角', '情节剧', '说话者', '咏叹调', '宣叙调', '序曲', '歌剧']);
  const escRe = (s) => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function makeSnippet(text, idx, len) {
    const start = Math.max(0, idx - 24);
    const end = Math.min(text.length, idx + len + 34);
    return {
      pre: (start > 0 ? '…' : '') + text.slice(start, idx),
      hit: text.slice(idx, idx + len),
      post: text.slice(idx + len, end) + (end < text.length ? '…' : ''),
    };
  }

  function replaceTextInHtmlSafely(html, fromStr, toStr) {
    if (!fromStr || fromStr === toStr) return { html, count: 0 };
    const doc = new DOMParser().parseFromString('<div id="__au115">' + String(html || '') + '</div>', 'text/html');
    const root = doc.getElementById('__au115');
    if (!root) return { html, count: 0 };
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      const pTag = n.parentElement?.tagName;
      if (pTag === 'SCRIPT' || pTag === 'STYLE') continue;
      if (n.nodeValue && n.nodeValue.includes(fromStr)) nodes.push(n);
    }
    let count = 0;
    for (const tn of nodes) {
      const parts = tn.nodeValue.split(fromStr);
      count += parts.length - 1;
      tn.nodeValue = parts.join(toStr);
    }
    return { html: root.innerHTML, count };
  }

  function collectAuditDocs() {
    const out = [];
    for (const p of collectPaperCorpus()) {
      if (!p.plain.trim()) continue;
      out.push({
        uid: 'paper:' + p.id,
        kind: 'paper',
        kindLabel: '论文正文',
        title: p.title,
        text: p.plain,
        href: p.href,
        paperKey: p.key,
      });
    }
    for (const ch of chapterList() || []) {
      const cd = chapterData(ch.id);
      if (cd?.text && cd.text.trim()) {
        out.push({
          uid: 'ch:' + ch.id + ':0',
          kind: 'chapter',
          kindLabel: '章节笔记',
          title: ch.title + '（全章笔记）',
          text: String(cd.text),
          href: '#/chapters?id=' + encodeURIComponent(ch.id) + '&edit=1',
          chId: ch.id,
          sec: 0,
        });
      }
      for (const [sk, val] of Object.entries(cd?.sections || {})) {
        if (!val || !String(val).trim()) continue;
        const secIdx = +sk || 0;
        const secTitle = ch.sections?.[secIdx - 1] || ('第 ' + sk + ' 节');
        out.push({
          uid: 'ch:' + ch.id + ':' + sk,
          kind: 'chapter',
          kindLabel: '章节笔记',
          title: ch.title + ' · ' + secTitle,
          text: String(val),
          href: '#/chapters?id=' + encodeURIComponent(ch.id) + (secIdx ? '&s=' + secIdx : '') + '&edit=1',
          chId: ch.id,
          sec: secIdx,
        });
      }
    }
    return out;
  }

  function runAudit(docs, names) {
    const issues = [];
    // Prepare term entries
    const termRules = [];
    for (const nm of names) {
      const zhArr = (Array.isArray(nm.zh) ? nm.zh : [String(nm.zh || '')]).map((x) => String(x || '').trim()).filter(Boolean);
      if (zhArr.length < 2) continue;
      const canon = zhArr[0];
      const alts = [...new Set(zhArr.slice(1))].filter((a) => a.length >= 2 && a !== canon && !GENERIC_SKIP.has(a)).sort((a, b) => b.length - a.length);
      if (!alts.length) continue;
      termRules.push({ id: nm.id, canon, alts, orig: nm.orig || '', note: nm.note || '', kind: nm.kind || '' });
    }

    const dupRe = /(?:的的|了了|在在|是是|和和|与与|地地|得得|把把|被被|关于关于|以及以及|但是但是|因为因为|所以所以|而且而且|通过通过)/g;
    const puncRe = /([\u4e00-\u9fff][,:;?!]|[（《“][^\n）》《”]{1,80}[\)\]])|([\u4e00-\u9fff][ \t]{2,}[\u4e00-\u9fff])/g;
    const citeRe = /(?:【[^】]*待核[^】]*】|【[^】]*待补[^】]*】|第\s*页|pp?\.\s*\?|TODO|XXX|\?\?)/gi;

    for (const doc of docs) {
      const txt = doc.text;

      // 1) Term consistency & non-preferred variants
      for (const rule of termRules) {
        const hasCanon = txt.includes(rule.canon);
        let masked = txt.split(rule.canon).join('\u0000'.repeat(rule.canon.length));
        for (const alt of rule.alts) {
          let pos = masked.indexOf(alt);
          if (pos < 0) continue;
          let count = 0;
          const firstPos = pos;
          while (pos >= 0) {
            count++;
            pos = masked.indexOf(alt, pos + alt.length);
          }
          masked = masked.split(alt).join('\u0000'.repeat(alt.length));
          issues.push({
            id: `term:${doc.uid}:${rule.id}:${alt}`,
            cat: 'term',
            sev: hasCanon ? 'high' : 'warn',
            doc,
            title: hasCanon
              ? `同篇混用译名：「${alt}」与首推「${rule.canon}」并存（${count} 处）`
              : `非首选异译：「${alt}」→ 建议统一为「${rule.canon}」（${count} 处）`,
            detail: [rule.orig ? '原名：' + rule.orig : '', rule.note || ''].filter(Boolean).join('　·　'),
            snippet: makeSnippet(txt, firstPos, alt.length),
            fix: { from: alt, to: rule.canon, count },
          });
        }
      }

      // 2) Mixed CJK/ASCII punctuation & redundant spaces
      let puncHits = 0;
      puncRe.lastIndex = 0;
      let m;
      while ((m = puncRe.exec(txt)) && puncHits < 12) {
        const around = txt.slice(Math.max(0, m.index - 10), Math.min(txt.length, m.index + 24));
        if (/https?:\/\/|doi:|ISBN|ISSN/i.test(around)) continue;
        puncHits++;
        const isSpace = !!m[2];
        issues.push({
          id: `punc:${doc.uid}:${m.index}`,
          cat: 'punc',
          sev: 'warn',
          doc,
          title: isSpace ? '中文之间存在连续多余空格' : `中英文标点混用（${m[0].trim()}）`,
          detail: isSpace ? '建议删去中文字符间的连续空格。' : '中文行文中建议统一使用全角中文标点。',
          snippet: makeSnippet(txt, m.index, m[0].length),
        });
      }

      // Unbalanced guillemets / quotes per document
      const lBook = (txt.match(/《/g) || []).length;
      const rBook = (txt.match(/》/g) || []).length;
      if (lBook !== rBook) {
        issues.push({
          id: `punc-book:${doc.uid}`,
          cat: 'punc',
          sev: 'high',
          doc,
          title: `书名号未成对：《 出现 ${lBook} 次，》 出现 ${rBook} 次`,
          detail: '交稿前请核查漏掉或多余的书名号。',
          snippet: null,
        });
      }
      const lQ = (txt.match(/“/g) || []).length;
      const rQ = (txt.match(/”/g) || []).length;
      if (lQ !== rQ) {
        issues.push({
          id: `punc-quote:${doc.uid}`,
          cat: 'punc',
          sev: 'high',
          doc,
          title: `中文双引号未成对：“ 出现 ${lQ} 次，” 出现 ${rQ} 次`,
          detail: '交稿前请核查漏闭合的中文双引号。',
          snippet: null,
        });
      }

      // 3) Duplicate words / typo
      let dupHits = 0;
      dupRe.lastIndex = 0;
      while ((m = dupRe.exec(txt)) && dupHits < 10) {
        dupHits++;
        issues.push({
          id: `dup:${doc.uid}:${m.index}`,
          cat: 'dup',
          sev: 'warn',
          doc,
          title: `疑似重复字词：「${m[0]}」`,
          detail: '请检查是否为打字或删改残留的重复字。',
          snippet: makeSnippet(txt, m.index, m[0].length),
        });
      }

      // 4) Pending citations / missing page numbers
      let citeHits = 0;
      citeRe.lastIndex = 0;
      while ((m = citeRe.exec(txt)) && citeHits < 12) {
        citeHits++;
        issues.push({
          id: `cite:${doc.uid}:${m.index}`,
          cat: 'cite',
          sev: 'high',
          doc,
          title: `待核引文或空页码占位：「${m[0]}」`,
          detail: '请补全出版年或具体页码后再定稿。',
          snippet: makeSnippet(txt, m.index, m[0].length),
        });
      }
    }

    const sevOrd = { high: 0, warn: 1 };
    const catOrd = { term: 0, cite: 1, punc: 2, dup: 3 };
    issues.sort((a, b) => (sevOrd[a.sev] - sevOrd[b.sev]) || (catOrd[a.cat] - catOrd[b.cat]));
    return issues;
  }

  function applyTermFix(doc, fromStr, toStr) {
    if (doc.kind === 'paper') {
      const cur = read(doc.paperKey, null);
      if (!cur?.html) return null;
      const { html, count } = replaceTextInHtmlSafely(cur.html, fromStr, toStr);
      if (!count) return null;
      const prev = { ...cur };
      if (!save(doc.paperKey, { ...cur, html, updated: Date.now() })) return null;
      return {
        count,
        undo: () => save(doc.paperKey, prev),
      };
    }
    if (doc.kind === 'chapter') {
      const cd = chapterData(doc.chId);
      if (!cd) return null;
      const prevText = doc.sec ? String(cd.sections?.[doc.sec] || '') : String(cd.text || '');
      if (!prevText.includes(fromStr)) return null;
      const parts = prevText.split(fromStr);
      const count = parts.length - 1;
      const nextText = parts.join(toStr);
      const nextCd = { ...cd, sections: { ...(cd.sections || {}) } };
      if (doc.sec) nextCd.sections[doc.sec] = nextText;
      else nextCd.text = nextText;
      const ok = saveChapter ? saveChapter(doc.chId, nextCd) : save('thesis:v1:chapter:' + doc.chId, { ...nextCd, updated: Date.now() });
      if (!ok) return null;
      return {
        count,
        undo: () => {
          const back = { ...nextCd, sections: { ...(nextCd.sections || {}) } };
          if (doc.sec) back.sections[doc.sec] = prevText;
          else back.text = prevText;
          return saveChapter ? saveChapter(doc.chId, back) : save('thesis:v1:chapter:' + doc.chId, { ...back, updated: Date.now() });
        },
      };
    }
    return null;
  }

  function auditView() {
    const wrap = h('main', { class: 'ch-main ch-clean-main au115' });
    let filterCat = 'all';
    let filterDoc = 'all';
    let kw = '';

    const CAT_LABELS = {
      all: '全部问题',
      term: '译名与术语',
      cite: '待核引文',
      punc: '标点与空格',
      dup: '重复字词',
    };

    const draw = () => {
      const d107 = desk() || {};
      const names = layered(NAMES_KEY, d107.names);
      const docs = collectAuditDocs();
      const allIssues = runAudit(docs, names);

      const counts = {
        all: allIssues.length,
        term: allIssues.filter((x) => x.cat === 'term').length,
        cite: allIssues.filter((x) => x.cat === 'cite').length,
        punc: allIssues.filter((x) => x.cat === 'punc').length,
        dup: allIssues.filter((x) => x.cat === 'dup').length,
      };

      const filtered = allIssues.filter((x) => {
        if (filterCat !== 'all' && x.cat !== filterCat) return false;
        if (filterDoc !== 'all' && x.doc.uid !== filterDoc) return false;
        if (kw) {
          const q = norm(kw);
          const hay = norm([x.title, x.detail, x.doc.title, x.snippet ? x.snippet.pre + x.snippet.hit + x.snippet.post : ''].join(' '));
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const fixableTerms = filtered.filter((x) => x.cat === 'term' && x.fix);

      const copyReport = async () => {
        const lines = [
          `# 全稿译名与术语一致性巡检报告`,
          '',
          `- 扫描稿件：${docs.length} 篇（论文正文 ${docs.filter((d) => d.kind === 'paper').length} 篇，章节笔记 ${docs.filter((d) => d.kind === 'chapter').length} 份）`,
          `- 核对译名库：${names.length} 条`,
          `- 发现问题：${filtered.length} 项（译名 ${counts.term} · 待核引文 ${counts.cite} · 标点空格 ${counts.punc} · 重复字词 ${counts.dup}）`,
          '',
          ...filtered.map((x, i) => `${i + 1}. [${CAT_LABELS[x.cat]}] **${x.doc.title}** — ${x.title}${x.snippet ? `（…${x.snippet.pre}【${x.snippet.hit}】${x.snippet.post}…）` : ''}`),
        ];
        try {
          await navigator.clipboard.writeText(lines.join('\n'));
          message('已复制 Markdown 巡检报告。');
        } catch {
          message('复制失败，请检查剪贴板权限。');
        }
      };

      const fixAllTerms = () => {
        if (!fixableTerms.length) return;
        const undos = [];
        let total = 0;
        for (const it of fixableTerms) {
          const res = applyTermFix(it.doc, it.fix.from, it.fix.to);
          if (res) { total += res.count; undos.push(res.undo); }
        }
        if (total > 0) {
          lastAuditUndo = {
            label: `批量统一 ${total} 处译名`,
            run: () => { for (let i = undos.length - 1; i >= 0; i--) undos[i](); },
          };
          message(`已将 ${total} 处非首选异译统一为译名表首推写法，并自动保存。`);
          draw();
        }
      };

      const head = h('div', { class: 'ch-heading' },
        h('h1', {}, '全稿译名与术语一致性巡检'),
        h('div', { class: 'ch-head-r' },
          lastAuditUndo ? btn(`撤销（${lastAuditUndo.label}）`, () => {
            const u = lastAuditUndo;
            lastAuditUndo = null;
            u.run();
            message('已撤销上次译名替换。');
            draw();
          }, { class: 'ch-edit au115-undo' }) : null,
          fixableTerms.length ? btn(`一键统一当前 ${fixableTerms.length} 项译名`, fixAllTerms, { class: 'ch-edit au115-fixall' }) : null,
          btn('译名表', () => { location.hash = '#/chapters?tool=names'; }, { class: 'ch-edit' }),
          btn('复制报告', copyReport, { class: 'ch-edit' })
        )
      );

      const summary = h('div', { class: 'au115-sum' },
        Object.entries(CAT_LABELS).map(([k, lbl]) =>
          h('button', {
            type: 'button',
            class: 'au115-kpi' + (filterCat === k ? ' is-on' : ''),
            'data-cat': k,
            'aria-pressed': String(filterCat === k),
            onclick: () => { filterCat = k; draw(); },
          }, h('b', {}, String(counts[k])), h('span', {}, lbl))
        )
      );

      const docSel = h('select', {
        class: 'mx115-sel',
        'aria-label': '按稿件筛选',
        onchange: () => { filterDoc = docSel.value; draw(); },
      },
        h('option', { value: 'all', selected: filterDoc === 'all' }, `全部稿件 (${docs.length})`),
        docs.map((d) => h('option', { value: d.uid, selected: filterDoc === d.uid }, `${d.kindLabel} · ${d.title}`))
      );

      const searchEl = h('input', {
        type: 'search',
        class: 'mx115-search',
        value: kw,
        placeholder: '搜译名、问题或片段…',
        'aria-label': '筛选巡检问题',
        oninput: () => { kw = searchEl.value.trim(); draw(); },
      });

      const bar = h('div', { class: 'au115-bar' },
        h('div', { class: 'au115-bar-l' }, docSel, searchEl),
        h('span', { class: 'mx115-stat' }, `已核对 ${names.length} 条标准译名 · ${docs.length} 份文稿`)
      );

      const listEl = h('div', { class: 'au115-list' });
      if (!docs.length) {
        listEl.append(h('p', { class: 'ch-none' }, '当前还没有可巡检的论文正文或章节笔记。请先在「我的论文」或「论文章节」中写作或同步数据。'));
      } else if (!filtered.length) {
        listEl.append(h('p', { class: 'ch-none au115-clean' }, '未检出符合当前条件的问题，文稿译名与格式保持一致。'));
      } else {
        for (const it of filtered) {
          const fixBtn = it.fix ? btn(`统一为「${it.fix.to}」`, () => {
            const res = applyTermFix(it.doc, it.fix.from, it.fix.to);
            if (res) {
              lastAuditUndo = {
                label: `「${it.fix.from}」→「${it.fix.to}」(${res.count} 处)`,
                run: res.undo,
              };
              message(`已将 ${res.count} 处「${it.fix.from}」统一为「${it.fix.to}」。`);
              draw();
            }
          }, { class: 'au115-fix' }) : null;

          listEl.append(
            h('article', { class: 'au115-item', 'data-sev': it.sev, 'data-cat': it.cat },
              h('header', {},
                h('span', { class: 'au115-cat' }, CAT_LABELS[it.cat]),
                h('a', { class: 'au115-doc', href: it.doc.href }, `${it.doc.kindLabel} · ${it.doc.title}`),
                h('div', { class: 'au115-iacts' }, fixBtn, h('a', { class: 'au115-go', href: it.doc.href }, '打开稿件 ↗'))
              ),
              h('h3', {}, it.title),
              it.snippet ? h('p', { class: 'au115-snip' }, it.snippet.pre, h('mark', {}, it.snippet.hit), it.snippet.post) : null,
              it.detail ? h('small', {}, it.detail) : null
            )
          );
        }
      }

      wrap.replaceChildren(head, summary, bar, listEl);
    };

    draw();
    return wrap;
  }

  /* ==================== 写作体检与缺口诊断总览 ==================== */
  function countWords(text) {
    const s = String(text || '');
    const cjk = (s.match(/[\u3400-\u9fff]/g) || []).length;
    const latin = (s.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
    return { cjk, latin, total: cjk + latin };
  }

  function healthView(outlineData) {
    const wrap = h('main', { class: 'ch-main ch-clean-main hl115' });
    const papers = collectPaperCorpus();
    const chs = chapterList() || [];
    const d107 = desk() || {};
    const names = layered(NAMES_KEY, d107.names);
    const auditDocs = collectAuditDocs();
    const auditIssues = runAudit(auditDocs, names);
    const allClaims = getAllClaims(outlineData);
    const savedMatrix = read(MATRIX_KEY, {}) || {};
    const readSet = outlineData?.read ? new Set(outlineData.read) : null;

    // Paper word counts
    const paperStats = papers.map((p) => {
      const w = countWords(p.plain);
      const upd = p.raw?.updated ? new Date(+p.raw.updated) : null;
      const updStr = upd && !isNaN(upd) ? `${upd.getFullYear()}-${String(upd.getMonth() + 1).padStart(2, '0')}-${String(upd.getDate()).padStart(2, '0')}` : '';
      return { ...p, ...w, updStr };
    });
    const totalPaperWords = paperStats.reduce((a, b) => a + b.total, 0);

    // Chapter balance & gaps
    const chRows = [];
    const emptySections = [];
    const uncitedKeyDocs = new Map();
    const allDocSet = new Set();
    const citedDocSet = new Set();
    let totalFirst = 0;
    let totalSecond = 0;
    let totalStanceMarked = 0;

    for (const ch of chs) {
      const cd = chapterData(ch.id);
      const cards = (cd.cards || []).filter((c) => !readSet || visible(c));
      const docIds = [...new Set(cards.map((c) => c.doc))];
      let citedInCh = 0;
      let firstInCh = 0;
      let secondInCh = 0;
      let stanceInCh = 0;

      for (const did of docIds) {
        allDocSet.add(did);
        const d = byId(did);
        if (d?.level === '一手') { firstInCh++; totalFirst++; }
        else if (d?.level === '二手') { secondInCh++; totalSecond++; }
        const hits = detectPaperCitations(did, d, papers);
        if (hits.length) {
          citedInCh++;
          citedDocSet.add(did);
        } else if (d) {
          const cardCount = cards.filter((c) => c.doc === did).length;
          const hasNote = cards.some((c) => c.doc === did && (plain19(c.text || '').trim() || quoteText(c).trim()));
          if ((d.level === '一手' || hasNote || cardCount >= 2) && !uncitedKeyDocs.has(did)) {
            const firstCard = cards.find((c) => c.doc === did);
            uncitedKeyDocs.set(did, {
              docId: did,
              title: d.title || did,
              author: d.author || '',
              year: d.year || '',
              level: d.level || '',
              chTitle: ch.title,
              chId: ch.id,
              cardCount,
              hasNote,
              href: slug(did, { v: (firstCard?.v || 0) + 1, p: firstCard?.p || 1, ch: ch.id }),
            });
          }
        }
        const mRec = savedMatrix[ch.id + '::' + did] || savedMatrix[did];
        if (mRec?.stance) { stanceInCh++; totalStanceMarked++; }
      }

      const chClaims = allClaims.filter((c) => c.cid === ch.id);
      const noteText = [cd.text || '', ...Object.values(cd.sections || {})].join('\n');
      const noteWords = countWords(noteText).total;

      chRows.push({
        id: ch.id,
        title: ch.title,
        docCount: docIds.length,
        firstCount: firstInCh,
        secondCount: secondInCh,
        citedCount: citedInCh,
        claimCount: chClaims.length,
        stanceCount: stanceInCh,
        noteWords,
        sections: ch.sections || [],
      });

      // Check empty sections
      (ch.sections || []).forEach((secName, idx) => {
        const sNum = idx + 1;
        const sCards = cards.filter((c) => (+c.section || 0) === sNum);
        const sClaims = chClaims.filter((c) => c.sk === sNum);
        if (sCards.length === 0 || sClaims.length === 0) {
          emptySections.push({
            chId: ch.id,
            chTitle: ch.title,
            sec: sNum,
            secName,
            cards: sCards.length,
            claims: sClaims.length,
            href: '#/chapters?id=' + encodeURIComponent(ch.id) + '&s=' + sNum,
          });
        }
      });
    }

    const totalDocs = allDocSet.size;
    const totalCited = citedDocSet.size;
    const citeRate = totalDocs ? Math.round((totalCited / totalDocs) * 100) : 0;
    const termCount = auditIssues.filter((x) => x.cat === 'term').length;
    const citePendingCount = auditIssues.filter((x) => x.cat === 'cite').length;
    const puncDupCount = auditIssues.filter((x) => x.cat === 'punc' || x.cat === 'dup').length;
    const maxChDocs = Math.max(1, ...chRows.map((x) => x.docCount));
    const uncitedList = [...uncitedKeyDocs.values()].sort((a, b) => Number(b.level === '一手') - Number(a.level === '一手') || b.cardCount - a.cardCount);

    const buildAdvisorReport = () => {
      const today = new Date();
      const ds = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      const lines = [
        `# 硕士论文写作进度与文献体检摘要（${ds}）`,
        '',
        '## 一、整体概览',
        `- 论文正文：${paperStats.length} 篇，累计约 **${totalPaperWords.toLocaleString()}** 字/词`,
        `- 章节归档文献：**${totalDocs}** 份（一手 ${totalFirst} / 二手 ${totalSecond}），正文已引用 **${totalCited}** 份（引用覆盖率 ${citeRate}%）`,
        `- 论点证据链：**${allClaims.length}** 条；综述矩阵已标立场：**${totalStanceMarked}** 份`,
        `- 全稿一致性巡检：译名待统一 ${termCount} 处，待核引文/空页码 ${citePendingCount} 处，标点与重复词 ${puncDupCount} 处`,
        '',
        '## 二、各章文献与写作均衡度',
        '| 章节 | 归入文献 | 一手/二手 | 正文已引 | 支撑论点 | 章节笔记字数 |',
        '| --- | ---: | :---: | ---: | ---: | ---: |',
        ...chRows.map((r) => `| ${r.title} | ${r.docCount} | ${r.firstCount}/${r.secondCount} | ${r.citedCount} | ${r.claimCount} | ${r.noteWords} |`),
      ];
      if (emptySections.length) {
        lines.push('', '## 三、待补强小节（缺文献或缺论点）');
        for (const es of emptySections.slice(0, 12)) {
          lines.push(`- ${es.chTitle} · ${es.secName}（文献 ${es.cards} 份，论点 ${es.claims} 条）`);
        }
      }
      if (uncitedList.length) {
        lines.push('', '## 四、已做笔记但正文尚未引入的重点文献（前 10 份）');
        for (const u of uncitedList.slice(0, 10)) {
          lines.push(`- ${u.title}${u.author ? '（' + u.author + (u.year ? ', ' + u.year : '') + '）' : ''} [${u.level || '文献'} · 归属 ${u.chTitle}]`);
        }
      }
      return lines.join('\n') + '\n';
    };

    const openChapterMatrix = (chId) => {
      if (saveDevice) saveDevice('thesis:chapterMode2', 'matrix');
      location.hash = '#/chapters?id=' + encodeURIComponent(chId);
    };

    const head = h('div', { class: 'ch-heading' },
      h('h1', {}, '写作体检与缺口诊断'),
      h('div', { class: 'ch-head-r' },
        btn('全稿巡检', () => { location.hash = '#/chapters?tool=audit'; }, { class: 'ch-edit' }),
        btn('关系图', () => { location.hash = '#/chapters?tool=graph'; }, { class: 'ch-edit' }),
        btn('复制导师汇报摘要', async () => {
          try {
            await navigator.clipboard.writeText(buildAdvisorReport());
            message('已复制 Markdown 导师汇报进度摘要。');
          } catch {
            message('复制失败，请检查浏览器剪贴板权限。');
          }
        }, { class: 'ch-edit au115-fixall' })
      )
    );

    const kpis = h('div', { class: 'hl115-kpis' },
      h('div', { class: 'hl115-kpi' }, h('b', {}, totalPaperWords.toLocaleString()), h('span', {}, `正文总字数（${paperStats.length} 篇）`)),
      h('div', { class: 'hl115-kpi' }, h('b', {}, `${totalCited}/${totalDocs}`), h('span', {}, `文献正文已引（${citeRate}%）`)),
      h('div', { class: 'hl115-kpi' }, h('b', {}, String(allClaims.length)), h('span', {}, '已建论点证据')),
      h('div', { class: 'hl115-kpi' + (auditIssues.length ? ' is-warn' : ' is-ok') },
        h('b', {}, String(auditIssues.length)),
        h('a', { href: '#/chapters?tool=audit' }, `待修巡检项（译名 ${termCount} · 引文 ${citePendingCount}）`)
      )
    );

    // Paper list section
    const paperSec = h('section', { class: 'hl115-sec' },
      h('h2', {}, '论文正文实时字数'),
      paperStats.length
        ? h('div', { class: 'hl115-papers' },
          paperStats.map((p) =>
            h('a', { class: 'hl115-prow', href: p.href },
              h('b', {}, p.title),
              h('span', {}, `中文 ${p.cjk.toLocaleString()} 字 · 英文 ${p.latin.toLocaleString()} 词`),
              p.updStr ? h('small', {}, '更新于 ' + p.updStr) : null
            )
          )
        )
        : h('p', { class: 'ch-none' }, '当前设备尚未同步论文正文，登录后在「我的论文」同步即可自动统计。')
    );

    // Chapter balance bars
    const balanceSec = h('section', { class: 'hl115-sec' },
      h('h2', {}, '各章文献与论点均衡度', h('small', {}, '点章节名直达综述矩阵')),
      chRows.length
        ? h('div', { class: 'hl115-bars' },
          chRows.map((r) => {
            const pctAll = Math.round((r.docCount / maxChDocs) * 100);
            const pctCited = r.docCount ? Math.round((r.citedCount / maxChDocs) * 100) : 0;
            return h('div', { class: 'hl115-brow' },
              btn(r.title, () => openChapterMatrix(r.id), { class: 'hl115-btitle' }),
              h('div', { class: 'hl115-track', title: `归入 ${r.docCount} 份，正文已引 ${r.citedCount} 份` },
                h('i', { class: 'hl115-fill', style: `width:${pctAll}%` }),
                h('i', { class: 'hl115-fill is-cited', style: `width:${pctCited}%` })
              ),
              h('span', { class: 'hl115-bmeta' }, `文献 ${r.docCount}（已引 ${r.citedCount}） · 论点 ${r.claimCount} · 笔记 ${r.noteWords} 字`)
            );
          })
        )
        : h('p', { class: 'ch-none' }, '暂无章节数据。')
    );

    // Gap panels (2 columns)
    const gapSections = h('section', { class: 'hl115-sec' },
      h('h2', {}, `缺口小节（${emptySections.length}）`, h('small', {}, '零文献或零论点支撑的小节')),
      emptySections.length
        ? h('ul', { class: 'hl115-list' },
          emptySections.slice(0, 16).map((es) =>
            h('li', {},
              h('a', { href: es.href },
                h('b', {}, `${es.chTitle} · ${es.secName}`),
                h('span', { class: es.cards === 0 ? 'is-clay' : 'is-amber' },
                  es.cards === 0 && es.claims === 0 ? '缺文献、缺论点' : es.cards === 0 ? '缺文献' : '缺论点支撑'
                )
              )
            )
          )
        )
        : h('p', { class: 'ch-none au115-clean' }, '所有小节均有文献和论点覆盖。')
    );

    const uncitedSec = h('section', { class: 'hl115-sec' },
      h('h2', {}, `读过但正文未引的重点文献（${uncitedList.length}）`, h('small', {}, '一手史料或已记笔记的文献')),
      uncitedList.length
        ? h('ul', { class: 'hl115-list' },
          uncitedList.slice(0, 16).map((u) =>
            h('li', {},
              h('a', { href: u.href },
                h('b', {}, u.title),
                h('span', {}, [u.level, u.author, u.year, u.chTitle].filter(Boolean).join(' · '))
              )
            )
          )
        )
        : h('p', { class: 'ch-none au115-clean' }, '已标重点文献均已在论文正文中引用。')
    );

    wrap.append(head, kpis, paperSec, balanceSec, h('div', { class: 'hl115-grid' }, gapSections, uncitedSec));
    return wrap;
  }

  return {
    matrixView,
    auditView,
    healthView,
    tool: (name, outlineData) => (
      name === 'graph' ? graphView(outlineData)
      : name === 'audit' ? auditView()
      : name === 'health' ? healthView(outlineData)
      : null
    ),
  };
};
