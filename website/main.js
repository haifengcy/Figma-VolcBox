// =====================================================================
// VolcBox v2.0 Official Landing Page — Visual-First Interactive Engine
// Live Simulator + 4 Interactive Exhibits + 10-Module Direct Launcher
// =====================================================================

const SIM_ICONS = {
  translate: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
  fill: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  layers: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  compress: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  slice: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
  collage: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>`,
  color: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
  import: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
  lineheight: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 6h10"/><path d="M11 12h10"/><path d="M11 18h10"/><path d="m3 8 3-3 3 3"/><path d="M6 5v14"/><path d="m3 16 3 3 3-3"/></svg>`,
  crop: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>`,
  settings: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
  close: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  sun: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
};

const SIM_MODULES = {
  translate:  { id: 'translate',  label: '翻译',     title: '多语言翻译',     kind: 'bubble',  getWidth: (s) => s.translateMode === 'frame' ? 356 : 316 },
  fill:       { id: 'fill',       label: '填充',     title: '数据填充',       kind: 'bubble',  getWidth: () => 348 },
  layers:     { id: 'layers',     label: '图层理序', title: '图层理序与命名', kind: 'bubble',  getWidth: (s) => s.layersTab === 'native' ? 364 : 326 },
  compress:   { id: 'compress',   label: '压缩导出', title: 'TinyPNG 压缩',   kind: 'bubble',  getWidth: () => 316 },
  slice:      { id: 'slice',      label: '智能切图', title: '智能切图',       kind: 'split',   actions: ['标注', '清除'] },
  collage:    { id: 'collage',    label: '画布拼图', title: '画布拼图',       kind: 'bubble',  getWidth: () => 286 },
  color:      { id: 'color',      label: '全局调色', title: '全局调色',       kind: 'bubble',  getWidth: () => 296 },
  import:     { id: 'import',     label: '批量导入', title: '批量导入',       kind: 'bubble',  getWidth: () => 296 },
  lineheight: { id: 'lineheight', label: '文本行高', title: '文本行高',       kind: 'split',   actions: ['Auto', '像素'] },
  crop:       { id: 'crop',       label: 'PNG 裁切', title: 'PNG 裁切',       kind: 'instant' },
  settings:   { id: 'settings',   label: '设置',     title: 'AI 双路由与偏好', kind: 'bubble',  getWidth: () => 332 },
};

const simState = {
  theme: 'dark',
  order: ['translate', 'fill', 'layers', 'compress', 'slice', 'collage', 'color', 'import', 'lineheight', 'crop'],
  interacted: false,
  openId: null,
  locked: false,
  hoverTimer: null,
  closeTimer: null,
  dragSrcId: null,
  runningTimer: null,
  toastTimer: null,

  translateMode: 'text',
  translateLang: 'en',
  fillPreset: '__custom__',
  fillText: 'zh-CN\nen-US\nja-JP\nko-KR',
  layersTab: 'native',
  layersSorted: false,
  compressFmt: 'PNG',
  compressScale: '2x',
  collageCols: 3,
  colorScope: 'all',
  colorHue: 12,
};

const LANG_PREVIEWS = {
  en: { tag: 'EN', html: `Channel Code: <span class="vb-preview-code">CH001</span> · <strong>50% OFF</strong>` },
  ja: { tag: 'JA', html: `チャネル：<span class="vb-preview-code">CH001</span> · <strong>50% OFF</strong>` },
  ko: { tag: 'KO', html: `채널 코드: <span class="vb-preview-code">CH001</span> · <strong>50% 할인</strong>` },
  de: { tag: 'DE', html: `Kanalcode: <span class="vb-preview-code">CH001</span> · <strong>50% Rabatt</strong>` },
};

const FILL_PRESET_DATA = {
  __custom__: { label: '自定义', text: 'zh-CN\nen-US\nja-JP\nko-KR' },
  names: { label: '姓名', text: '张伟\n王芳\n李娜\n陈杰' },
  prices: { label: '金额', text: '¥ 99.00\n¥ 199.00\n¥ 299.00\n¥ 499.00' },
};

function simToast(msg) {
  const el = document.getElementById('sim-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(simState.toastTimer);
  simState.toastTimer = setTimeout(() => el.classList.remove('is-show'), 2000);
}

function updateSimCanvas(tag, html) {
  const tagEl = document.getElementById('sim-canvas-tag');
  const textEl = document.getElementById('sim-preview-text');
  if (tagEl && tag) tagEl.textContent = tag;
  if (textEl && html) textEl.innerHTML = html;
}

function runEdgeProgress(label, doneCb) {
  const wrap = document.getElementById('sim-edge-progress');
  const lbl = document.getElementById('sim-edge-label');
  const pctEl = document.getElementById('sim-edge-pct');
  const bar = document.getElementById('sim-edge-bar');
  if (!wrap || !lbl || !pctEl || !bar) return;

  lockBubble();
  clearInterval(simState.runningTimer);
  lbl.textContent = label;
  pctEl.textContent = '15%';
  bar.style.width = '15%';
  wrap.classList.add('is-visible');
  syncBubbleHeight();

  let pct = 15;
  simState.runningTimer = setInterval(() => {
    pct += 25;
    if (pct >= 100) {
      pct = 100;
      pctEl.textContent = '100%';
      bar.style.width = '100%';
      clearInterval(simState.runningTimer);
      setTimeout(() => {
        wrap.classList.remove('is-visible');
        bar.style.width = '0%';
        syncBubbleHeight();
        if (doneCb) doneCb();
      }, 220);
    } else {
      pctEl.textContent = `${pct}%`;
      bar.style.width = `${pct}%`;
    }
  }, 95);
}

// ---------- Render Simulator Tofu Grid ----------
function renderTofuGrid() {
  const grid = document.getElementById('sim-tofu-grid');
  if (!grid) return;

  grid.innerHTML = simState.order.map((id, idx) => {
    const mod = SIM_MODULES[id];
    const isActive = simState.openId === id;
    const beacon = !simState.interacted && idx === 0 ? 'has-beacon' : '';
    const splitHtml = mod.kind === 'split' ? `
      <div class="vb-split-overlay">
        <button class="vb-split-half" type="button" data-split-action="${mod.id}:0">${mod.actions[0]}</button>
        <button class="vb-split-half" type="button" data-split-action="${mod.id}:1">${mod.actions[1]}</button>
      </div>
    ` : '';

    return `
      <div class="vb-tofu ${mod.kind === 'split' ? 'is-split' : ''} ${isActive ? 'is-active' : ''} ${beacon}"
           data-mod="${mod.id}" draggable="true">
        <span class="vb-tofu-icon">${SIM_ICONS[mod.id]}</span>
        <span class="vb-tofu-label">${mod.label}</span>
        ${splitHtml}
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.vb-tofu').forEach((tile) => {
    const id = tile.dataset.mod;
    const mod = SIM_MODULES[id];

    tile.addEventListener('mouseenter', () => {
      if (!simState.interacted) {
        simState.interacted = true;
        grid.querySelectorAll('.has-beacon').forEach((el) => el.classList.remove('has-beacon'));
      }
      if (simState.locked || mod.kind !== 'bubble') return;
      clearTimeout(simState.closeTimer);
      clearTimeout(simState.hoverTimer);
      simState.hoverTimer = setTimeout(() => openBubble(id, tile, false), simState.openId ? 35 : 80);
    });

    tile.addEventListener('mouseleave', () => {
      clearTimeout(simState.hoverTimer);
      if (!simState.locked) scheduleCloseBubble();
    });

    tile.addEventListener('click', (e) => {
      if (e.target.closest('.vb-split-half')) return;
      simState.interacted = true;
      grid.querySelectorAll('.has-beacon').forEach((el) => el.classList.remove('has-beacon'));
      if (mod.kind === 'instant') {
        closeBubble();
        simToast('✂️ PNG 透明边缘已裁切');
        updateSimCanvas('TRIMMED', 'PNG 透明留白已贴边裁切');
      } else if (mod.kind === 'bubble') {
        openBubble(id, tile, true);
      }
    });

    tile.addEventListener('dragstart', (e) => {
      simState.dragSrcId = id;
      closeBubble();
      tile.classList.add('is-dragging');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    });

    tile.addEventListener('dragend', () => {
      simState.dragSrcId = null;
      grid.querySelectorAll('.vb-tofu').forEach((el) => el.classList.remove('is-dragging', 'is-drag-over'));
    });

    tile.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (simState.dragSrcId && simState.dragSrcId !== id) tile.classList.add('is-drag-over');
    });

    tile.addEventListener('dragleave', () => tile.classList.remove('is-drag-over'));

    tile.addEventListener('drop', (e) => {
      e.preventDefault();
      tile.classList.remove('is-drag-over');
      const from = simState.order.indexOf(simState.dragSrcId);
      const to = simState.order.indexOf(id);
      if (from >= 0 && to >= 0 && from !== to) {
        const [moved] = simState.order.splice(from, 1);
        simState.order.splice(to, 0, moved);
        renderTofuGrid();
        simToast(`↕ ${SIM_MODULES[moved].label}`);
      }
    });
  });

  grid.querySelectorAll('[data-split-action]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const [id, idx] = btn.dataset.splitAction.split(':');
      if (id === 'slice') {
        const msg = idx === '0' ? 'SVG ×6 · 1x PNG ×4' : '导出标记已清空';
        simToast(`✂️ ${msg}`);
        updateSimCanvas(idx === '0' ? 'SLICE' : 'CLEARED', msg);
      } else if (id === 'lineheight') {
        const msg = idx === '0' ? 'Line Height → Auto' : 'Line Height → px';
        simToast(`📐 ${msg}`);
        updateSimCanvas('LINE-HEIGHT', msg);
      }
    });
  });
}

