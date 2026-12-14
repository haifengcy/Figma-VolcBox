// =====================================================================
// VolcBox v2.0 Official Landing Page — Authentic Interactive Simulator
// Hover 2D Container Morphing · FLIP Segmented Control · Drag Reorder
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
  translate:  { id: 'translate',  label: '翻译',     title: '多语言翻译',     kind: 'bubble',  getWidth: (s) => s.translateMode === 'frame' ? 364 : 318 },
  fill:       { id: 'fill',       label: '填充',     title: '智能数据填充',   kind: 'bubble',  getWidth: () => 352 },
  layers:     { id: 'layers',     label: '图层理序', title: '图层理序与命名', kind: 'bubble',  getWidth: (s) => s.layersTab === 'native' ? 370 : 332 },
  compress:   { id: 'compress',   label: '压缩导出', title: 'TinyPNG 压缩',   kind: 'bubble',  getWidth: () => 322 },
  slice:      { id: 'slice',      label: '智能切图', title: '智能切图',       kind: 'split',   actions: ['标注', '清除'] },
  collage:    { id: 'collage',    label: '画布拼图', title: '画布拼图直拷',   kind: 'bubble',  getWidth: () => 296 },
  color:      { id: 'color',      label: '全局调色', title: '全局 HSL 调色',  kind: 'bubble',  getWidth: () => 302 },
  import:     { id: 'import',     label: '批量导入', title: '本地素材导入',   kind: 'bubble',  getWidth: () => 308 },
  lineheight: { id: 'lineheight', label: '文本行高', title: '文本行高',       kind: 'split',   actions: ['转 Auto', '转像素'] },
  crop:       { id: 'crop',       label: 'PNG 裁切', title: 'PNG 透明裁切',   kind: 'instant' },
  settings:   { id: 'settings',   label: '设置',     title: 'AI 双路由与偏好', kind: 'bubble',  getWidth: () => 342 },
};

const simState = {
  theme: 'dark',
  order: ['translate', 'fill', 'layers', 'compress', 'slice', 'collage', 'color', 'import', 'lineheight', 'crop'],
  openId: null,
  locked: false,
  hoverTimer: null,
  closeTimer: null,
  dragSrcId: null,
  runningTimer: null,
  toastTimer: null,

  // Module interactive states
  translateMode: 'text', // 'text' | 'frame'
  translateLang: 'en',
  fillPreset: '__custom__',
  fillText: '中文简体-zh-CN\n英语-en-US\n日语-ja-JP\n韩语-ko-KR',
  layersTab: 'native', // 'native' | 'list' | 'i18n'
  layersSorted: false,
  compressFmt: 'PNG',
  compressScale: '2x',
  collageCols: 3,
  collageTitles: true,
  colorScope: 'all',
  colorHue: 12,
  importCols: 5,
  routeTranslate: 'free-fast',
  routeAi: 'deepseek',
};

const LANG_PREVIEWS = {
  en: { tag: '英语 · EN（CH001 已锁定）', html: `Channel Code: <span class="vb-preview-code">CH001</span> · <strong>50% OFF</strong>` },
  ja: { tag: '日语 · JA（CH001 已锁定）', html: `チャネルコード：<span class="vb-preview-code">CH001</span> · <strong>50% OFF</strong>` },
  ko: { tag: '韩语 · KO（CH001 已锁定）', html: `채널 코드: <span class="vb-preview-code">CH001</span> · <strong>50% 할인</strong>` },
  de: { tag: '德语 · DE（CH001 已锁定）', html: `Kanalcode: <span class="vb-preview-code">CH001</span> · <strong>50% Rabatt</strong>` },
};

const FILL_PRESET_DATA = {
  __custom__: { label: '自定义内容', text: '中文简体-zh-CN\n英语-en-US\n日语-ja-JP\n韩语-ko-KR' },
  names: { label: '中文姓名', text: '张伟\n王芳\n李娜\n陈杰' },
  prices: { label: '价格金额', text: '¥ 99.00\n¥ 199.00\n¥ 299.00\n¥ 499.00' },
};

