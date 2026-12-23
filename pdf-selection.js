/* PDF.js 5.4 text selection. Native ranges stay in the browser. */
;(function () {
  'use strict';
  const views = new WeakMap();
  const turn = {
    0: '',
    90: 'rotate(90deg) translateY(-100%)',
    180: 'rotate(180deg) translate(-100%,-100%)',
    270: 'rotate(270deg) translateX(-100%)'
  };

  function clear(wrapper) {
    const view = views.get(wrapper);
    if (!view) return;
    views.delete(wrapper);
    clearTimeout(view.timer);
    view.observer?.disconnect();
    view.layer.remove();
    if (view.pending) view.job?.cancel();
  }

  function align(view, viewport) {
    const { canvas, layer } = view;
    const rotated = viewport.rotation % 180 !== 0;
    const w = rotated ? viewport.height : viewport.width;
    const h = rotated ? viewport.width : viewport.height;
    // Keep the PDF.js glyph metrics at the original render scale.
    // Scaling the entire layer avoids drift on resize and canvas downsampling.
    layer.style.width = w + 'px';
    layer.style.height = h + 'px';
    layer.style.setProperty('--total-scale-factor', w / viewport.rawDims.pageWidth);
    function fit() {
      const style = getComputedStyle(canvas);
      const width = parseFloat(style.width) || canvas.clientWidth;
      const height = parseFloat(style.height) || canvas.clientHeight;
      if (!width || !height || !viewport.width || !viewport.height) return;
      layer.style.left = canvas.offsetLeft + 'px';
      layer.style.top = canvas.offsetTop + 'px';
      layer.style.transform = 'scale(' + width / viewport.width + ',' +
        height / viewport.height + ') ' + turn[viewport.rotation];
    }
    fit();
    view.observer = new ResizeObserver(fit);
    view.observer.observe(canvas);
    view.observer.observe(layer.parentElement);
  }

  // On a Chinese desktop the default sans-serif can have very different
  // advances from a PDF's Latin fallback. Fit each run to its PDF advance.
  function calibrate(view, content, viewport) {
    const spans = view.job.textDivs;
    const runs = content.items.filter(item => typeof item.str === 'string');
    const fallback = {
      'sans-serif': 'Arial, sans-serif', serif: '"Times New Roman", serif',
      monospace: '"Courier New", monospace'
    };
    for (const span of spans) {
      const family = span.style.fontFamily;
      if (Object.hasOwn(fallback, family)) span.style.fontFamily = fallback[family];
    }
    const axis = viewport.rotation % 180 ? 'height' : 'width';
    const factor = view.canvas.getBoundingClientRect()[axis] / viewport.rawDims.pageWidth;
    if (!factor) return;
    const corrections = [];
    spans.forEach((span, i) => {
      const run = runs[i];
      if (!run?.width || !run.str.trim() || span.style.getPropertyValue('--rotate')) return;
      const width = span.getBoundingClientRect()[axis];
      if (!width) return;
      const adjustment = run.width * factor / width;
      if (Math.abs(adjustment - 1) < .0005) return;
      const scale = parseFloat(span.style.getPropertyValue('--scale-x')) || 1;
      corrections.push([span, adjustment * scale]);
    });
    for (const [span, scale] of corrections) span.style.setProperty('--scale-x', scale);
  }

  // Read text nodes only. A full span can otherwise produce both its own
  // bounding box and a second, slightly taller box for its text child.
  function extract(layer, range, canvas) {
    const area = canvas.getBoundingClientRect();
    if (!area.width || !area.height) return null;
    const pieces = [], rects = [];
    const nodeRange = document.createRange();
    const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let node, pendingBr = false, prevLine = null;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.tagName === 'BR' && range.intersectsNode(node)) pendingBr = true;
        continue;
      }
      if (!range.intersectsNode(node)) continue;
      const start = node === range.startContainer ? range.startOffset : 0;
      const end = node === range.endContainer ? range.endOffset : node.length;
      if (start >= end) continue;
      const text = node.data.slice(start, end);
      if (!text.trim()) {
        if (!pendingBr && pieces.length && !/\s$/.test(pieces.at(-1))) pieces.push(' ');
        continue;
      }
      nodeRange.setStart(node, start + text.length - text.trimStart().length);
      nodeRange.setEnd(node, start + text.trimEnd().length);
      const span = node.parentElement.getBoundingClientRect();
      let firstBox = null;
      for (const r of nodeRange.getClientRects()) {
        const left = Math.max(area.left, span.left, r.left);
        const right = Math.min(area.right, span.right, r.right);
        const top = Math.max(area.top, span.top, r.top);
        const bottom = Math.min(area.bottom, span.bottom, r.bottom);
        if (left >= right || top >= bottom) continue;
        if (!firstBox) firstBox = { left, top, right, bottom };
        const last = rects.at(-1);
        const tol = (bottom - top) * 0.15;
        if (last && Math.abs(last.top - top) < tol && Math.abs(last.bottom - bottom) < tol &&
            left <= last.right + tol * 2 && right >= last.left - tol * 2) {
          last.left = Math.min(last.left, left);
          last.right = Math.max(last.right, right);
          last.top = Math.min(last.top, top);
          last.bottom = Math.max(last.bottom, bottom);
        } else {
          rects.push({ left, top, right, bottom });
        }
      }
      const clean = text.replace(/[\r\n]+/g, ' ');
      if (pieces.length && (pendingBr || (prevLine && firstBox))) {
        const curBox = firstBox;
        if (prevLine && curBox) {
          const h1 = prevLine.bottom - prevLine.top, h2 = curBox.bottom - curBox.top;
          const lineH = Math.max(4, Math.min(h1, h2));
          const overlap = Math.min(curBox.bottom, prevLine.bottom) - Math.max(curBox.top, prevLine.top);
          const sameLine = overlap > lineH * 0.35 && curBox.left >= prevLine.left - 8;
          const lastStr = pieces.at(-1);
          if (sameLine) {
            if (!/\s$/.test(lastStr) && !/^\s/.test(clean) && !/^[.,;:!?)\]}"'’”]/.test(clean.trimStart())) {
              pieces.push(' ');
            }
          } else {
            const gap = curBox.top - prevLine.bottom;
            const avgH = Math.max(h1, h2);
            if (gap > avgH * 0.85) {
              pieces.push('\n\n');
            } else if (/[A-Za-zÀ-ÿ]-$/.test(lastStr) && !/--$/.test(lastStr) && /^[A-Za-zÀ-ÿ]/.test(clean.trimStart())) {
              pieces[pieces.length - 1] = lastStr.slice(0, -1);
            } else if (!/\s$/.test(lastStr) && !/^\s/.test(clean)) {
              const cjkEnd = /[\u4e00-\u9fff]$/.test(lastStr), cjkStart = /^[\u4e00-\u9fff]/.test(clean.trimStart());
              if (!(cjkEnd && cjkStart)) pieces.push(' ');
            }
          }
        } else if (pendingBr && !/\s$/.test(pieces.at(-1)) && !/^\s/.test(clean)) {
          pieces.push(' ');
        }
      }
      pendingBr = false;
      if (firstBox) prevLine = rects.at(-1) || firstBox;
      pieces.push(clean);
    }
    const quote = pieces.join('').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!quote || !rects.length) return null;
    const pct = ratio => Math.max(0, Math.min(1000000, Math.round(ratio * 1000000)));
    const boxes = rects.map(r => {
      const left = pct((r.left - area.left) / area.width);
      const top = pct((r.top - area.top) / area.height);
      return [left, top, pct((r.right - area.left) / area.width) - left,
        pct((r.bottom - area.top) / area.height) - top].map(n => n / 10000);
    }).filter(b => b[2] > 0 && b[3] > 0);
    if (!boxes.length) return null;
    const anchor = rects.find(r => r.bottom > 0 && r.top < innerHeight &&
      r.right > 0 && r.left < innerWidth) || rects[0];
    return { quote, boxes,
      x: Math.max(0, Math.min(innerWidth, (anchor.left + anchor.right) / 2)),
      y: Math.max(0, Math.min(innerHeight, anchor.top)) };
  }

  function activeView() {
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const node = selection.getRangeAt(0).commonAncestorContainer;
    const layer = (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)
      ?.closest('.pdfTextLayer');
    const wrapper = layer?.parentElement;
    if (!wrapper || wrapper.closest('.pdfBoxMode')) return null;
    const view = views.get(wrapper);
    return view?.layer === layer ? view : null;
  }

  let dragging = false;
  function schedule(delay) {
    const view = activeView();
    if (!view || dragging) return;
    clearTimeout(view.timer);
    view.timer = setTimeout(() => {
      if (dragging || activeView() !== view || !view.layer.isConnected) return;
      const result = extract(view.layer, window.getSelection().getRangeAt(0), view.canvas);
      if (!result) return;
      const key = JSON.stringify([result.quote, result.boxes]);
      if (view.lastKey === key) return;
      view.lastKey = key;
      view.select(result);
    }, delay);
  }
  // The document listeners do not retain page objects when the reader changes pages.
  document.addEventListener('pointerdown', event => {
    const wrapper = event.target.closest?.('.pdfTextLayer')?.parentElement;
    const view = wrapper && views.get(wrapper);
    dragging = !!view;
    if (view) view.lastKey = null;
  }, true);
  document.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    schedule(0);
  }, true);
  document.addEventListener('pointercancel', () => { dragging = false; }, true);
  window.addEventListener('blur', () => { dragging = false; });
  document.addEventListener('selectionchange', () => schedule(160));

  async function pdfSelection(lib, page, viewport, wrapper, select) {
    clear(wrapper);
    const canvas = wrapper.querySelector('canvas');
    if (!canvas || !lib?.TextLayer || typeof select !== 'function') return false;
    const layer = document.createElement('div');
    layer.className = 'pdfTextLayer';
    const view = { layer, canvas, select, pending: true };
    views.set(wrapper, view);
    try {
      const content = await page.getTextContent({ disableNormalization: true });
      if (views.get(wrapper) !== view) return false;
      if (!content.items.some(item => item.str?.trim())) {
        clear(wrapper);
        return false;
      }
      layer.lang = content.lang || '';
      wrapper.append(layer);
      view.job = new lib.TextLayer({ textContentSource: content, container: layer, viewport });
      align(view, viewport);
      await view.job.render();
      view.pending = false;
      if (views.get(wrapper) !== view) return false;
      calibrate(view, content, viewport);
      view.job = null;
      return views.get(wrapper) === view;
    } catch (error) {
      if (views.get(wrapper) !== view) return false;
      view.pending = false;
      clear(wrapper);
      console.warn('此页文字层不可用，可改用区域标记。', error?.name);
      return false;
    }
  }
  function placeOCR(wrapper,words,select){
    clear(wrapper);
    const canvas=wrapper.querySelector('canvas,img');
    if(!canvas||!words?.length)return false;
    const W=canvas.naturalWidth||canvas.width,H=canvas.naturalHeight||canvas.height;
    if(!W||!H)return false;
    const layer=document.createElement('div');layer.className='pdfTextLayer scanText';
    const view={layer,canvas,select,pending:false};views.set(wrapper,view);
    layer.style.width=W+'px';layer.style.height=H+'px';
    const ctx=document.createElement('canvas').getContext('2d');
    let last=null;
    for(const [x,y,w,h,t] of words){
      if(!t||!(w>0&&h>0))continue;
      let span=document.createElement('span'),sz=Math.max(1,H*h*.01);
      if(last){
       if(x<last[0]-1||y>last[1]+Math.max(h,last[3])*.85)layer.append(document.createElement('br'));
       else last[4].textContent+=' ';
      }
      ctx.font=sz+'px "Times New Roman",serif';
      const fit=w*W*.01/Math.max(1,ctx.measureText(t).width);
      span.style.cssText='left:'+x+'%;top:'+y+'%;height:'+h+'%;font-size:'+sz+'px;font-family:"Times New Roman",serif;transform:scaleX('+fit+')';
      span.textContent=t;layer.append(span);last=[x,y,w,h,span]
    }
    wrapper.append(layer);
    const size=()=>{const st=getComputedStyle(canvas);
      const cw=parseFloat(st.width)||canvas.clientWidth,ch=parseFloat(st.height)||canvas.clientHeight;
      if(!cw||!ch)return;
      layer.style.left=canvas.offsetLeft+'px';
      layer.style.top=canvas.offsetTop+'px';
      layer.style.transform='scale('+cw/W+','+ch/H+')'
    };
    size();view.observer=new ResizeObserver(size);view.observer.observe(canvas);view.observer.observe(layer.parentElement);
    return true
  }
  pdfSelection.words=placeOCR;

  pdfSelection.clear = clear;
  window.pdfSelection = pdfSelection;
})();