// ---------- Bubble Templates (Zero Explanatory Blurbs!) ----------
function renderBubbleBody(id) {
  if (id === 'translate') {
    const isFrame = simState.translateMode === 'frame';
    return `
      <div class="vb-seg" data-seg="translateMode">
        <div class="vb-seg-thumb"></div>
        <button class="vb-seg-btn ${!isFrame ? 'is-active' : ''}" data-val="text" type="button">原地翻译</button>
        <button class="vb-seg-btn ${isFrame ? 'is-active' : ''}" data-val="frame" type="button">画板方案</button>
      </div>
      ${isFrame ? `
        <div class="vb-route-card">
          <div class="vb-route-row">
            <strong>EN / JA / KO</strong>
            <span class="vb-pill-green">+40px →</span>
          </div>
        </div>
      ` : `
        <div class="vb-chip-grid">
          ${[['en', '英语'], ['ja', '日语'], ['ko', '韩语'], ['de', '德语']].map(([code, name]) => `
            <button class="vb-chip ${simState.translateLang === code ? 'is-active' : ''}" data-lang="${code}" type="button">${name}</button>
          `).join('')}
        </div>
      `}
      <button class="vb-btn-primary" id="sim-run-translate" type="button">
        ${isFrame ? '批量生成 (3)' : '立即翻译'}
      </button>
    `;
  }

  if (id === 'fill') {
    return `
      <div class="vb-chip-grid">
        ${Object.entries(FILL_PRESET_DATA).map(([key, item]) => `
          <button class="vb-chip ${simState.fillPreset === key ? 'is-active' : ''}" data-fill-preset="${key}" type="button">${item.label}</button>
        `).join('')}
      </div>
      <textarea class="vb-textarea" id="sim-fill-textarea">${simState.fillText}</textarea>
      <div class="vb-input-row">
        <button class="vb-btn-primary" id="sim-run-fill" type="button">正序填充</button>
        <button class="vb-btn-sub" id="sim-run-fill-rand" type="button">随机</button>
      </div>
    `;
  }

  if (id === 'layers') {
    const tab = simState.layersTab;
    return `
      <div class="vb-seg" data-seg="layersTab">
        <div class="vb-seg-thumb"></div>
        <button class="vb-seg-btn ${tab === 'native' ? 'is-active' : ''}" data-val="native" type="button">原生命名</button>
        <button class="vb-seg-btn ${tab === 'list' ? 'is-active' : ''}" data-val="list" type="button">列表改名</button>
        <button class="vb-seg-btn ${tab === 'i18n' ? 'is-active' : ''}" data-val="i18n" type="button">AI 识别</button>
      </div>
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span style="font-family:var(--font-mono);">${simState.layersSorted ? '01 → 02 → 03 → 04' : '04 → 03 → 02 → 01'}</span>
          <span class="vb-pill-green">${simState.layersSorted ? '✓ 对齐' : '倒装'}</span>
        </div>
      </div>
      <button class="vb-btn-primary" id="sim-run-layers" type="button">一键正序理清</button>
    `;
  }

  if (id === 'compress') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>TinyPNG</span>
          <span class="vb-pill-green">740 / 1000</span>
        </div>
      </div>
      <div class="vb-seg" data-seg="compressFmt">
        <div class="vb-seg-thumb"></div>
        ${['PNG', 'JPG', 'WebP'].map((f) => `<button class="vb-seg-btn ${simState.compressFmt === f ? 'is-active' : ''}" data-val="${f}" type="button">${f}</button>`).join('')}
      </div>
      <div class="vb-seg" data-seg="compressScale">
        <div class="vb-seg-thumb"></div>
        ${['1x', '2x', '3x'].map((sc) => `<button class="vb-seg-btn ${simState.compressScale === sc ? 'is-active' : ''}" data-val="${sc}" type="button">${sc}</button>`).join('')}
      </div>
      <button class="vb-btn-primary" id="sim-run-compress" type="button">导出 (${simState.compressFmt} ${simState.compressScale})</button>
    `;
  }

  if (id === 'collage') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>列数</span>
          <div class="vb-chip-grid">
            ${[2, 3, 4].map((c) => `<button class="vb-chip ${simState.collageCols === c ? 'is-active' : ''}" data-cols="${c}" type="button">${c} 列</button>`).join('')}
          </div>
        </div>
      </div>
      <button class="vb-btn-primary" id="sim-run-collage" type="button">拼图并复制 ⌘+V</button>
    `;
  }

  if (id === 'color') {
    return `
      <div class="vb-seg" data-seg="colorScope">
        <div class="vb-seg-thumb"></div>
        <button class="vb-seg-btn ${simState.colorScope === 'all' ? 'is-active' : ''}" data-val="all" type="button">全部</button>
        <button class="vb-seg-btn ${simState.colorScope === 'fill' ? 'is-active' : ''}" data-val="fill" type="button">填充</button>
        <button class="vb-seg-btn ${simState.colorScope === 'stroke' ? 'is-active' : ''}" data-val="stroke" type="button">描边</button>
      </div>
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>Hue</span>
          <span style="font-family: var(--font-mono);">${simState.colorHue}°</span>
        </div>
        <input class="vb-slider" id="sim-hue-slider" type="range" min="0" max="360" value="${simState.colorHue}" />
      </div>
    `;
  }

  if (id === 'import') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span style="font-family:var(--font-mono);">.SVG · .PNG · .WEBP</span>
          <span class="vb-pill-green">5 列</span>
        </div>
      </div>
      <button class="vb-btn-primary" id="sim-run-import" type="button">导入素材 (6)</button>
    `;
  }

  if (id === 'settings') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <strong>翻译路由</strong>
          <span class="vb-pill-green">官方免费</span>
        </div>
        <div class="vb-route-row">
          <strong>图层 AI 路由</strong>
          <span style="font-family:var(--font-mono); color:var(--text-secondary);">DeepSeek</span>
        </div>
        <div class="vb-route-row">
          <strong>云同步</strong>
          <span class="vb-pill-green">● ON</span>
        </div>
      </div>
    `;
  }

  return '';
}