// ---------- Helpers ----------
function simToast(msg) {
  const el = document.getElementById('sim-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(simState.toastTimer);
  simState.toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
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
  pctEl.textContent = '12%';
  bar.style.width = '12%';
  wrap.classList.add('is-visible');
  syncBubbleHeight();

  let pct = 12;
  simState.runningTimer = setInterval(() => {
    pct += 22;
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
      }, 240);
    } else {
      pctEl.textContent = `${pct}%`;
      bar.style.width = `${pct}%`;
    }
  }, 110);
}

// ---------- Render Tofu Grid ----------
function renderTofuGrid() {
  const grid = document.getElementById('sim-tofu-grid');
  if (!grid) return;

  grid.innerHTML = simState.order.map((id) => {
    const mod = SIM_MODULES[id];
    const isActive = simState.openId === id;
    const splitHtml = mod.kind === 'split' ? `
      <div class="vb-split-overlay">
        <button class="vb-split-half" type="button" data-split-action="${mod.id}:0">${mod.actions[0]}</button>
        <button class="vb-split-half" type="button" data-split-action="${mod.id}:1">${mod.actions[1]}</button>
      </div>
    ` : '';
    const instantTag = mod.kind === 'instant' ? `<span class="vb-tofu-badge">直行</span>` : '';

    return `
      <div class="vb-tofu ${mod.kind === 'split' ? 'is-split' : ''} ${isActive ? 'is-active' : ''}"
           data-mod="${mod.id}" draggable="true">
        ${instantTag}
        <span class="vb-tofu-icon">${SIM_ICONS[mod.id]}</span>
        <span class="vb-tofu-label">${mod.label}</span>
        ${splitHtml}
      </div>
    `;
  }).join('');

  // Bind hover, click & drag reorder events
  grid.querySelectorAll('.vb-tofu').forEach((tile) => {
    const id = tile.dataset.mod;
    const mod = SIM_MODULES[id];

    tile.addEventListener('mouseenter', () => {
      if (simState.locked || mod.kind !== 'bubble') return;
      clearTimeout(simState.closeTimer);
      clearTimeout(simState.hoverTimer);
      simState.hoverTimer = setTimeout(() => openBubble(id, tile, false), simState.openId ? 40 : 90);
    });

    tile.addEventListener('mouseleave', () => {
      clearTimeout(simState.hoverTimer);
      if (!simState.locked) scheduleCloseBubble();
    });

    tile.addEventListener('click', (e) => {
      if (e.target.closest('.vb-split-half')) return;
      if (mod.kind === 'instant') {
        closeBubble();
        simToast('✂️ 已自适应扫描并裁切选中 PNG 透明边缘');
        updateSimCanvas('已裁切 · 贴合真实边缘', 'PNG 透明留白已剔除（抗噪阈值 12px）');
      } else if (mod.kind === 'bubble') {
        openBubble(id, tile, true);
      }
    });

    // Drag-to-reorder tofu tiles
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
      if (simState.dragSrcId && simState.dragSrcId !== id) {
        tile.classList.add('is-drag-over');
      }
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
        simToast(`↕ 已调整「${SIM_MODULES[moved].label}」顺序并同步`);
      }
    });
  });

  grid.querySelectorAll('[data-split-action]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const [id, idx] = btn.dataset.splitAction.split(':');
      if (id === 'slice') {
        const label = idx === '0' ? '已标注 6 个图标 (SVG) + 4 张位图 (1x PNG)' : '已一键清除选中节点导出标记';
        simToast(`✂️ ${label}`);
        updateSimCanvas(idx === '0' ? '切图标注完成' : '切图标记已清空', label);
      } else if (id === 'lineheight') {
        const label = idx === '0' ? '已将 18 个文本图层行高规范为 Auto' : '已将 18 个文本图层行高转为固定像素';
        simToast(`📐 ${label}`);
        updateSimCanvas('行高规范完成', label);
      }
    });
  });
}