// ---------- 2D Container Morphing + FLIP Segmented Control ----------
const _segPrevPos = new Map();

function captureSegPositions(container) {
  container.querySelectorAll('.vb-seg').forEach((seg) => {
    const active = seg.querySelector('.vb-seg-btn.is-active');
    if (active && seg.dataset.seg) {
      _segPrevPos.set(seg.dataset.seg, { left: active.offsetLeft - 2, width: active.offsetWidth });
    }
  });
}

function positionSegThumbs(container, selector = '.vb-seg') {
  container.querySelectorAll(selector).forEach((seg) => {
    const thumb = seg.querySelector('.vb-seg-thumb, .ex-seg-thumb');
    const active = seg.querySelector('.vb-seg-btn.is-active, .ex-seg-btn.is-active');
    if (!thumb || !active) return;
    const key = seg.dataset.seg || seg.dataset.exSeg;
    const targetLeft = active.offsetLeft - 2;
    const targetWidth = active.offsetWidth;
    const prev = key ? _segPrevPos.get(key) : null;

    if (prev && (prev.left !== targetLeft || prev.width !== targetWidth)) {
      thumb.style.transition = 'none';
      thumb.style.width = `${prev.width}px`;
      thumb.style.transform = `translateX(${prev.left}px)`;
      void thumb.offsetWidth;
      thumb.style.transition = '';
    }
    thumb.style.width = `${targetWidth}px`;
    thumb.style.transform = `translateX(${targetLeft}px)`;
    if (key) _segPrevPos.set(key, { left: targetLeft, width: targetWidth });
  });
}