// ---------- Bubble Content Templates ----------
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
            <strong>出海常用（英 / 日 / 韩）</strong>
            <span class="vb-pill-green">3 画板向右排列</span>
          </div>
          <div class="vb-meta-note">
            <span>间距 40px · 命名规则 {locale}</span>
            <span>支持一键撤回</span>
          </div>
        </div>
      ` : `
        <div class="vb-chip-grid">
          ${[
            ['en', '英语'],
            ['ja', '日语'],
            ['ko', '韩语'],
            ['de', '德语'],
          ].map(([code, name]) => `
            <button class="vb-chip ${simState.translateLang === code ? 'is-active' : ''}" data-lang="${code}" type="button">${name}</button>
          `).join('')}
        </div>
      `}
      <div class="vb-meta-note">
        <span>已内嵌：编码锁定 · 富文本 · 智能大小写 · 防爆框</span>
      </div>
      <button class="vb-btn-primary" id="sim-run-translate" type="button">
        ${isFrame ? '一键生成 3 套多语言画板' : '立即翻译（当前 12 图层）'}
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
      <textarea class="vb-textarea" id="sim-fill-textarea" placeholder="直接输入或粘贴表格/逗号内容，自动智能分行…">${simState.fillText}</textarea>
      <div class="vb-meta-note">
        <span>自动智能分行 · 严格按画布左上→右下顺序</span>
        <span>${simState.fillText.split('\n').filter(Boolean).length} 行</span>
      </div>
      <div class="vb-input-row">
        <button class="vb-btn-primary" id="sim-run-fill" type="button">视觉序正序填充</button>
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
          <span>图层面板序状态</span>
          <span class="vb-pill-green">${simState.layersSorted ? '01 → 04 已理清' : '04 → 01 倒装乱序'}</span>
        </div>
        <div class="vb-meta-note">
          <span>${tab === 'native' ? '支持 Match / $& / Number ↑↓ 实时预览' : tab === 'list' ? '按画布阅读序逐行对应重命名' : '自动走独立「图层 AI」路由识别语种'}</span>
        </div>
      </div>
      <div class="vb-input-row">
        <button class="vb-btn-primary" id="sim-run-layers" type="button">${simState.layersSorted ? '已按画布正序对齐' : '一键按画布正序理清'}</button>
      </div>
    `;
  }

  if (id === 'compress') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>TinyPNG 账号池</span>
          <span class="vb-pill-green">2 Key 轮询 · 740/1000</span>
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
      <button class="vb-btn-primary" id="sim-run-compress" type="button">云端极速压缩导出 (${simState.compressFmt} ${simState.compressScale})</button>
    `;
  }

  if (id === 'collage') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>排列列数</span>
          <div class="vb-chip-grid">
            ${[2, 3, 4].map((c) => `<button class="vb-chip ${simState.collageCols === c ? 'is-active' : ''}" data-cols="${c}" type="button">${c} 列</button>`).join('')}
          </div>
        </div>
        <div class="vb-meta-note">
          <span>高清拼图直写剪贴板，微信 / 飞书直接 ⌘+V</span>
        </div>
      </div>
      <button class="vb-btn-primary" id="sim-run-collage" type="button">生成拼图并写入剪贴板</button>
    `;
  }

  if (id === 'color') {
    return `
      <div class="vb-seg" data-seg="colorScope">
        <div class="vb-seg-thumb"></div>
        <button class="vb-seg-btn ${simState.colorScope === 'all' ? 'is-active' : ''}" data-val="all" type="button">全部色彩</button>
        <button class="vb-seg-btn ${simState.colorScope === 'fill' ? 'is-active' : ''}" data-val="fill" type="button">仅填充</button>
        <button class="vb-seg-btn ${simState.colorScope === 'stroke' ? 'is-active' : ''}" data-val="stroke" type="button">仅描边</button>
      </div>
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>色相偏移 (Hue)</span>
          <span style="font-family: var(--font-mono);">${simState.colorHue}°</span>
        </div>
        <input class="vb-slider" id="sim-hue-slider" type="range" min="0" max="360" value="${simState.colorHue}" />
        <div class="vb-meta-note">
          <span>免解组实时推演 · 默认保护黑白灰</span>
        </div>
      </div>
    `;
  }

  if (id === 'import') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>每行列数</span>
          <span style="font-family: var(--font-mono);">${simState.importCols} 列 · 间距 24px</span>
        </div>
        <div class="vb-meta-note">
          <span>保留原始文件名 · 支持 SVG 原生矢量与 WebP</span>
        </div>
      </div>
      <button class="vb-btn-primary" id="sim-run-import" type="button">模拟批量导入 6 张本地素材</button>
    `;
  }

  if (id === 'settings') {
    return `
      <div class="vb-route-card">
        <div class="vb-route-row">
          <strong>路由 1 · 翻译通道</strong>
          <span class="vb-pill-green">官方免费极速</span>
        </div>
        <div class="vb-route-row">
          <strong>路由 2 · 图层 AI</strong>
          <span style="font-family: var(--font-mono); font-size: 10.5px; color: var(--text-secondary);">DeepSeek（池内独立调用）</span>
        </div>
        <div class="vb-meta-note">
          <span>1 个共享密钥池 + 2 条独立路由，互不抢占通道</span>
        </div>
      </div>
      <div class="vb-route-card">
        <div class="vb-route-row">
          <span>Figma 账号自动云同步</span>
          <span class="vb-pill-green">已开启</span>
        </div>
      </div>
    `;
  }

  return '';
}

// ---------- 2D Container Morphing Bubble Controller ----------
const _segPrevPos = new Map();

function captureSegPositions(container) {
  container.querySelectorAll('.vb-seg').forEach((seg) => {
    const active = seg.querySelector('.vb-seg-btn.is-active');
    if (active && seg.dataset.seg) {
      _segPrevPos.set(seg.dataset.seg, { left: active.offsetLeft - 2, width: active.offsetWidth });
    }
  });
}

function positionSegThumbs(container) {
  container.querySelectorAll('.vb-seg').forEach((seg) => {
    const thumb = seg.querySelector('.vb-seg-thumb');
    const active = seg.querySelector('.vb-seg-btn.is-active');
    if (!thumb || !active) return;
    const key = seg.dataset.seg;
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
  const bubble = document.getElementById('sim-bubble');
  const backdrop = document.getElementById('sim-bubble-backdrop');
  if (bubble) bubble.classList.add('is-locked');
  if (backdrop) backdrop.classList.add('is-locked');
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

  // Highlight active tofu tile
  document.querySelectorAll('.vb-tofu').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.mod === id);
  });

  // Width calculation (2D container morphing)
  captureSegPositions(inner);
  const targetWidth = Math.min(mod.getWidth(simState), sim.clientWidth - 24);
  bubble.style.width = `${targetWidth}px`;

  inner.innerHTML = `
    <div class="vb-bubble-head">
      <div class="vb-bubble-title">
        <span>${SIM_ICONS[id] || SIM_ICONS.settings}</span>
        <span>${mod.title}</span>
        <span class="vb-lock-dot" title="已操作锁窗 · 点击空白处关闭"></span>
      </div>
      <button class="vb-icon-btn" id="sim-bubble-close" type="button" title="关闭浮窗">${SIM_ICONS.close}</button>
    </div>
    <div class="vb-bubble-body">
      ${renderBubbleBody(id)}
    </div>
  `;

  // Bind controls inside bubble
  bindBubbleInteractions(id, inner);

  // Measure height and position intelligently inside simulator viewport
  requestAnimationFrame(() => {
    positionSegThumbs(inner);
    syncBubbleHeight();

    const simRect = sim.getBoundingClientRect();
    const bubbleH = inner.scrollHeight + (document.getElementById('sim-edge-progress')?.classList.contains('is-visible') ? 28 : 0);
    let top = 46;
    if (anchorEl && id !== 'settings') {
      const aRect = anchorEl.getBoundingClientRect();
      const belowTop = (aRect.bottom - simRect.top) + 8;
      const aboveTop = (aRect.top - simRect.top) - bubbleH - 8;
      if (belowTop + bubbleH <= sim.clientHeight - 44) {
        top = belowTop;
      } else if (aboveTop >= 42) {
        top = aboveTop;
      } else {
        top = Math.max(42, sim.clientHeight - 44 - bubbleH);
      }
    } else if (id === 'settings') {
      top = 44;
    }

    bubble.style.top = `${top}px`;
    bubble.classList.add('is-open');
  });
}

function bindBubbleInteractions(id, inner) {
  const closeBtn = inner.querySelector('#sim-bubble-close');
  if (closeBtn) closeBtn.addEventListener('click', closeBubble);

  // FLIP Segmented Controls (trigger 2D container morphing on switch!)
  inner.querySelectorAll('.vb-seg').forEach((seg) => {
    const key = seg.dataset.seg;
    seg.querySelectorAll('.vb-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        lockBubble();
        simState[key] = btn.dataset.val;
        const anchor = document.querySelector(`.vb-tofu[data-mod="${id}"]`);
        openBubble(id, anchor, true);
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
    const runBtn = inner.querySelector('#sim-run-translate');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        if (simState.translateMode === 'frame') {
          runEdgeProgress('批量克隆并翻译 3 套画板…', () => {
            updateSimCanvas('已生成 3 套画板', 'EN / JA / KO 画板向右排布完成，可一键撤回');
            simToast('✨ 已生成 3 套多语言画板并自动居中聚焦');
          });
        } else {
          const preview = LANG_PREVIEWS[simState.translateLang] || LANG_PREVIEWS.en;
          runEdgeProgress('富文本保真翻译中…', () => {
            updateSimCanvas(preview.tag, preview.html);
            simToast('✅ 翻译完成 · 编码 CH001 与富文本样式已锁定');
          });
        }
      });
    }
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
    if (ta) {
      ta.addEventListener('input', () => {
        lockBubble();
        // Auto smart-split on comma/tab paste
        let val = ta.value;
        if (/[,\t，、]/.test(val) && !val.includes('\n')) {
          val = val.split(/[\t,，、]+/).map((s) => s.trim()).filter(Boolean).join('\n');
          ta.value = val;
          simToast('✨ 已自动智能分行');
        }
        simState.fillText = val;
      });
    }
    const runFill = inner.querySelector('#sim-run-fill');
    const runRand = inner.querySelector('#sim-run-fill-rand');
    const doFill = (modeLabel) => {
      lockBubble();
      const firstLine = (simState.fillText.split('\n').filter(Boolean)[0] || '中文简体-zh-CN');
      updateSimCanvas(`已${modeLabel}填充`, `首行注入：<strong>${firstLine}</strong>（按画布视觉序）`);
      simToast(`✏️ 已按画布阅读序完成${modeLabel}填充`);
    };
    if (runFill) runFill.addEventListener('click', () => doFill('正序'));
    if (runRand) runRand.addEventListener('click', () => doFill('随机'));
  }

  if (id === 'layers') {
    const runBtn = inner.querySelector('#sim-run-layers');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        runEdgeProgress('分批理清图层面板顺序…', () => {
          simState.layersSorted = true;
          updateSimCanvas('图层序已对齐', '基础棋盘01 → 02 → 03 → 04（零崩溃）');
          simToast('🗂️ 图层面板已按画布视觉网格正序理清');
          openBubble('layers', document.querySelector('.vb-tofu[data-mod="layers"]'), true);
        });
      });
    }
  }

  if (id === 'compress') {
    const runBtn = inner.querySelector('#sim-run-compress');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        runEdgeProgress(`TinyPNG 压缩导出 ${simState.compressFmt}…`, () => {
          updateSimCanvas('压缩完成 · 减重 73%', `8 张切图导出为 ${simState.compressFmt} ${simState.compressScale}（2.4MB → 640KB）`);
          simToast('📦 TinyPNG 压缩导出完成，体积减少 73%');
        });
      });
    }
  }

  if (id === 'collage') {
    inner.querySelectorAll('[data-cols]').forEach((chip) => {
      chip.addEventListener('click', () => {
        lockBubble();
        simState.collageCols = Number(chip.dataset.cols);
        openBubble('collage', document.querySelector('.vb-tofu[data-mod="collage"]'), true);
      });
    });
    const runBtn = inner.querySelector('#sim-run-collage');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        runEdgeProgress(`拼接 ${simState.collageCols} 列高清长图…`, () => {
          updateSimCanvas('拼图已写入剪贴板', `${simState.collageCols} 列高清画布拼图就绪，可 ⌘+V 直发群聊`);
          simToast('📋 高清拼图已复制到剪贴板');
        });
      });
    }
  }

  if (id === 'color') {
    const slider = inner.querySelector('#sim-hue-slider');
    if (slider) {
      slider.addEventListener('input', () => {
        lockBubble();
        simState.colorHue = Number(slider.value);
        const chip = document.getElementById('sim-preview-chip');
        if (chip) chip.style.backgroundColor = `hsl(${simState.colorHue}, 86%, 58%)`;
        const valSpan = slider.previousElementSibling?.querySelector('span:last-child');
        if (valSpan) valSpan.textContent = `${simState.colorHue}°`;
        updateSimCanvas(`全局调色 · Hue ${simState.colorHue}°`, `实时调色已应用（黑白灰受保护）`);
      });
    }
  }

  if (id === 'import') {
    const runBtn = inner.querySelector('#sim-run-import');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        runEdgeProgress('按 5 列网格导入本地素材…', () => {
          updateSimCanvas('已导入 6 张素材', '已保留原始文件名，SVG 自动以原生矢量上板');
          simToast('📥 6 张本地素材已按网格铺板并保留原名');
        });
      });
    }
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

  const bubble = document.getElementById('sim-bubble');
  const backdrop = document.getElementById('sim-bubble-backdrop');
  if (bubble) bubble.classList.remove('is-open', 'is-locked');
  if (backdrop) backdrop.classList.remove('is-locked');
  document.querySelectorAll('.vb-tofu').forEach((el) => el.classList.remove('is-active'));
}

// ---------- Theme Sync (Website + Simulator) ----------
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

// ---------- FAQ Accordion ----------
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  const isOpen = item.classList.contains('active');
  document.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('active'));
  if (!isOpen) item.classList.add('active');
}
window.toggleFaq = toggleFaq;

// ---------- Bootstrap ----------
document.addEventListener('DOMContentLoaded', () => {
  renderTofuGrid();

  const bubble = document.getElementById('sim-bubble');
  const backdrop = document.getElementById('sim-bubble-backdrop');
  const settingsBtn = document.getElementById('sim-settings-btn');
  const simThemeBtn = document.getElementById('sim-theme-btn');
  const siteThemeBtn = document.getElementById('site-theme-toggle');

  if (bubble) {
    bubble.addEventListener('mouseenter', () => clearTimeout(simState.closeTimer));
    bubble.addEventListener('mouseleave', () => {
      if (!simState.locked) scheduleCloseBubble();
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeBubble);
  }

  if (settingsBtn) {
    settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (simState.openId === 'settings') {
        closeBubble();
      } else {
        openBubble('settings', settingsBtn, true);
      }
    });
  }

  if (simThemeBtn) {
    simThemeBtn.addEventListener('click', () => {
      applySimTheme(simState.theme === 'dark' ? 'light' : 'dark');
    });
  }

  if (siteThemeBtn) {
    siteThemeBtn.addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-site-theme') || 'dark';
      applySiteTheme(curr === 'dark' ? 'light' : 'dark');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && simState.openId) closeBubble();
  });

  // Smooth scroll for anchor links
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