function syncBubbleHeight() {
  const bubble = document.getElementById('sim-bubble');
  const inner = document.getElementById('sim-bubble-inner');
  const edge = document.getElementById('sim-edge-progress');
  if (!bubble || !inner) return;
  const edgeH = edge && edge.classList.contains('is-visible') ? 28 : 0;
  bubble.style.height = `${inner.scrollHeight + edgeH}px`;
}

function lockBubble() {
  simState.locked = true;
  document.getElementById('sim-bubble')?.classList.add('is-locked');
  document.getElementById('sim-bubble-backdrop')?.classList.add('is-locked');
}

function openBubble(id, anchorEl, lockImmediately) {
  const mod = SIM_MODULES[id];
  if (!mod || mod.kind !== 'bubble') return;

  const sim = document.getElementById('vb-simulator');
  const bubble = document.getElementById('sim-bubble');
  const inner = document.getElementById('sim-bubble-inner');
  if (!sim || !bubble || !inner) return;

  simState.openId = id;
  if (lockImmediately) lockBubble();

  document.querySelectorAll('.vb-tofu').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.mod === id);
  });

  captureSegPositions(inner);
  const targetWidth = Math.min(mod.getWidth(simState), sim.clientWidth - 24);
  bubble.style.width = `${targetWidth}px`;

  inner.innerHTML = `
    <div class="vb-bubble-head">
      <div class="vb-bubble-title">
        <span>${SIM_ICONS[id] || SIM_ICONS.settings}</span>
        <span>${mod.title}</span>
        <span class="vb-lock-dot"></span>
      </div>
      <button class="vb-icon-btn" id="sim-bubble-close" type="button">${SIM_ICONS.close}</button>
    </div>
    <div class="vb-bubble-body">
      ${renderBubbleBody(id)}
    </div>
  `;

  bindBubbleInteractions(id, inner);

  requestAnimationFrame(() => {
    positionSegThumbs(inner, '.vb-seg');
    syncBubbleHeight();

    const simRect = sim.getBoundingClientRect();
    const bubbleH = inner.scrollHeight + (document.getElementById('sim-edge-progress')?.classList.contains('is-visible') ? 28 : 0);
    let top = 46;
    if (anchorEl && id !== 'settings') {
      const aRect = anchorEl.getBoundingClientRect();
      const belowTop = (aRect.bottom - simRect.top) + 8;
      const aboveTop = (aRect.top - simRect.top) - bubbleH - 8;
      if (belowTop + bubbleH <= sim.clientHeight - 44) top = belowTop;
      else if (aboveTop >= 42) top = aboveTop;
      else top = Math.max(42, sim.clientHeight - 44 - bubbleH);
    } else if (id === 'settings') {
      top = 44;
    }

    bubble.style.top = `${top}px`;
    bubble.classList.add('is-open');
  });
}

function bindBubbleInteractions(id, inner) {
  inner.querySelector('#sim-bubble-close')?.addEventListener('click', closeBubble);

  inner.querySelectorAll('.vb-seg').forEach((seg) => {
    const key = seg.dataset.seg;
    seg.querySelectorAll('.vb-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lockBubble();
        simState[key] = btn.dataset.val;
        openBubble(id, document.querySelector(`.vb-tofu[data-mod="${id}"]`), true);
      });
    });
  });

  if (id === 'translate') {
    inner.querySelectorAll('[data-lang]').forEach((chip) => {
      chip.addEventListener('click', () => {
        lockBubble();
        simState.translateLang = chip.dataset.lang;
        openBubble('translate', document.querySelector('.vb-tofu[data-mod="translate"]'), true);
      });
    });
    inner.querySelector('#sim-run-translate')?.addEventListener('click', () => {
      if (simState.translateMode === 'frame') {
        runEdgeProgress('3 FRAMES', () => {
          updateSimCanvas('3 FRAMES', 'EN / JA / KO ✓');
          simToast('✨ 3 套多语言画板已生成');
        });
      } else {
        const preview = LANG_PREVIEWS[simState.translateLang] || LANG_PREVIEWS.en;
        runEdgeProgress('TRANSLATING', () => {
          updateSimCanvas(preview.tag, preview.html);
          simToast('✅ CH001 · 富文本已锁定');
        });
      }
    });
  }

  if (id === 'fill') {
    inner.querySelectorAll('[data-fill-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        lockBubble();
        const k = chip.dataset.fillPreset;
        simState.fillPreset = k;
        simState.fillText = FILL_PRESET_DATA[k].text;
        openBubble('fill', document.querySelector('.vb-tofu[data-mod="fill"]'), true);
      });
    });
    const ta = inner.querySelector('#sim-fill-textarea');
    ta?.addEventListener('input', () => {
      lockBubble();
      let val = ta.value;
      if (/[,\t，、]/.test(val) && !val.includes('\n')) {
        val = val.split(/[\t,，、]+/).map((s) => s.trim()).filter(Boolean).join('\n');
        ta.value = val;
        simToast('✨ 已自动分行');
      }
      simState.fillText = val;
    });
    const doFill = (tag) => {
      lockBubble();
      const firstLine = simState.fillText.split('\n').filter(Boolean)[0] || 'zh-CN';
      updateSimCanvas(tag, `<strong>${firstLine}</strong> → 视觉序填充 ✓`);
      simToast(`✏️ ${tag} ✓`);
    };
    inner.querySelector('#sim-run-fill')?.addEventListener('click', () => doFill('正序'));
    inner.querySelector('#sim-run-fill-rand')?.addEventListener('click', () => doFill('随机'));
  }

  if (id === 'layers') {
    inner.querySelector('#sim-run-layers')?.addEventListener('click', () => {
      runEdgeProgress('SORTING', () => {
        simState.layersSorted = true;
        updateSimCanvas('ALIGNED', '01 → 02 → 03 → 04 ✓');
        simToast('🗂️ 图层序已对齐');
        openBubble('layers', document.querySelector('.vb-tofu[data-mod="layers"]'), true);
      });
    });
  }

  if (id === 'compress') {
    inner.querySelector('#sim-run-compress')?.addEventListener('click', () => {
      runEdgeProgress('TINYPNG', () => {
        updateSimCanvas('-73%', `${simState.compressFmt} ${simState.compressScale} · 2.4MB → 640KB`);
        simToast('📦 体积减少 73%');
      });
    });
  }

  if (id === 'collage') {
    inner.querySelectorAll('[data-cols]').forEach((chip) => {
      chip.addEventListener('click', () => {
        lockBubble();
        simState.collageCols = Number(chip.dataset.cols);
        openBubble('collage', document.querySelector('.vb-tofu[data-mod="collage"]'), true);
      });
    });
    inner.querySelector('#sim-run-collage')?.addEventListener('click', () => {
      runEdgeProgress('COLLAGE', () => {
        updateSimCanvas('COPIED', `${simState.collageCols} 列拼图已复制 ⌘+V`);
        simToast('📋 已写入剪贴板');
      });
    });
  }

  if (id === 'color') {
    const slider = inner.querySelector('#sim-hue-slider');
    slider?.addEventListener('input', () => {
      lockBubble();
      simState.colorHue = Number(slider.value);
      const chip = document.getElementById('sim-preview-chip');
      if (chip) chip.style.backgroundColor = `hsl(${simState.colorHue}, 86%, 58%)`;
      const valSpan = slider.previousElementSibling?.querySelector('span:last-child');
      if (valSpan) valSpan.textContent = `${simState.colorHue}°`;
      updateSimCanvas(`HUE ${simState.colorHue}°`, 'HSL 实时调色 ✓');
    });
  }

  if (id === 'import') {
    inner.querySelector('#sim-run-import')?.addEventListener('click', () => {
      runEdgeProgress('IMPORTING', () => {
        updateSimCanvas('IMPORTED', '6 张素材 · 保留原名 ✓');
        simToast('📥 批量导入完成');
      });
    });
  }
}

function scheduleCloseBubble() {
  clearTimeout(simState.closeTimer);
  simState.closeTimer = setTimeout(() => {
    if (!simState.locked) closeBubble();
  }, 140);
}

function closeBubble() {
  clearTimeout(simState.hoverTimer);
  clearTimeout(simState.closeTimer);
  simState.openId = null;
  simState.locked = false;

  document.getElementById('sim-bubble')?.classList.remove('is-open', 'is-locked');
  document.getElementById('sim-bubble-backdrop')?.classList.remove('is-locked');
  document.querySelectorAll('.vb-tofu').forEach((el) => el.classList.remove('is-active'));
}

// ---------- 4 Interactive Exhibits Controller ----------
function initExhibits() {
  // Position all exhibit FLIP segmented thumbs
  positionSegThumbs(document, '.ex-seg');

  // Exhibit 1: Translation Diff
  const diffSeg = document.getElementById('ex-diff-seg');
  const diffLabel = document.getElementById('ex-diff-label');
  const diffLine = document.getElementById('ex-diff-line');
  const diffPills = document.getElementById('ex-diff-pills');

  const DIFF_VIEWS = {
    src: {
      label: 'Frame / 中文原稿',
      line: `渠道代码：<span class="hl-code">CH001</span> · <span class="hl-amber">会员专享</span> <span class="hl-big">50% 折扣</span> · <u>登录/注册</u>`,
      pills: `<span class="guard-pill">原稿基准</span>`,
    },
    bad: {
      label: 'Frame / 普通翻译插件 ✕',
      line: `<span class="hl-muted">channel code: <span class="hl-bad">ch001</span> · exclusive member benefit 50% discount · login/register</span>`,
      pills: `<span class="guard-pill is-bad">✕ 编码小写</span><span class="guard-pill is-bad">✕ 富文本丢失</span><span class="guard-pill is-bad">✕ 按钮爆框</span>`,
    },
    good: {
      label: 'Frame / VolcBox v2.0 ✓',
      line: `Channel Code: <span class="hl-code">CH001</span> · <span class="hl-amber">Member</span> <span class="hl-big">50% OFF</span> · <u>Login/Register</u>`,
      pills: `<span class="guard-pill">✓ 编码锁定</span><span class="guard-pill">✓ 富文本</span><span class="guard-pill">✓ 大小写</span><span class="guard-pill">✓ 防爆框</span>`,
    },
  };

  diffSeg?.querySelectorAll('.ex-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      diffSeg.querySelectorAll('.ex-seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      positionSegThumbs(diffSeg.parentElement, '.ex-seg');
      const v = DIFF_VIEWS[btn.dataset.val];
      if (v) {
        diffLabel.textContent = v.label;
        diffLine.innerHTML = v.line;
        diffPills.innerHTML = v.pills;
      }
    });
  });

  // Exhibit 2: 1 Pool + 2 Routes
  const routeSeg = document.getElementById('ex-route-seg');
  const routeTr = document.getElementById('ex-route-tr');
  const poolChips = document.getElementById('ex-pool-chips');

  routeSeg?.querySelectorAll('.ex-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      routeSeg.querySelectorAll('.ex-seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      positionSegThumbs(routeSeg.parentElement, '.ex-seg');
      const isLlm = btn.dataset.val === 'llm';
      if (routeTr) {
        routeTr.innerHTML = isLlm ? `<span style="color:var(--accent);">✦ OpenAI GPT-4o</span>` : `⚡ 官方免费极速`;
      }
      if (poolChips) {
        const chips = poolChips.querySelectorAll('.pool-chip');
        chips[1]?.classList.toggle('is-lit', isLlm);
      }
    });
  });

  // Exhibit 3: Interactive Layer Sort
  const sortBtn = document.getElementById('ex-sort-btn');
  const stack = document.getElementById('ex-layer-stack');
  let exSorted = false;

  sortBtn?.addEventListener('click', () => {
    exSorted = !exSorted;
    sortBtn.textContent = exSorted ? '重置演示' : '一键正序理清';
    const nums = exSorted ? ['01', '02', '03', '04'] : ['04', '03', '02', '01'];
    if (stack) {
      stack.innerHTML = nums.map((n) => `
        <div class="mini-layer-row ${exSorted ? 'is-good' : 'is-bad'}">
          <span>基础棋盘 ${n}</span>
          <span>${exSorted ? '✓' : '✕'}</span>
        </div>
      `).join('');
    }
  });

  // Exhibit 4: 2D Container Morphing Lab
  const morphSeg = document.getElementById('ex-morph-seg');
  const morphBox = document.getElementById('ex-morph-box');
  const morphName = document.getElementById('ex-morph-name');
  const morphDim = document.getElementById('ex-morph-dim');
  const morphBars = document.getElementById('ex-morph-bars');

  const MORPH_SPECS = {
    translate: { w: 248, h: 112, name: '多语言翻译', dim: '318 × 192', bars: [100, 72, 88] },
    fill:      { w: 292, h: 140, name: '数据填充',   dim: '352 × 238', bars: [100, 92, 84, 66] },
    color:     { w: 214, h: 94,  name: '全局调色',   dim: '298 × 168', bars: [100, 58] },
  };

  morphSeg?.querySelectorAll('.ex-seg-btn').forEach((btn) => {
    const activate = () => {
      morphSeg.querySelectorAll('.ex-seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      positionSegThumbs(morphSeg.parentElement, '.ex-seg');
      const spec = MORPH_SPECS[btn.dataset.val];
      if (spec && morphBox) {
        morphBox.style.width = `${spec.w}px`;
        morphBox.style.height = `${spec.h}px`;
        if (morphName) morphName.textContent = spec.name;
        if (morphDim) morphDim.textContent = spec.dim;
        if (morphBars) {
          morphBars.innerHTML = spec.bars.map((w) => `<div class="morph-bar" style="width:${w}%;"></div>`).join('');
        }
      }
    };
    btn.addEventListener('click', activate);
    btn.addEventListener('mouseenter', activate);
  });

  // Section 3: Clicking any of the 10 visual module cards launches it in Hero Simulator!
  document.querySelectorAll('[data-launch-mod]').forEach((card) => {
    card.addEventListener('click', () => {
      const modId = card.dataset.launchMod;
      const simEl = document.getElementById('simulator');
      simEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        const mod = SIM_MODULES[modId];
        const tile = document.querySelector(`.vb-tofu[data-mod="${modId}"]`);
        if (!mod || !tile) return;
        simState.interacted = true;
        document.querySelectorAll('.has-beacon').forEach((el) => el.classList.remove('has-beacon'));
        if (mod.kind === 'bubble') {
          openBubble(modId, tile, true);
        } else if (mod.kind === 'split') {
          closeBubble();
          tile.classList.add('is-active');
          setTimeout(() => tile.classList.remove('is-active'), 1600);
        } else {
          tile.click();
        }
      }, 420);
    });
  });

  window.addEventListener('resize', () => positionSegThumbs(document, '.ex-seg'));
}

// ---------- Theme Sync ----------
function applySiteTheme(theme) {
  document.documentElement.setAttribute('data-site-theme', theme);
  const icon = document.getElementById('site-theme-icon');
  if (icon) icon.outerHTML = (theme === 'dark' ? SIM_ICONS.sun : SIM_ICONS.moon).replace('<svg ', '<svg id="site-theme-icon" ');
  applySimTheme(theme);
}

function applySimTheme(theme) {
  simState.theme = theme;
  const sim = document.getElementById('vb-simulator');
  const btn = document.getElementById('sim-theme-btn');
  if (sim) sim.classList.toggle('theme-light', theme === 'light');
  if (btn) btn.innerHTML = theme === 'dark' ? SIM_ICONS.sun : SIM_ICONS.moon;
}

// ---------- Bootstrap ----------
document.addEventListener('DOMContentLoaded', () => {
  renderTofuGrid();
  initExhibits();

  const bubble = document.getElementById('sim-bubble');
  const backdrop = document.getElementById('sim-bubble-backdrop');

  bubble?.addEventListener('mouseenter', () => clearTimeout(simState.closeTimer));
  bubble?.addEventListener('mouseleave', () => {
    if (!simState.locked) scheduleCloseBubble();
  });

  backdrop?.addEventListener('click', closeBubble);

  document.getElementById('sim-settings-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (simState.openId === 'settings') closeBubble();
    else openBubble('settings', e.currentTarget, true);
  });

  document.getElementById('sim-theme-btn')?.addEventListener('click', () => {
    applySimTheme(simState.theme === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('site-theme-toggle')?.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-site-theme') || 'dark';
    applySiteTheme(curr === 'dark' ? 'light' : 'dark');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && simState.openId) closeBubble();
  });

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});
