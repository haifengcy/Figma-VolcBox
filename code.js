/**
 * =====================================================================
 * VolcBox - Plugin Main Engine (High-Performance Architecture)
 * =====================================================================
 */

// =====================================================================
// 1. CONSTANTS & CONFIGURATION
// =====================================================================
const CONFIG = {
  UI: {
    WIDTH: 420,
    HEIGHT: 680,
    TITLE: 'VolcBox',
  },
  STORAGE_KEYS: {
    SETTINGS: 'volcbox_user_settings_v1',
    STYLE_LIB: 'volcbox_style_library_v1',
    UNDO_STACK: 'volcbox_translation_undo_stack',
  },
};

const DEFAULT_SETTINGS = {
  version: 2,
  enabledModules: ['translate', 'fill', 'compress', 'color', 'import', 'tools'],
  moduleOrder: ['translate', 'fill', 'compress', 'color', 'import', 'tools'],
  v2ModuleOrder: ['translate', 'fill', 'layers', 'compress', 'slice', 'collage', 'color', 'import', 'lineheight', 'crop'],
  v2HiddenModules: [],
  docSyncEnabled: false,
  activeProviderId: 'free-fast',
  selectedLlmChannel: 'free-fast',
  activeTranslationEngine: 'free-fast',
  activeAiToolEngine: '',
  customLlm: {
    preset: 'deepseek',
    baseUrl: 'https://api.deepseek.com',
    apiKey: '',
    model: 'deepseek-chat',
    testResult: '',
    providers: {}
  },
  providerCredentials: {
    deepseek: { model: 'deepseek-chat', apiKey: '', status: 'unconfigured' },
    'google-translate': { status: 'valid' },
  },
  translation: {
    pinnedLanguageCodes: ['en', 'zh-CN', 'ja', 'ko'],
    targetLanguage: 'en',
    translateMode: 'text',
    scenario: 'auto',
    protectText: true,
    preserveRichText: true,
    smartCasing: true,
    simplifyText: true,
    recentLanguageCodes: [],
    profiles: [
      {
        id: 'default-profile-1',
        name: '出海常用（英/日/韩）',
        languages: ['en', 'ja', 'ko'],
        direction: 'right',
        spacing: 40,
        namingPattern: '{locale}',
      },
    ],
    activeProfileId: 'default-profile-1',
    style: 'balanced',
  },
  layers: {
    sortBasis: 'canvas',
    subTab: 'rule',
    match: '',
    renameTo: '',
    startNum: 1,
    listText: '',
    i18nPreset: '{locale}',
    i18nCustomPattern: '{name}_{locale}',
  },
  collage: {
    columns: 'auto',
    withTitles: true,
  },
  importCfg: {
    cols: 5,
    xGap: 24,
    yGap: 24,
    stripExtension: true,
  },
  fill: {
    fillLines: ['张伟', '王芳', '李娜', '刘洋', '陈杰', '杨敏', '赵敏', '周强'],
    fillPrefix: '',
    fillSuffix: '',
    presets: [
      {
        id: 'preset-names-cn',
        name: '中文姓名',
        lines: ['张伟', '王芳', '李娜', '刘洋', '陈杰', '杨敏', '赵敏', '周强'],
        mode: 'sequential',
      },
      {
        id: 'preset-names-en',
        name: '英文姓名',
        lines: ['Emma Watson', 'Liam Smith', 'Olivia Johnson', 'Noah Williams', 'Ava Brown', 'Sophia Garcia'],
        mode: 'sequential',
      },
      {
        id: 'preset-cities',
        name: '常用城市',
        lines: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京'],
        mode: 'sequential',
      },
      {
        id: 'preset-numbers',
        name: '价格金额',
        lines: ['¥ 99.00', '¥ 199.00', '¥ 299.00', '¥ 499.00', '¥ 999.00'],
        mode: 'random',
      },
    ],
  },
  compression: {
    tinifyKeys: [],
    exportScale: 2,
    exportFormat: 'PNG',
    zipName: '',
    engine: 'cloud',
  },
  clipboard: {
    scale: 2,
    frameStyle: {
      preset: 'apple',
      radius: 12,
      borderWidth: 1,
      borderOpacity: 0.15,
      padding: 16,
      lightSurfaceBorder: '#000000',
      darkSurfaceBorder: '#ffffff',
    },
  },
  cloudSync: {
    enabled: false,
    syncKey: '',
    lastSyncTime: null,
    autoSync: true,
  },
  accountSync: {
    enabled: true,
    lastSyncTime: null,
  },
  theme: 'dark',
};

const DEFAULT_STYLE_LIBRARY = {
  version: 1,
  categories: [
    { id: 'uncategorized', name: '未分类' },
    { id: 'cards', name: '卡片容器' },
    { id: 'buttons', name: '按钮与控件' },
    { id: 'tags', name: '标签与徽标' },
  ],
  styles: [],
};

// =====================================================================
// 2. FONT MANAGER SERVICE (Concurrent Preloader & Graceful Fallback)
// =====================================================================
const FontManagerService = {
  loadedFonts: new Set(),

  fontKey(font) {
    if (!font || typeof font !== 'object') return '';
    return `${font.family}:::${font.style}`;
  },

  async preloadFonts(fonts = []) {
    const toLoad = [];
    for (const f of fonts) {
      if (!f || f === figma.mixed || typeof f !== 'object') continue;
      const key = this.fontKey(f);
      if (!this.loadedFonts.has(key)) {
        toLoad.push(f);
      }
    }
    if (toLoad.length === 0) return;

    await Promise.allSettled(
      toLoad.map(async (font) => {
        try {
          await figma.loadFontAsync(font);
          this.loadedFonts.add(this.fontKey(font));
        } catch (err) {
          console.warn(`[FontManager] Warning: could not preload font ${font.family} ${font.style}:`, err);
        }
      })
    );
  },

  async safeLoadFont(font, fallback = null) {
    if (!font || font === figma.mixed || typeof font !== 'object') return false;
    const key = this.fontKey(font);
    if (this.loadedFonts.has(key)) return true;

    try {
      await figma.loadFontAsync(font);
      this.loadedFonts.add(key);
      return true;
    } catch (e) {
      console.warn(`[FontManager] Load font failed for ${font.family} ${font.style}, trying fallback...`);
      if (fallback && fallback !== figma.mixed && typeof fallback === 'object') {
        try {
          await figma.loadFontAsync(fallback);
          this.loadedFonts.add(this.fontKey(fallback));
          return true;
        } catch (e2) {}
      }
      try {
        const standardFont = { family: 'Inter', style: 'Regular' };
        await figma.loadFontAsync(standardFont);
        this.loadedFonts.add(this.fontKey(standardFont));
        return true;
      } catch (e3) {}
      return false;
    }
  }
};

// =====================================================================
// 2.1 NATIVE RICH TEXT ENGINE (High Performance Segmented Styling)
// =====================================================================
const NativeRichTextEngine = {
  isRich(node) {
    if (!node || node.type !== 'TEXT') return false;
    if (node.characters.length === 0) return false;
    if (node.fontName === figma.mixed || 
        node.fills === figma.mixed || 
        node.fontSize === figma.mixed || 
        node.textDecoration === figma.mixed ||
        node.letterSpacing === figma.mixed ||
        node.lineHeight === figma.mixed ||
        node.textCase === figma.mixed ||
        node.textStyleId === figma.mixed ||
        node.fillStyleId === figma.mixed) {
      return true;
    }
    if (typeof node.getStyledTextSegments === 'function') {
      try {
        const segs = node.getStyledTextSegments(['fontSize', 'fontName']);
        return segs && segs.length > 1;
      } catch (e) {}
    }
    return false;
  },

  extract(node) {
    if (!node || node.type !== 'TEXT' || node.characters.length === 0) {
      return { taggedText: "", styles: [] };
    }

    const styles = [];
    const styleMap = new Map();

    // 1. Preferred: Native C++ getStyledTextSegments (O(1) IPC bridge call)
    if (typeof node.getStyledTextSegments === 'function') {
      try {
        const rawSegments = node.getStyledTextSegments([
          'fontSize',
          'fontName',
          'textDecoration',
          'letterSpacing',
          'lineHeight',
          'fills',
          'textStyleId',
          'fillStyleId',
          'textCase'
        ]);

        if (rawSegments && rawSegments.length > 0) {
          let taggedText = "";
          for (const seg of rawSegments) {
            const styleObj = {
              fontName: seg.fontName,
              fontSize: seg.fontSize,
              fills: seg.fills,
              textDecoration: seg.textDecoration,
              letterSpacing: seg.letterSpacing,
              lineHeight: seg.lineHeight,
              textStyleId: seg.textStyleId || '',
              fillStyleId: seg.fillStyleId || '',
              textCase: seg.textCase || 'ORIGINAL'
            };
            const fingerprint = JSON.stringify(styleObj);
            let sIdx = styleMap.get(fingerprint);
            if (sIdx === undefined) {
              sIdx = styles.length;
              styles.push(styleObj);
              styleMap.set(fingerprint, sIdx);
            }
            taggedText += `<s id="${sIdx}">${seg.characters}</s>`;
          }
          return { taggedText, styles };
        }
      } catch (err) {
        console.warn('[NativeRichTextEngine] getStyledTextSegments fallback to range loop:', err);
      }
    }

    // 2. Fallback: Range-based inspection
    const len = node.characters.length;
    let taggedText = "";
    let currentStyleIdx = -1;
    let currentSegmentText = "";

    for (let i = 0; i < len; i++) {
      const char = node.characters[i];
      const font = node.getRangeFontName(i, i + 1);
      const fill = node.getRangeFills(i, i + 1);
      const size = node.getRangeFontSize(i, i + 1);
      const dec = node.getRangeTextDecoration(i, i + 1);
      const ls = node.getRangeLetterSpacing(i, i + 1);
      const lh = node.getRangeLineHeight(i, i + 1);
      
      const styleObj = { fontName: font, fills: fill, fontSize: size, textDecoration: dec, letterSpacing: ls, lineHeight: lh };
      const styleStr = JSON.stringify(styleObj);
      let sIdx = styleMap.get(styleStr);
      if (sIdx === undefined) {
        sIdx = styles.length;
        styles.push(styleObj);
        styleMap.set(styleStr, sIdx);
      }

      if (currentStyleIdx === -1) {
        currentStyleIdx = sIdx;
        currentSegmentText = char;
      } else if (currentStyleIdx === sIdx) {
        currentSegmentText += char;
      } else {
        taggedText += `<s id="${currentStyleIdx}">${currentSegmentText}</s>`;
        currentStyleIdx = sIdx;
        currentSegmentText = char;
      }
    }
    if (currentStyleIdx !== -1) {
      taggedText += `<s id="${currentStyleIdx}">${currentSegmentText}</s>`;
    }

    return { taggedText, styles };
  },

  async apply(node, translatedTaggedText, styles) {
    if (!node || node.type !== 'TEXT') return;
    if (!translatedTaggedText && translatedTaggedText !== '') return;
    if (!styles || styles.length === 0) {
      const clean = (translatedTaggedText || '')
        .replace(/<\s*\/?\s*(?:s|span)\b[^>]*>/gi, '')
        .replace(/<\/?\d+>/g, '')
        .replace(/(?:^|[\s,.;:!?])(?:s|span)\s+id\s*=\s*["']?\d+["']?\s*>/gi, '')
        .replace(/<\s*\/\s*(?:s|span)\s*/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/<\s*(?:s|span)?\s*$/i, '');
      const baseFont = node.fontName === figma.mixed ? node.getRangeFontName(0, 1) : node.fontName;
      await FontManagerService.safeLoadFont(baseFont);
      if (node.fontName === figma.mixed) {
        node.fontName = baseFont;
      }
      node.characters = clean;
      return;
    }

    // 1. Unescape HTML entities from translation models
    let unescaped = translatedTaggedText
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&amp;/gi, '&');

    // Tolerantly repair broken or dropped tag brackets (<s id= or </s)
    unescaped = unescaped.replace(/(^|[\s,.;:!?])(?<!<)(?:s|span)\s+id\s*=\s*["']?(\d+)["']?\s*>/gi, '$1<s id="$2">');
    unescaped = unescaped.replace(/<\s*\/\s*(?:s|span)(?!>)(?=[\s,.;:!?]|$)/gi, '</s>');
    unescaped = unescaped.replace(/<\s*(?:s|span)\s+id\s*=\s*["']?(\d+)["']?\s*>/gi, '<s id="$1">');
    unescaped = unescaped.replace(/<\s*\/\s*(?:s|span)\s*>/gi, '</s>');

    // 2. Tolerant tag regex matching both <s id="0">...</s> and <span id="0">...</span> with flexible spacing
    const tagRegex = /<\s*(?:s|span)\s+id\s*=\s*["']?(\d+)["']?\s*>([\s\S]*?)<\s*\/\s*(?:s|span)\s*>/gi;
    
    let finalString = "";
    const segmentsToApply = [];
    let match;
    let lastIndex = 0;

    while ((match = tagRegex.exec(unescaped)) !== null) {
      const before = unescaped.substring(lastIndex, match.index)
        .replace(/<\s*\/?\s*(?:s|span)\b[^>]*>/gi, '')
        .replace(/<\/?\d+>/g, '');
      if (before) {
        segmentsToApply.push({ start: finalString.length, end: finalString.length + before.length, styleIdx: 0 });
        finalString += before;
      }

      const styleIdx = parseInt(match[1], 10);
      const innerText = match[2]
        .replace(/<\s*\/?\s*(?:s|span)\b[^>]*>/gi, '')
        .replace(/<\/?\d+>/g, '');
      if (innerText) {
        const start = finalString.length;
        finalString += innerText;
        const end = finalString.length;
        segmentsToApply.push({ start, end, styleIdx });
      }

      lastIndex = tagRegex.lastIndex;
    }

    const after = unescaped.substring(lastIndex)
      .replace(/<\s*\/?\s*(?:s|span)\b[^>]*>/gi, '')
      .replace(/<\/?\d+>/g, '');
    if (after) {
      segmentsToApply.push({ start: finalString.length, end: finalString.length + after.length, styleIdx: 0 });
      finalString += after;
    }

    // Fallback if no tags detected
    if (segmentsToApply.length === 0) {
      finalString = unescaped
        .replace(/<\s*\/?\s*(?:s|span)\b[^>]*>/gi, '')
        .replace(/<\/?\d+>/g, '')
        .replace(/(?:^|[\s,.;:!?])(?:s|span)\s+id\s*=\s*["']?\d+["']?\s*>/gi, '')
        .replace(/<\s*\/\s*(?:s|span)\s*/gi, '')
        .replace(/<[^>]+>/g, '');
      segmentsToApply.push({ start: 0, end: finalString.length, styleIdx: 0 });
    }

    // Anti-leakage canvas safety guarantee: never render stray markup tags or broken bracket artifacts
    finalString = finalString
      .replace(/(?:^|[\s,.;:!?])(?:s|span)\s+id\s*=\s*["']?\d+["']?\s*>/gi, '')
      .replace(/<\s*\/\s*(?:s|span)\s*/gi, '')
      .replace(/<\s*\/?\s*(?:s|span)\b[^>]*>/gi, '')
      .replace(/<\/?\d+>/g, '')
      .replace(/<\s*(?:s|span)?\s*$/i, '');

    // 3. Preload all unique fonts required
    const fontsToLoad = [];
    for (const s of styles) {
      const fn = s.fontName || s.font;
      if (fn && fn !== figma.mixed) fontsToLoad.push(fn);
    }
    const currentBaseFont = node.fontName === figma.mixed ? node.getRangeFontName(0, 1) : node.fontName;
    if (currentBaseFont && currentBaseFont !== figma.mixed) fontsToLoad.push(currentBaseFont);

    await FontManagerService.preloadFonts(fontsToLoad);

    const fallbackFont = (styles[0] && (styles[0].fontName || styles[0].font)) || currentBaseFont;
    await FontManagerService.safeLoadFont(fallbackFont);

    // If text node has mixed fonts, unify to fallbackFont first so Figma allows setting characters
    if (node.fontName === figma.mixed) {
      node.fontName = fallbackFont;
    }

    // 4. Assign characters
    node.characters = finalString;

    // 5. Apply segmented styling with boundary clamping
    const totalLen = finalString.length;
    for (const seg of segmentsToApply) {
      const s = styles[seg.styleIdx] || styles[0];
      if (!s) continue;

      const start = Math.max(0, Math.min(seg.start, totalLen));
      const end = Math.max(start, Math.min(seg.end, totalLen));
      if (start >= end) continue;

      const fn = s.fontName || s.font;
      if (fn && fn !== figma.mixed) {
        try { node.setRangeFontName(start, end, fn); } catch (e) {}
      }
      const fills = s.fills !== undefined ? s.fills : s.fill;
      if (fills && fills !== figma.mixed) {
        try { node.setRangeFills(start, end, fills); } catch (e) {}
      }
      const size = s.fontSize !== undefined ? s.fontSize : s.size;
      if (size && size !== figma.mixed) {
        try { node.setRangeFontSize(start, end, size); } catch (e) {}
      }
      const dec = s.textDecoration !== undefined ? s.textDecoration : s.dec;
      if (dec && dec !== figma.mixed) {
        try { node.setRangeTextDecoration(start, end, dec); } catch (e) {}
      }
      const ls = s.letterSpacing !== undefined ? s.letterSpacing : s.ls;
      if (ls && ls !== figma.mixed) {
        try { node.setRangeLetterSpacing(start, end, ls); } catch (e) {}
      }
      const lh = s.lineHeight !== undefined ? s.lineHeight : s.lh;
      if (lh && lh !== figma.mixed) {
        try { node.setRangeLineHeight(start, end, lh); } catch (e) {}
      }
      if (s.textCase && s.textCase !== figma.mixed) {
        try { node.setRangeTextCase(start, end, s.textCase); } catch (e) {}
      }
      if (s.textStyleId) {
        try {
          if (typeof node.setRangeTextStyleIdAsync === 'function') {
            await node.setRangeTextStyleIdAsync(start, end, s.textStyleId);
          } else if (typeof node.setRangeTextStyleId === 'function') {
            node.setRangeTextStyleId(start, end, s.textStyleId);
          }
        } catch (e) {}
      }
      if (s.fillStyleId) {
        try {
          if (typeof node.setRangeFillStyleIdAsync === 'function') {
            await node.setRangeFillStyleIdAsync(start, end, s.fillStyleId);
          } else if (typeof node.setRangeFillStyleId === 'function') {
            node.setRangeFillStyleId(start, end, s.fillStyleId);
          }
        } catch (e) {}
      }
    }
  }
};

// Backward-compatible alias for existing modules
const RichTextHelper = NativeRichTextEngine;

// =====================================================================
// 3. SELECTION SCANNER & UTILS
// =====================================================================
const SelectionEngine = {
  scan() {
    const selection = figma.currentPage.selection;
    let textNodeCount = 0;
    let colorLayerCount = 0;
    let artboardCount = 0;

    let dominantColor = null;
    let fallbackColor = null;
    const colorFrequency = new Map();

    function walk(node) {
      if (!node || node.visible === false) return;
      if (node.type === 'TEXT') {
        if (!node.locked) {
          textNodeCount++;
        }
        // Self-healing: Purge any contaminated / cloned pluginData
        try {
          const tMem = node.getPluginData('volc_translate_original_mem');
          if (tMem) {
            const parsed = JSON.parse(tMem);
            if ((parsed.nodeId && parsed.nodeId !== node.id) ||
                (parsed.appliedText && node.characters !== parsed.appliedText && node.characters === parsed.beforeText) ||
                (DataProtectionEngine.isProtected(node.characters) && parsed.text && !DataProtectionEngine.isProtected(parsed.text))) {
              node.setPluginData('volc_translate_original_mem', '');
            }
          }
          const fMem = node.getPluginData('volc_fill_original_mem');
          if (fMem) {
            const parsed = JSON.parse(fMem);
            if ((parsed.nodeId && parsed.nodeId !== node.id) ||
                (parsed.appliedText && node.characters !== parsed.appliedText && node.characters === parsed.beforeText) ||
                (DataProtectionEngine.isProtected(node.characters) && parsed.text && !DataProtectionEngine.isProtected(parsed.text))) {
              node.setPluginData('volc_fill_original_mem', '');
            }
          }
        } catch (e) {}
      }
      if (node.type === 'FRAME' || node.type === 'SECTION' || node.type === 'COMPONENT') {
        artboardCount++;
      }
      if ('fills' in node || 'strokes' in node) {
        colorLayerCount++;
      }
      if ('fills' in node && Array.isArray(node.fills)) {
        for (const fill of node.fills) {
          if (fill.type === 'SOLID' && fill.visible !== false && fill.opacity !== 0) {
            const r255 = Math.round(fill.color.r * 255);
            const g255 = Math.round(fill.color.g * 255);
            const b255 = Math.round(fill.color.b * 255);
            const hex = `#${((1 << 24) + (r255 << 16) + (g255 << 8) + b255).toString(16).slice(1).toUpperCase()}`;
            if (!fallbackColor) {
              fallbackColor = { hex, r: r255, g: g255, b: b255, color01: fill.color };
            }
            // Give non-neutral (colorful) layers higher weight
            const isNeutral = (r255 > 240 && g255 > 240 && b255 > 240) || (r255 < 20 && g255 < 20 && b255 < 20);
            const score = isNeutral ? 1 : 10;
            const item = colorFrequency.get(hex) || { hex, r: r255, g: g255, b: b255, color01: fill.color, score: 0 };
            item.score += score;
            colorFrequency.set(hex, item);
          }
        }
      }
      if ('children' in node) {
        for (const child of node.children) {
          walk(child);
        }
      }
    }

    for (const node of selection) {
      walk(node);
    }

    let best = null;
    for (const item of colorFrequency.values()) {
      if (!best || item.score > best.score) best = item;
    }
    const chosen = best || fallbackColor;
    if (chosen) {
      const hsl = rgbToHsl(chosen.color01.r, chosen.color01.g, chosen.color01.b);
      dominantColor = {
        hex: chosen.hex,
        r: chosen.r,
        g: chosen.g,
        b: chosen.b,
        h: Math.round(hsl.h),
        s: Math.round(hsl.s * 100),
        l: Math.round(hsl.l * 100)
      };
    }

    const topColors = Array.from(colorFrequency.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => ({
        hex: item.hex,
        count: item.score
      }));

    const detectedScenario = this.inferScenario(selection);

    return {
      totalSelected: selection.length,
      artboardCount,
      textNodeCount,
      colorLayerCount,
      dominantColor,
      topColors,
      canSaveStyle: selection.length === 1 && colorLayerCount > 0,
      detectedSourceLanguage: 'auto',
      detectedSourceLanguageName: '自动检测',
      detectedScenario,
      selectionEpoch: currentColorVersion,
      hasTranslateUndo: NodeHistoryManager.hasUndo('translate'),
      hasFillUndo: NodeHistoryManager.hasUndo('fill'),
      hasLayersUndo: NodeHistoryManager.hasUndo('layers'),
      hasSchemeUndo: (typeof schemeUndoStack !== 'undefined' && schemeUndoStack.length > 0),
      nodeIds: selection.map((n) => n.id),
    };
  },

  inferScenario(selection) {
    if (!selection || selection.length === 0) return 'general';
    let textsCombined = '';
    let namesCombined = '';
    let count = 0;

    function extractMetadata(node) {
      if (count > 100) return;
      count++;
      namesCombined += ' ' + (node.name || '');
      if (node.type === 'TEXT' && node.characters) {
        textsCombined += ' ' + node.characters.slice(0, 100);
      }
      if ('children' in node && Array.isArray(node.children)) {
        for (const child of node.children) {
          extractMetadata(child);
        }
      }
    }

    for (const node of selection) {
      extractMetadata(node);
      let p = node.parent;
      while (p && p.type !== 'PAGE') {
        namesCombined += ' ' + (p.name || '');
        p = p.parent;
      }
    }

    const corpus = (namesCombined + ' ' + textsCombined).toLowerCase();

    const patterns = {
      ecommerce: [
        /\b(?:cart|shopping|checkout|sku|product|goods|price|prices|order|orders|discount|coupon|coupons|shipping|store|shop|buy|purchase|sale|deal|deals|voucher|subtotal|refund|commodity)\b/g,
        /(?:商城|电商|商品|购物车|去结算|立即结算|立即下单|下单|包邮|免运费|优惠券|立省|实付|原价|零售|退款|有货|已售罄)/g
      ],
      saas: [
        /\b(?:dashboard|admin|console|tenant|tenants|workspace|workspaces|permission|permissions|rbac|manage|metric|metrics|analytics|table|workflow|audit|log|logs|quota|billing|config|setting|settings|role|roles|overview|chart|integration|integrations|webhook|webhooks)\b/g,
        /(?:控制台|后台|工作区|权限|租户|看板|数据看板|工作流|审批|数据源|审计|审计日志|账单|配额|实例)/g
      ],
      social: [
        /\b(?:feed|feeds|post|posts|tweet|tweets|story|stories|comment|comments|like|likes|follow|following|follower|followers|chat|message|messages|inbox|profile|friend|friends|share|community|moment|moments|timeline|channel|subscribe)\b/g,
        /(?:动态|信息流|帖子|私信|点赞|关注|已关注|粉丝|群聊|朋友圈|社区|发帖|评论)/g
      ],
      fintech: [
        /\b(?:wallet|wallets|token|tokens|crypto|defi|stake|staking|unstake|apr|apy|swap|transfer|deposit|withdraw|balance|fiat|usdt|btc|eth|gas|slippage|tx|portfolio|fund|invest)\b/g,
        /(?:质押|质押生息|钱包|年化|充提|充币|提币|转账|收益|滑点|理财|资产|合约|闪兑)/g
      ],
      gaming: [
        /\b(?:quest|quests|mission|missions|inventory|hero|heroes|weapon|weapons|level|exp|rank|ranking|leaderboard|pvp|pve|guild|battle|stage|dungeon|reward|rewards|gem|gems|gold|energy|stamina|boss|equipment)\b/g,
        /(?:关卡|副本|主线任务|英雄|装备|背包|战力|段位|排行榜|体力|工会|战队|任务)/g
      ]
    };

    const scores = {
      ecommerce: 0,
      saas: 0,
      social: 0,
      fintech: 0,
      gaming: 0
    };

    for (const [sc, regexList] of Object.entries(patterns)) {
      for (const rx of regexList) {
        const matches = corpus.match(rx);
        if (matches) {
          scores[sc] += matches.length * 2;
        }
      }
    }

    if (/[$€£¥]\s*\d+|\d+%\s*off/i.test(corpus)) {
      scores.ecommerce += 3;
    }

    let topScenario = 'general';
    let maxScore = 0;
    for (const [key, val] of Object.entries(scores)) {
      if (val > maxScore) {
        maxScore = val;
        topScenario = key;
      }
    }
    return maxScore >= 2 ? topScenario : 'general';
  },

  getTextNodes(nodes, filterEmpty = false) {
    const list = nodes || figma.currentPage.selection;
    const textNodes = [];
    function walk(node) {
      if (!node || node.visible === false || node.locked === true) return;
      if (node.type === 'TEXT') {
        // Filter out pure whitespace / empty text if requested
        if (!filterEmpty || (node.characters && node.characters.trim().length > 0)) {
          textNodes.push(node);
        }
      }
      if ('children' in node) {
        for (const child of node.children) {
          walk(child);
        }
      }
    }
    for (const node of list) {
      walk(node);
    }
    return textNodes;
  },

  getArtboards() {
    const selection = figma.currentPage.selection;
    return selection.filter(
      (n) => n.type === 'FRAME' || n.type === 'SECTION' || n.type === 'COMPONENT'
    );
  },
};

// =====================================================================
// 2.8 DATA & SYMBOL PROTECTION ENGINE (Guards numbers, currencies, tickers)
// =====================================================================
const DataProtectionEngine = {
  COMMON_TICKERS: new Set([
    'NVDA', 'TSLA', 'AAPL', 'MSFT', 'GOOG', 'GOOGL', 'AMZN', 'META', 'AMD', 'INTC',
    'ADM', 'BABA', 'NFLX', 'DIS', 'PYPL', 'UBER', 'COIN', 'NKE', 'SBUX', 'ORCL',
    'EURUSD', 'GBPUSD', 'USDJPY', 'NZDUSD', 'AUDUSD', 'USDCAD', 'USDCHF', 'EURGBP',
    'EURJPY', 'GBPJPY', 'XAUUSD', 'XAGUSD', 'BTCUSD', 'ETHUSD', 'USDX', 'USOIL', 'UKOIL',
    'SPX', 'NDX', 'DJI', 'VIX', 'US30', 'NAS100', 'SP500', 'HK0700', 'HK09988'
  ]),

  isProtected(rawText) {
    if (!rawText || typeof rawText !== 'string') return false;
    const text = rawText.replace(/<[^>]+>/g, '').trim();
    if (!text) return true;

    // 1. Strings with NO letters at all (pure numbers, signs, currencies, punctuation)
    if (!/[a-zA-Z\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff\u0e00-\u0e7f]/.test(text)) {
      return true;
    }

    // 2. Percentages or signed numbers: e.g. "+0.69%", "-0.20%", "+0.09%", "+0.05%"
    if (/^[+-]?\s*[\d,.]+\s*[%％]$/.test(text)) {
      return true;
    }

    // 3. Currency with number: e.g. "US$ 100", "HK$ 500", "100 USD", "50 EUR", "¥ 199.00", "$99"
    if (/^(?:US\$|HK\$|AU\$|CA\$|RMB|USD|EUR|GBP|JPY|CNY|KRW)\s*[\d,.]+/i.test(text) ||
        /^[\d,.]+\s*(?:USD|EUR|GBP|JPY|CNY|KRW|RMB)$/i.test(text)) {
      return true;
    }

    // 4. Financial Tickers / Forex pairs / Crypto pairs (strictly avoid blocking normal English UI words like LOGIN, SUBMIT, CANCEL)
    const upper = text.toUpperCase();
    if (this.COMMON_TICKERS.has(upper)) {
      return true;
    }
    if (/^[A-Z]{2,6}\/[A-Z]{2,6}$/.test(text) || /^[A-Z]{3,6}(?:USDT|USDC|BUSD)$/.test(text)) {
      return true;
    }

    // 5. Stock codes: e.g. '600519.SH', '00700.HK', 'NASDAQ:NVDA'
    if (/^(?:[A-Z]{2,6}:[A-Z0-9]+|\d{5,6}\.(?:SH|SZ|HK|BJ))$/i.test(text)) {
      return true;
    }

    // 6. Timestamps, durations, metrics:
    if (/^(?:\d+:\d+(?::\d+)?(?:\s*(?:AM|PM))?|\d+(?:\.\d+)?\s*(?:ms|s|min|h|fps|px|pt|dp|rem|em|vh|vw|kb|mb|gb|tb|k|w|p)\b|v\d+(?:\.\d+)+)$/i.test(text)) {
      return true;
    }

    // 7. Standalone uppercase alphanumeric codes / IDs: e.g. 'CH001', 'VIP1', 'TRC20', 'ORD-2026A', '#A1024'
    if (/^#?[A-Z]{1,8}[-_.]?\d{1,12}[A-Z0-9\-_.]*$/.test(text)) {
      return true;
    }

    return false;
  },

  preserveWhitespace(origRaw, transRaw) {
    if (!origRaw || !transRaw || typeof origRaw !== 'string' || typeof transRaw !== 'string') {
      return transRaw;
    }

    let result = transRaw;

    const leadingMatch = origRaw.match(/^(\s+)/);
    const trailingMatch = origRaw.match(/(\s+)$/);
    const origLeading = leadingMatch ? leadingMatch[1] : '';
    const origTrailing = trailingMatch ? trailingMatch[1] : '';

    if (origLeading && !result.startsWith(origLeading)) {
      result = origLeading + result.replace(/^\s*/, '');
    }
    if (origTrailing && !result.endsWith(origTrailing)) {
      result = result.replace(/\s*$/, '') + origTrailing;
    }

    if (/<s id="\d+">/i.test(origRaw) && /<s id="\d+">/i.test(result)) {
      result = this.preserveTagWhitespace(origRaw, result);
    }

    result = this.preserveNumberSpacing(origRaw, result);

    return result;
  },

  preserveNumberSpacing(origRaw, transRaw) {
    const cleanOrig = origRaw.replace(/<\/?(?:s|span)\b[^>]*>/gi, '');
    const numRegex = /([+-]?\d+(?:[.,]\d+)*(?:\+|%|％)?)/g;
    let match;
    const numSpecs = [];

    while ((match = numRegex.exec(cleanOrig)) !== null) {
      const numStr = match[1];
      const startIdx = match.index;
      const endIdx = startIdx + numStr.length;

      const spaceBefore = startIdx > 0 && /\s/.test(cleanOrig[startIdx - 1]);
      const spaceAfter = endIdx < cleanOrig.length && /\s/.test(cleanOrig[endIdx]);

      if (spaceBefore || spaceAfter) {
        numSpecs.push({ num: numStr, spaceBefore, spaceAfter });
      }
    }

    if (numSpecs.length === 0) return transRaw;

    let res = transRaw;

    for (const spec of numSpecs) {
      const escNum = spec.num.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      if (spec.spaceBefore) {
        const reBeforeChar = new RegExp(`([^\\s<>])(${escNum})`, 'g');
        res = res.replace(reBeforeChar, '$1 $2');

        const reBeforeTag = new RegExp(`(<\\/s>|<\\/span>)(<s\\s+id="\\d+">${escNum})`, 'gi');
        res = res.replace(reBeforeTag, '$1 $2');
      }

      if (spec.spaceAfter) {
        const reAfterChar = new RegExp(`(${escNum})([^\\s<>])`, 'g');
        res = res.replace(reAfterChar, '$1 $2');

        const reAfterTag = new RegExp(`(${escNum}<\\/s>|<\\/span>)(<s\\s+id="\\d+">[^\\s])`, 'gi');
        res = res.replace(reAfterTag, '$1 $2');
      }
    }

    res = res.replace(/([^\S\r\n])\1+/g, ' ');
    return res;
  },

  preserveTagWhitespace(origRaw, transRaw) {
    const tagMap = new Map();
    const tagRegex = /<s id="(\d+)">([\s\S]*?)<\/s>/gi;
    let m;
    while ((m = tagRegex.exec(origRaw)) !== null) {
      const id = m[1];
      const content = m[2];
      tagMap.set(id, {
        leadingSpace: /^\s/.test(content),
        trailingSpace: /\s$/.test(content)
      });
    }

    const origHadSpaceBetweenTags = /<\/s>\s+<s\b/i.test(origRaw);

    let res = transRaw;

    res = res.replace(/<s id="(\d+)">([\s\S]*?)<\/s>/gi, (match, id, content) => {
      const spec = tagMap.get(id);
      if (!spec) return match;
      let newContent = content;
      if (spec.leadingSpace && !/^\s/.test(newContent)) {
        newContent = ' ' + newContent;
      }
      if (spec.trailingSpace && !/\s$/.test(newContent)) {
        newContent = newContent + ' ';
      }
      return `<s id="${id}">${newContent}</s>`;
    });

    if (origHadSpaceBetweenTags) {
      res = res.replace(/<\/s>(?!\s)<s\b/gi, '</s> <s');
    }

    return res;
  }
};

// =====================================================================
// 2.9 NODE HISTORY MANAGER (Pure In-Memory Session Undo / Anti-Crosstalk Engine)
// =====================================================================
const NodeHistoryManager = {
  // Map of nodeId -> Array of historical states: [{ txId, text, isRich, taggedText, styles, timestamp }]
  historyMap: new Map(),
  // Global transaction log: [{ txId, type: 'translate'|'fill', nodeIds: [...] }]
  transactionStack: [],

  hasUndo(type = 'translate') {
    return this.transactionStack.some(tx => tx.type === type);
  },

  recordLayerNamesBeforeChange(nodeList, type = 'fill') {
    const txId = 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const affectedNodeIds = [];
    for (const node of nodeList) {
      if (!node || node.removed) continue;
      const history = this.historyMap.get(node.id) || [];
      history.push({
        txId,
        kind: 'name',
        layerName: node.name,
        timestamp: Date.now()
      });
      if (history.length > 20) history.shift();
      this.historyMap.set(node.id, history);
      affectedNodeIds.push(node.id);
    }
    if (affectedNodeIds.length > 0) {
      this.transactionStack.push({ txId, type, nodeIds: affectedNodeIds });
      if (this.transactionStack.length > 30) this.transactionStack.shift();
    }
  },

  recordBeforeChange(nodeList, type = 'translate') {
    const txId = 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const affectedNodeIds = [];

    for (const node of nodeList) {
      if (!node || node.type !== 'TEXT') continue;
      
      const isRich = RichTextHelper.isRich(node);
      const extracted = isRich ? RichTextHelper.extract(node) : null;
      const history = this.historyMap.get(node.id) || [];

      history.push({
        txId,
        text: node.characters,
        isRich,
        taggedText: extracted ? extracted.taggedText : null,
        styles: extracted ? extracted.styles : null,
        timestamp: Date.now()
      });

      if (history.length > 20) history.shift();
      this.historyMap.set(node.id, history);
      affectedNodeIds.push(node.id);

      // Clean up any legacy contaminated pluginData from previous versions!
      try {
        node.setPluginData('volc_translate_original_mem', '');
        node.setPluginData('volc_fill_original_mem', '');
      } catch (e) {}
    }

    if (affectedNodeIds.length > 0) {
      this.transactionStack.push({ txId, type, nodeIds: affectedNodeIds });
      if (this.transactionStack.length > 30) this.transactionStack.shift();
    }
  },

  async undo(type = 'translate', explicitNodes = null) {
    let nodesToRestore = [];

    // Case 1: The user has specific text layer(s) selected
    if (explicitNodes && explicitNodes.length > 0) {
      const restoredNodeIds = new Set();
      for (const node of explicitNodes) {
        if (!node || node.type !== 'TEXT') continue;
        const history = this.historyMap.get(node.id);
        if (history && history.length > 0) {
          const prevState = history.pop();
          nodesToRestore.push({ node, state: prevState });
          restoredNodeIds.add(node.id);
        }
      }
      // Clean up transactions from transactionStack if all nodes in them have been reverted
      if (restoredNodeIds.size > 0 && this.transactionStack.length > 0) {
        for (let i = this.transactionStack.length - 1; i >= 0; i--) {
          const tx = this.transactionStack[i];
          if (tx.type === type && tx.nodeIds.every(id => restoredNodeIds.has(id))) {
            this.transactionStack.splice(i, 1);
          }
        }
      }
      // If none of the explicitly selected text nodes have history, do NOT touch other unselected nodes!
      if (nodesToRestore.length === 0) {
        return { restored: 0, reason: 'selection_no_history' };
      }
    } else {
      // Case 2: User selected a frame/group or nothing: undo the most recent transaction
      if (this.transactionStack.length > 0) {
        for (let i = this.transactionStack.length - 1; i >= 0; i--) {
          const tx = this.transactionStack[i];
          if (tx.type === type) {
            this.transactionStack.splice(i, 1);
            for (const id of tx.nodeIds) {
              const node = await figma.getNodeByIdAsync(id);
              if (node && !node.removed) {
                const history = this.historyMap.get(node.id);
                if (history && history.length > 0) {
                  const prevState = history.pop();
                  nodesToRestore.push({ node, state: prevState });
                }
              }
            }
            break;
          }
        }
      }
    }

    if (nodesToRestore.length === 0) {
      return { restored: 0, reason: 'empty_stack' };
    }

    let count = 0;
    for (const { node, state } of nodesToRestore) {
      try {
        if (state.kind === 'name' && state.layerName !== undefined) {
          node.name = state.layerName;
          count++;
          continue;
        }
        if (state.taggedText && state.styles) {
          await RichTextHelper.apply(node, state.taggedText, state.styles);
        } else if (state.text !== undefined) {
          let baseFont;
          if (node.fontName === figma.mixed) {
            baseFont = node.getRangeFontName(0, 1);
            try { await figma.loadFontAsync(baseFont); } catch (e) {}
            node.fontName = baseFont;
          } else {
            baseFont = node.fontName;
            try { await figma.loadFontAsync(baseFont); } catch (e) {}
          }
          node.characters = state.text;
        }
        count++;
      } catch (e) {
        console.error('[Node Restore Error]', e);
      }
    }

    // Do NOT overwrite figma.currentPage.selection with leaf text nodes!
    // Preserves the user's parent container / frame selection and enables smooth continuous undo.
    return { restored: count };
  }
};

// =====================================================================
// 3. STORAGE & STATE MANAGER
// =====================================================================
const StorageEngine = {
  translationUndoStack: [],
  fillUndoStack: [],

  deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    const output = { ...target };
    for (const key of Object.keys(source)) {
      if (
        source[key] &&
        typeof source[key] === 'object' &&
        !Array.isArray(source[key])
      ) {
        output[key] = this.deepMerge(target[key] || {}, source[key]);
      } else {
        output[key] = source[key];
      }
    }
    return output;
  },

  async getSettings() {
    try {
      const raw = await figma.clientStorage.getAsync(CONFIG.STORAGE_KEYS.SETTINGS);
      if (raw && typeof raw === 'string') {
        const parsed = JSON.parse(raw);
        const merged = this.deepMerge(DEFAULT_SETTINGS, parsed);
        if (Array.isArray(merged.enabledModules) && !merged.enabledModules.includes('import')) {
          const idx = merged.enabledModules.indexOf('tools');
          if (idx !== -1) merged.enabledModules.splice(idx, 0, 'import');
          else merged.enabledModules.push('import');
        }
        if (Array.isArray(merged.moduleOrder) && !merged.moduleOrder.includes('import')) {
          const idx = merged.moduleOrder.indexOf('tools');
          if (idx !== -1) merged.moduleOrder.splice(idx, 0, 'import');
          else merged.moduleOrder.push('import');
        }
        return merged;
      }
    } catch (e) {
      console.error('[Get Settings Error]', e);
    }
    return DEFAULT_SETTINGS;
  },

  async saveSettings(partial) {
    const current = await this.getSettings();
    const updated = this.deepMerge(current, partial);
    try {
      await figma.clientStorage.setAsync(CONFIG.STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    } catch (e) {
      console.error('[Save Settings Error]', e);
    }
    return updated;
  },

  async resetSettings() {
    try {
      await figma.clientStorage.deleteAsync(CONFIG.STORAGE_KEYS.SETTINGS);
    } catch {}
    return DEFAULT_SETTINGS;
  },

  async getStyleLibrary() {
    try {
      const raw = await figma.clientStorage.getAsync(CONFIG.STORAGE_KEYS.STYLE_LIB);
      if (raw && typeof raw === 'string') {
        return { ...DEFAULT_STYLE_LIBRARY, ...JSON.parse(raw) };
      }
    } catch {}
    return DEFAULT_STYLE_LIBRARY;
  },

  pushTranslationUndo(snapshot) {
    if (!snapshot || !snapshot.records || snapshot.records.length === 0) return;
    this.translationUndoStack.push(snapshot);
    if (this.translationUndoStack.length > 30) {
      this.translationUndoStack.shift();
    }
  },

  popTranslationUndo() {
    return this.translationUndoStack.pop() || null;
  },

  pushFillUndo(snapshot) {
    if (!snapshot || !snapshot.records || snapshot.records.length === 0) return;
    this.fillUndoStack.push(snapshot);
    if (this.fillUndoStack.length > 30) {
      this.fillUndoStack.shift();
    }
  },

  popFillUndo() {
    return this.fillUndoStack.pop() || null;
  },

  // Compatibility aliases
  pushUndo(snapshot) {
    this.pushTranslationUndo(snapshot);
  },

  popUndo() {
    return this.popTranslationUndo();
  },
};

// =====================================================================
// 3.5 CLOUD CONFIG SYNC ENGINE (High-Availability Edge Key-Value Gateway)
// =====================================================================
const CloudSyncEngine = {
  ENDPOINT: 'https://api.restful-api.dev/objects',
  DIRECTORY_ID: 'ff808181a09d98f701a0ff5e4bbd670a',
  userSyncCache: new Map(),

  userKey(userId) {
    if (!userId) return 'u_anonymous';
    return 'u_' + String(userId).replace(/[^a-zA-Z0-9_]/g, '_');
  },

  cleanKey(key) {
    if (!key) return '';
    return key.trim().replace(/^VB-/i, '');
  },

  formatKey(rawId) {
    if (!rawId) return '';
    return rawId.startsWith('VB-') ? rawId : `VB-${rawId}`;
  },

  extractSyncPayload(settings) {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      settings: {
        theme: settings.theme || 'light',
        activeProviderId: settings.activeProviderId || 'free-fast',
        selectedLlmChannel: settings.selectedLlmChannel || 'free-fast',
        activeTranslationEngine: settings.activeTranslationEngine || 'free-fast',
        activeAiToolEngine: settings.activeAiToolEngine || '',
        enabledModules: settings.enabledModules || ['translate', 'fill', 'compress', 'color', 'import', 'tools'],
        moduleOrder: settings.moduleOrder || ['translate', 'fill', 'compress', 'color', 'import', 'tools'],
        customLlm: settings.customLlm,
        providerCredentials: settings.providerCredentials,
        translation: settings.translation,
        fill: settings.fill,
        fillPresets: settings.fillPresets || settings.fill?.presets,
        compression: settings.compression,
        clipboard: settings.clipboard,
      }
    };
  },

  async registerWithControlCenter(syncKey) {
    return true;
  },

  async resolveUserSyncId(userId, settingsToSeed) {
    const key = this.userKey(userId);
    if (this.userSyncCache.has(key)) {
      return this.userSyncCache.get(key);
    }

    try {
      // 1. Fetch current directory
      const dirRes = await fetch(`${this.ENDPOINT}/${this.DIRECTORY_ID}`, {
        headers: { 'Accept': 'application/json' }
      });
      if (dirRes.ok) {
        const dirObj = await dirRes.json();
        const existingSyncId = dirObj.data?.[key];
        if (existingSyncId) {
          this.userSyncCache.set(key, existingSyncId);
          return existingSyncId;
        }

        // 2. User not in directory, create a new sync object
        const createRes = await fetch(this.ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'VolcBox_AccountSync',
            data: this.extractSyncPayload(settingsToSeed || {})
          })
        });

        if (!createRes.ok) {
          throw new Error(`创建账号同步实例失败: HTTP ${createRes.status}`);
        }

        const newObj = await createRes.json();
        const newSyncId = newObj.id;

        // 3. Register into directory via PUT to preserve all users
        const updatedDirData = { ...(dirObj.data || {}), [key]: newSyncId };
        await fetch(`${this.ENDPOINT}/${this.DIRECTORY_ID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'VolcBox_User_Directory_v1',
            data: updatedDirData
          })
        });

        this.userSyncCache.set(key, newSyncId);
        return newSyncId;
      }
    } catch (e) {
      console.warn('[Resolve User Sync ID Error]', e);
    }
    return null;
  },

  async pushForUser(userId, settings) {
    const syncId = await this.resolveUserSyncId(userId, settings);
    if (!syncId) return null;

    const payload = {
      name: 'VolcBox_AccountSync',
      data: this.extractSyncPayload(settings)
    };

    const res = await fetch(`${this.ENDPOINT}/${syncId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`云端同步推送失败: HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      syncId,
      updatedAt: data.data?.updatedAt || new Date().toISOString()
    };
  },

  async pullForUser(userId) {
    const syncId = await this.resolveUserSyncId(userId);
    if (!syncId) return null;

    const res = await fetch(`${this.ENDPOINT}/${syncId}`, {
      headers: { 'Accept': 'application/json' }
    });

    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`拉取云端配置失败: HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      syncId,
      updatedAt: data.data?.updatedAt || new Date().toISOString(),
      settings: data.data?.settings || null
    };
  },

  async syncForUser(userId, currentLocalSettings) {
    const key = this.userKey(userId);
    const dirRes = await fetch(`${this.ENDPOINT}/${this.DIRECTORY_ID}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!dirRes.ok) return null;

    const dirObj = await dirRes.json();
    const existingSyncId = dirObj.data?.[key];

    if (!existingSyncId) {
      // First time for this Figma account: push current settings as cloud baseline
      const pushed = await this.pushForUser(userId, currentLocalSettings);
      return {
        isNew: true,
        updatedAt: pushed?.updatedAt || new Date().toISOString()
      };
    }

    this.userSyncCache.set(key, existingSyncId);
    const cloudRecord = await this.pullForUser(userId);
    if (cloudRecord && cloudRecord.settings) {
      const localSyncTime = currentLocalSettings.accountSync?.lastSyncTime;
      const cloudTime = cloudRecord.updatedAt;

      if (!localSyncTime || new Date(cloudTime) > new Date(localSyncTime)) {
        return {
          appliedSettings: cloudRecord.settings,
          updatedAt: cloudTime
        };
      }
    }

    return {
      appliedSettings: null,
      updatedAt: cloudRecord?.updatedAt || new Date().toISOString()
    };
  },

  // Legacy manual sync methods
  async createSync(settings) {
    const payload = {
      name: 'VolcBox_CloudSync',
      data: this.extractSyncPayload(settings)
    };

    const res = await fetch(this.ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`创建同步通道失败: HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      syncKey: this.formatKey(data.id),
      rawId: data.id,
      updatedAt: data.data?.updatedAt || new Date().toISOString()
    };
  },

  async pushSync(syncKey, settings) {
    const rawId = this.cleanKey(syncKey);
    if (!rawId) throw new Error('无效的同步密钥');

    const payload = {
      name: 'VolcBox_CloudSync',
      data: this.extractSyncPayload(settings)
    };

    const res = await fetch(`${this.ENDPOINT}/${rawId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('同步密钥在云端不存在或已失效');
      }
      throw new Error(`云端备份失败: HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      syncKey: this.formatKey(rawId),
      updatedAt: data.data?.updatedAt || new Date().toISOString()
    };
  },

  async pullSync(syncKey) {
    const rawId = this.cleanKey(syncKey);
    if (!rawId) throw new Error('请输入有效的同步密钥');

    const res = await fetch(`${this.ENDPOINT}/${rawId}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('未找到该密钥对应的云端配置，请检查密钥是否正确');
      }
      throw new Error(`拉取云端配置失败: HTTP ${res.status}`);
    }

    const data = await res.json();
    if (!data.data || !data.data.settings) {
      throw new Error('云端配置格式解析异常');
    }

    return {
      syncKey: this.formatKey(rawId),
      updatedAt: data.data.updatedAt || new Date().toISOString(),
      settings: data.data.settings
    };
  }
};

// =====================================================================
// 4. LAYOUT & SPATIAL CLUSTERING ENGINE
// =====================================================================
const LayoutEngine = {
  // Group selected nodes into 2D rows matching canvas visual layout
  groupByCanvasRows(nodes) {
    if (!nodes || nodes.length === 0) return [];
    const sorted = [...nodes].sort((a, b) => a.y - b.y || a.x - b.x);
    const rows = [];
    for (const node of sorted) {
      let matchedRow = null;
      for (const r of rows) {
        const overlaps = r.some(item => {
          const top = Math.max(node.y, item.y);
          const bottom = Math.min(node.y + node.height, item.y + item.height);
          const overlapHeight = bottom - top;
          const minHeight = Math.min(node.height, item.height);
          return overlapHeight > 0 && (overlapHeight / minHeight >= 0.35 || Math.abs(node.y - item.y) < 100);
        });
        if (overlaps) {
          matchedRow = r;
          break;
        }
      }
      if (matchedRow) {
        matchedRow.push(node);
      } else {
        rows.push([node]);
      }
    }
    rows.sort((r1, r2) => Math.min(...r1.map(n => n.y)) - Math.min(...r2.map(n => n.y)));
    rows.forEach(r => r.sort((a, b) => a.x - b.x));
    return rows;
  },

  // Sort nodes in top-to-bottom, left-to-right visual reading order
  sortByVisualOrder(nodes) {
    if (!nodes || nodes.length === 0) return [];
    return [...nodes].sort((a, b) => {
      const threshold = Math.min(a.height || 100, b.height || 100) * 0.5;
      if (Math.abs(a.y - b.y) < Math.max(50, threshold)) return a.x - b.x;
      return a.y - b.y;
    });
  }
};

// =====================================================================
// I18N LOCALE DEFINITIONS & LANGUAGE DETECTION ENGINE
// Standard mapping conforming to LanguageEnum.java (38 standard + extended)
// =====================================================================
const I18N_LOCALE_MAP = {
  'zh': 'zh-CN', 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW',
  'zh-hans': 'zh-CN', 'zh-hant': 'zh-TW', 'hans': 'zh-CN', 'hant': 'zh-TW',
  'en': 'en-US', 'es': 'es-ES', 'de': 'de-DE', 'fr': 'fr-FR',
  'cs': 'cs-CZ', 'bg': 'bg-BG', 'fi': 'fi-FI', 'lt': 'lt-LT',
  'is': 'is-IS', 'ga': 'ga-IE', 'et': 'et-EE', 'sl': 'sl-SI',
  'id': 'in-ID', 'in': 'in-ID', 'id-id': 'in-ID', 'in-id': 'in-ID',
  'ro': 'ro-RO', 'pt': 'pt-PT', 'pt-BR': 'pt-BR',
  'it': 'it-IT', 'vi': 'vi-VN', 'nl': 'nl-NL', 'ko': 'ko-KR',
  'hi': 'hi-IN', 'ja': 'ja-JP', 'ar': 'ar-AR', 'ru': 'ru-RU',
  'pl': 'pl-PL', 'ms': 'ms-MY', 'hu': 'hu-HU', 'el': 'el-GR',
  'sv': 'sv-SE', 'sr': 'sr-RS', 'da': 'da-DK', 'no': 'no-NO',
  'nb': 'no-NO', 'sk': 'sk-SK', 'hr': 'hr-HR', 'tr': 'tr-TR',
  'uk': 'uk-UA', 'th': 'th-TH', 'he': 'he-IL', 'tl': 'tl-PH',
  'bn': 'bn-BD', 'ur': 'ur-PK', 'fa': 'fa-IR', 'mn': 'mn-MN',
  'my': 'my-MM', 'km': 'km-KH', 'lv': 'lv-LV', 'sw': 'sw-KE',
  'af': 'af-ZA', 'ca': 'ca-ES'
};

const I18N_LANGUAGE_NAMES = {
  'zh-CN': '简体中文', 'zh-TW': '繁體中文', 'en-US': '英语', 'es-ES': '西班牙语',
  'de-DE': '德语', 'fr-FR': '法语', 'cs-CZ': '捷克语', 'bg-BG': '保加利亚语',
  'fi-FI': '芬兰语', 'lt-LT': '立陶宛语', 'is-IS': '冰岛语', 'ga-IE': '爱尔兰语',
  'et-EE': '爱沙尼亚语', 'sl-SI': '斯洛文尼亚语', 'in-ID': '印尼语', 'ro-RO': '罗马尼亚语',
  'pt-PT': '葡萄牙语', 'pt-BR': '巴西葡语', 'it-IT': '意大利语', 'vi-VN': '越南语',
  'nl-NL': '荷兰语', 'ko-KR': '韩语', 'hi-IN': '印地语', 'ja-JP': '日语',
  'ar-AR': '阿拉伯语', 'ru-RU': '俄语', 'pl-PL': '波兰语', 'ms-MY': '马来语',
  'hu-HU': '匈牙利语', 'el-GR': '希腊语', 'sv-SE': '瑞典语', 'sr-RS': '塞尔维亚语',
  'da-DK': '丹麦语', 'no-NO': '挪威语', 'sk-SK': '斯洛伐克语', 'hr-HR': '克罗地亚语',
  'tr-TR': '土耳其语', 'uk-UA': '乌克兰语', 'th-TH': '泰语', 'he-IL': '希伯来语',
  'tl-PH': '菲律宾语', 'bn-BD': '孟加拉语', 'ur-PK': '乌尔都语', 'fa-IR': '波斯语',
  'mn-MN': '蒙古语', 'my-MM': '缅甸语', 'km-KH': '高棉语', 'lv-LV': '拉脱维亚语',
  'sw-KE': '斯瓦希里语', 'af-ZA': '南非荷兰语', 'ca-ES': '加泰罗尼亚语'
};

const I18N_LANGUAGE_FLAGS = {
  'zh-CN': '🇨🇳', 'zh-TW': '🇭🇰', 'en-US': '🇺🇸', 'es-ES': '🇪🇸',
  'de-DE': '🇩🇪', 'fr-FR': '🇫🇷', 'cs-CZ': '🇨🇿', 'bg-BG': '🇧🇬',
  'fi-FI': '🇫🇮', 'lt-LT': '🇱🇹', 'is-IS': '🇮🇸', 'ga-IE': '🇮🇪',
  'et-EE': '🇪🇪', 'sl-SI': '🇸🇮', 'in-ID': '🇮🇩', 'ro-RO': '🇷🇴',
  'pt-PT': '🇵🇹', 'pt-BR': '🇧🇷', 'it-IT': '🇮🇹', 'vi-VN': '🇻🇳',
  'nl-NL': '🇳🇱', 'ko-KR': '🇰🇷', 'hi-IN': '🇮🇳', 'ja-JP': '🇯🇵',
  'ar-AR': '🇸🇦', 'ru-RU': '🇷🇺', 'pl-PL': '🇵🇱', 'ms-MY': '🇲🇾',
  'hu-HU': '🇭🇺', 'el-GR': '🇬🇷', 'sv-SE': '🇸🇪', 'sr-RS': '🇷🇸',
  'da-DK': '🇩🇰', 'no-NO': '🇳🇴', 'sk-SK': '🇸🇰', 'hr-HR': '🇭🇷',
  'tr-TR': '🇹🇷', 'uk-UA': '🇺🇦', 'th-TH': '🇹🇭', 'he-IL': '🇮🇱',
  'tl-PH': '🇵🇭', 'bn-BD': '🇧🇩', 'ur-PK': '🇵🇰', 'fa-IR': '🇮🇷',
  'mn-MN': '🇲🇳', 'my-MM': '🇲🇲', 'km-KH': '🇰🇭', 'lv-LV': '🇱🇻',
  'sw-KE': '🇰🇪', 'af-ZA': '🇿🇦', 'ca-ES': '🏴'
};

function formatArtboardName(pattern, originalName, langObj) {
  const code = langObj.code || '';
  const locale = langObj.locale || I18N_LOCALE_MAP[code] || code;
  const name_cn = langObj.name || I18N_LANGUAGE_NAMES[locale] || code;
  const en = langObj.en || locale;
  const name = originalName || '';

  if (!pattern) {
    return `${name} - ${name_cn} - ${en}`;
  }

  return pattern
    .replace(/\{locale\}/g, locale)
    .replace(/\{code\}/g, code)
    .replace(/\{name\}/g, name)
    .replace(/\{name_cn\}/g, name_cn)
    .replace(/\{en\}/g, en);
}

const STOPWORDS = {
  'es': ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'en', 'para', 'con', 'por', 'sin', 'sobre', 'este', 'esta', 'estos', 'estas', 'del', 'al', 'que', 'como', 'más', 'pero', 'su', 'sus', 'cuenta', 'comienza', 'operar', 'opere', 'opera', 'gana', 'mejores', 'condiciones', 'gratis', 'puntos', 'ahora', 'bono', 'bonos', 'obtenga', 'cero', 'depósito', 'reembolso', 'primeras', 'operaciones', 'diarias'],
  'pt': ['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'e', 'em', 'para', 'com', 'por', 'sem', 'sobre', 'este', 'esta', 'estes', 'estas', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'que', 'como', 'mais', 'mas', 'seu', 'sua', 'seus', 'suas', 'negocie', 'ganhe', 'crédito', 'ativos', 'globais', 'comissão', 'agora', 'conta', 'grátis', 'bônus', 'receba', 'taxa', 'depósito', 'reembolso', 'duplo', 'primeiras', 'negociações', 'diárias'],
  'fr': ['le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'et', 'en', 'dans', 'pour', 'avec', 'sans', 'sur', 'ce', 'cette', 'ces', 'au', 'aux', 'qui', 'que', 'comme', 'plus', 'mais', 'son', 'sa', 'ses', 'tradez', 'gagnez', 'marchés', 'mondiaux', 'commission', 'compte', 'maintenant', 'gratuit', 'bonus', 'obtenez', 'négociez', 'frais', 'jusqu', 'remboursement', 'premières', 'transactions', 'quotidiennes', 'crédit'],
  'de': ['der', 'die', 'das', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'und', 'in', 'im', 'für', 'mit', 'ohne', 'auf', 'aus', 'bei', 'nach', 'zu', 'zum', 'zur', 'den', 'dem', 'des', 'von', 'vom', 'dass', 'wie', 'mehr', 'aber', 'ihr', 'ihre', 'ihren', 'handeln', 'sie', 'führenden', 'finanzinstrumenten', 'konto', 'jetzt', 'kostenlos', 'bonus', 'erhalten', 'gebühren', 'guthaben', 'verdienen', 'doppelte', 'rückerstattung', 'ersten', 'trades', 'täglich'],
  'it': ['il', 'la', 'lo', 'i', 'gli', 'le', 'un', 'uno', 'una', 'e', 'ed', 'in', 'nel', 'nella', 'nei', 'negli', 'nelle', 'per', 'con', 'senza', 'su', 'sul', 'sulla', 'sui', 'sugli', 'sulle', 'da', 'dal', 'dalla', 'dai', 'dagli', 'dalle', 'del', 'della', 'dei', 'degli', 'delle', 'al', 'alla', 'ai', 'agli', 'alle', 'che', 'come', 'più', 'ma', 'suo', 'sua', 'suoi', 'sue', 'fai', 'trading', 'guadagna', 'credito', 'mercati', 'globali', 'commissioni', 'conto', 'ora', 'gratis', 'bonus', 'ottieni', 'fino', 'zero', 'doppio', 'rimborso', 'prime', 'operazioni', 'giornaliere'],
  'nl': ['de', 'het', 'een', 'en', 'in', 'voor', 'met', 'zonder', 'op', 'uit', 'bij', 'naar', 'tot', 'over', 'om', 'te', 'van', 'dat', 'die', 'zoals', 'meer', 'maar', 'zijn', 'haar', 'hun', 'uw', 'je', 'jouw', 'begin', 'handelen', 'handel', 'verdien', 'tegoed', 'dubbele', 'terugbetalingen', 'eerste', 'transacties', 'dagelijks', 'commissie', 'rekening', 'nu', 'gratis', 'bonus', 'krijg', 'ontvang'],
  'id': ['yang', 'di', 'dan', 'dari', 'ini', 'itu', 'untuk', 'dalam', 'ke', 'dengan', 'tanpa', 'pada', 'oleh', 'sebagai', 'lebih', 'hanya', 'anda', 'kamu', 'kita', 'kami', 'bisa', 'dapat', 'akan', 'sudah', 'setelah', 'saat', 'sekarang', 'banyak', 'semua', 'daftar', 'dapatkan', 'bonus', 'selamat', 'datang', 'akun', 'gratis', 'poin', 'hingga', 'komisi', 'mulai', 'uang', 'trading', 'bertransaksi', 'rabat', 'ganda', 'pertama', 'setiap', 'hari'],
  'ms': ['yang', 'di', 'dan', 'dari', 'ini', 'itu', 'untuk', 'dalam', 'ke', 'dengan', 'tanpa', 'pada', 'oleh', 'sebagai', 'lebih', 'hanya', 'anda', 'awak', 'kita', 'kami', 'boleh', 'dapat', 'akan', 'sudah', 'selepas', 'saat', 'sekarang', 'banyak', 'semua', 'daftar', 'dapatkan', 'bonus', 'selamat', 'datang', 'akaun', 'percuma', 'mata', 'sehingga', 'komisen', 'mula', 'wang', 'berdagang', 'rebat', 'berganda', 'dagangan', 'pertama', 'setiap', 'hari'],
  'pl': ['w', 'we', 'z', 'ze', 'na', 'do', 'i', 'oraz', 'dla', 'o', 'od', 'po', 'za', 'ze', 'przez', 'bez', 'jak', 'jako', 'ale', 'lub', 'czy', 'się', 'ten', 'ta', 'to', 'te', 'tych', 'rozpocznij', 'handel', 'handluj', 'zdobywaj', 'kredyt', 'podwójne', 'rabaty', 'pierwsze', 'transakcje', 'dziennie', 'rynkach', 'globalnych', 'konto', 'teraz', 'darmowe', 'punkty', 'bonus', 'bonusu', 'zdobądź', 'prowizji'],
  'cs': ['v', 've', 'z', 'ze', 'na', 'do', 'a', 'i', 'pro', 'o', 'od', 'po', 'za', 'přes', 'bez', 'jak', 'jako', 'ale', 'nebo', 'se', 'si', 'tento', 'tato', 'toto', 'tyto', 'začněte', 'obchodovat', 'obchodujte', 'získejte', 'kredit', 'dvojnásobné', 'vrácení', 'vaše', 'první', 'obchody', 'denně', 'nulovými', 'poplatky', 'účet', 'nyní', 'zdarma', 'body', 'bonus'],
  'sk': ['v', 'vo', 'z', 'zo', 'na', 'do', 'a', 'i', 'pre', 'o', 'od', 'po', 'za', 'cez', 'bez', 'ako', 'ale', 'alebo', 'sa', 'si', 'tento', 'táto', 'toto', 'tieto', 'začnite', 'obchodovať', 'obchodujte', 'získajte', 'kredit', 'dvojnásobné', 'vrátenie', 'vaše', 'prvé', 'obchody', 'denne', 'poplatkami', 'účet', 'teraz', 'zadarmo', 'body', 'bonus'],
  'hr': ['u', 'na', 'za', 'i', 's', 'sa', 'od', 'do', 'o', 'po', 'k', 'ka', 'kod', 'pri', 'prema', 'kroz', 'bez', 'zbog', 'iz', 'trgujte', 'zaradite', 'kredit', 'dvostruki', 'povrat', 'vaše', 'prve', 'trgovine', 'dnevno', 'račun', 'sada', 'besplatno', 'bodovi', 'bonus'],
  'hu': ['a', 'az', 'és', 'egy', 'hogy', 'nem', 'van', 'volt', 'lesz', 'meg', 'el', 'ki', 'be', 'le', 'fel', 'csak', 'vagy', 'mint', 'ha', 'már', 'itt', 'ott', 'kezdjen', 'kereskedni', 'kereskedj', 'keress', 'kreditet', 'dupla', 'visszatérítés', 'napi', 'első', 'kereskedésedre', 'most', 'számla', 'ingyenes', 'pontok', 'bónusz', 'bónuszt', 'szerezzen'],
  'ro': ['și', 'si', 'în', 'in', 'la', 'pe', 'de', 'cu', 'fără', 'fara', 'pentru', 'din', 'spre', 'despre', 'un', 'o', 'unui', 'unei', 'care', 'ce', 'cum', 'mai', 'dar', 'sau', 'începeți', 'începe', 'tranzacționați', 'câștigați', 'rambursări', 'duble', 'tranzacții', 'zilnice', 'astăzi', 'cont', 'acum', 'gratuit', 'puncte', 'bonus', 'obțineți'],
  'tr': ['ve', 'veya', 'ile', 'için', 'icin', 'bir', 'bu', 'şu', 'o', 'da', 'de', 'daha', 'en', 'gibi', 'kadar', 'sonra', 'önce', 'sıfır', 'sifir', 'komisyonla', 'küresel', 'piyasalarda', 'işlem', 'islem', 'yapın', 'yapin', 'hesap', 'şimdi', 'ücretsiz', 'bonus', 'kazanın'],
  'da': ['og', 'i', 'på', 'til', 'for', 'med', 'uden', 'af', 'om', 'fra', 'ved', 'under', 'over', 'en', 'et', 'den', 'det', 'de', 'som', 'der', 'ikke', 'men', 'eller', 'da', 'få', 'tilmeld', 'start', 'begynd', 'handl', 'tjen', 'kredit', 'dobbelt', 'refusion', 'dine', 'første', 'handler', 'dagligt', 'konto', 'nu', 'gratis', 'bonus', 'gebyr', 'op', 'nul'],
  'no': ['og', 'i', 'på', 'til', 'for', 'med', 'uten', 'av', 'om', 'fra', 'ved', 'under', 'over', 'en', 'et', 'den', 'det', 'de', 'som', 'der', 'ikke', 'men', 'eller', 'da', 'få', 'registrer', 'start', 'begynn', 'handle', 'tjen', 'kreditt', 'dobbel', 'refusjon', 'dine', 'første', 'handler', 'daglig', 'konto', 'nå', 'gratis', 'bonus', 'gebyrer', 'opp', 'opptil', 'null'],
  'sv': ['och', 'i', 'på', 'till', 'för', 'med', 'utan', 'av', 'om', 'från', 'vid', 'under', 'över', 'en', 'ett', 'den', 'det', 'de', 'som', 'inte', 'men', 'eller', 'börja', 'handla', 'globala', 'tillgångar', 'idag', 'konto', 'nu', 'gratis', 'bonus', 'courtage', 'upp', 'noll'],
  'fi': ['ja', 'on', 'ei', 'se', 'että', 'tai', 'mutta', 'kuin', 'kun', 'jos', 'myös', 'aloita', 'kaupankäynti', 'ilman', 'palkkioita', 'tili', 'nyt', 'ilmainen', 'bonus', 'bonuksen', 'saat', 'jopa'],
  'en': ['the', 'and', 'to', 'of', 'a', 'in', 'is', 'that', 'for', 'you', 'it', 'with', 'on', 'as', 'are', 'be', 'this', 'from', 'at', 'have', 'your', 'or', 'by', 'one', 'all', 'not', 'new', 'start', 'trading', 'trade', 'earn', 'credit', 'double', 'rebates', 'first', 'trades', 'daily', 'global', 'markets', 'zero', 'commission', 'account', 'now', 'free', 'points', 'bonus', 'get']
};

const LanguageDetector = {
  // 1. Detect from Node Name (Highest accuracy if designer or prior plugin named the frame)
  detectFromName(name) {
    if (!name || typeof name !== 'string') return null;
    const n = name.trim().toLowerCase();

    // Direct locale match (e.g. "en-US", "ar-AR", "in-ID", "banner_en-us")
    for (const [code, loc] of Object.entries(I18N_LOCALE_MAP)) {
      const locL = loc.toLowerCase();
      const reg = new RegExp(`(^|[\\s_\\-.\\[\\]/])${locL}([\\s_\\-.\\[\\]/]|$)`, 'i');
      if (reg.test(n)) {
        return { code, locale: loc, confidence: 'high', source: 'name-locale' };
      }
    }

    // Chinese language name hints
    const nameMapCn = [
      { k: '简体中文', loc: 'zh-CN', c: 'zh-CN' }, { k: '简中', loc: 'zh-CN', c: 'zh-CN' },
      { k: '繁体中文', loc: 'zh-TW', c: 'zh-TW' }, { k: '中文繁体', loc: 'zh-TW', c: 'zh-TW' }, { k: '繁中', loc: 'zh-TW', c: 'zh-TW' },
      { k: '阿拉伯', loc: 'ar-AR', c: 'ar' }, { k: '保加利亚', loc: 'bg-BG', c: 'bg' },
      { k: '捷克', loc: 'cs-CZ', c: 'cs' }, { k: '丹麦', loc: 'da-DK', c: 'da' },
      { k: '德语', loc: 'de-DE', c: 'de' }, { k: '德文', loc: 'de-DE', c: 'de' },
      { k: '希腊', loc: 'el-GR', c: 'el' }, { k: '英语', loc: 'en-US', c: 'en' }, { k: '英文', loc: 'en-US', c: 'en' },
      { k: '西班牙', loc: 'es-ES', c: 'es' }, { k: '西语', loc: 'es-ES', c: 'es' },
      { k: '芬兰', loc: 'fi-FI', c: 'fi' }, { k: '法语', loc: 'fr-FR', c: 'fr' }, { k: '法文', loc: 'fr-FR', c: 'fr' },
      { k: '希伯来', loc: 'he-IL', c: 'he' }, { k: '印地', loc: 'hi-IN', c: 'hi' },
      { k: '克罗地亚', loc: 'hr-HR', c: 'hr' }, { k: '匈牙利', loc: 'hu-HU', c: 'hu' },
      { k: '印尼', loc: 'in-ID', c: 'id' }, { k: '意大利', loc: 'it-IT', c: 'it' }, { k: '意语', loc: 'it-IT', c: 'it' },
      { k: '日语', loc: 'ja-JP', c: 'ja' }, { k: '日文', loc: 'ja-JP', c: 'ja' },
      { k: '韩语', loc: 'ko-KR', c: 'ko' }, { k: '韩文', loc: 'ko-KR', c: 'ko' },
      { k: '马来', loc: 'ms-MY', c: 'ms' }, { k: '荷兰', loc: 'nl-NL', c: 'nl' },
      { k: '挪威', loc: 'no-NO', c: 'no' }, { k: '波兰', loc: 'pl-PL', c: 'pl' },
      { k: '葡萄牙', loc: 'pt-PT', c: 'pt' }, { k: '葡语', loc: 'pt-PT', c: 'pt' }, { k: '巴西葡', loc: 'pt-BR', c: 'pt-BR' },
      { k: '罗马尼亚', loc: 'ro-RO', c: 'ro' }, { k: '俄语', loc: 'ru-RU', c: 'ru' }, { k: '俄文', loc: 'ru-RU', c: 'ru' },
      { k: '斯洛伐克', loc: 'sk-SK', c: 'sk' }, { k: '斯洛文尼', loc: 'sl-SI', c: 'sl' },
      { k: '瑞典', loc: 'sv-SE', c: 'sv' }, { k: '泰语', loc: 'th-TH', c: 'th' }, { k: '泰文', loc: 'th-TH', c: 'th' },
      { k: '土耳其', loc: 'tr-TR', c: 'tr' }, { k: '乌克兰', loc: 'uk-UA', c: 'uk' },
      { k: '越南', loc: 'vi-VN', c: 'vi' }, { k: '越文', loc: 'vi-VN', c: 'vi' },
      { k: '立陶宛', loc: 'lt-LT', c: 'lt' }, { k: '爱沙尼亚', loc: 'et-EE', c: 'et' },
      { k: '冰岛', loc: 'is-IS', c: 'is' }, { k: '爱尔兰', loc: 'ga-IE', c: 'ga' },
      { k: '塞尔维亚', loc: 'sr-RS', c: 'sr' }, { k: '赛尔维亚', loc: 'sr-RS', c: 'sr' }
    ];
    for (const item of nameMapCn) {
      if (n.includes(item.k)) {
        return { code: item.c, locale: item.loc, confidence: 'high', source: 'name-cn' };
      }
    }

    // English language name hints
    const nameMapEn = [
      { k: 'arabic', loc: 'ar-AR', c: 'ar' }, { k: 'bulgarian', loc: 'bg-BG', c: 'bg' },
      { k: 'czech', loc: 'cs-CZ', c: 'cs' }, { k: 'danish', loc: 'da-DK', c: 'da' },
      { k: 'german', loc: 'de-DE', c: 'de' }, { k: 'greek', loc: 'el-GR', c: 'el' },
      { k: 'english', loc: 'en-US', c: 'en' }, { k: 'spanish', loc: 'es-ES', c: 'es' },
      { k: 'finnish', loc: 'fi-FI', c: 'fi' }, { k: 'french', loc: 'fr-FR', c: 'fr' },
      { k: 'hebrew', loc: 'he-IL', c: 'he' }, { k: 'hindi', loc: 'hi-IN', c: 'hi' },
      { k: 'croatian', loc: 'hr-HR', c: 'hr' }, { k: 'hungarian', loc: 'hu-HU', c: 'hu' },
      { k: 'indonesian', loc: 'in-ID', c: 'id' }, { k: 'italian', loc: 'it-IT', c: 'it' },
      { k: 'japanese', loc: 'ja-JP', c: 'ja' }, { k: 'korean', loc: 'ko-KR', c: 'ko' },
      { k: 'malay', loc: 'ms-MY', c: 'ms' }, { k: 'dutch', loc: 'nl-NL', c: 'nl' },
      { k: 'norwegian', loc: 'no-NO', c: 'no' }, { k: 'polish', loc: 'pl-PL', c: 'pl' },
      { k: 'portuguese', loc: 'pt-PT', c: 'pt' }, { k: 'romanian', loc: 'ro-RO', c: 'ro' },
      { k: 'russian', loc: 'ru-RU', c: 'ru' }, { k: 'slovak', loc: 'sk-SK', c: 'sk' },
      { k: 'slovenian', loc: 'sl-SI', c: 'sl' }, { k: 'swedish', loc: 'sv-SE', c: 'sv' },
      { k: 'thai', loc: 'th-TH', c: 'th' }, { k: 'turkish', loc: 'tr-TR', c: 'tr' },
      { k: 'ukrainian', loc: 'uk-UA', c: 'uk' }, { k: 'vietnamese', loc: 'vi-VN', c: 'vi' }
    ];
    for (const item of nameMapEn) {
      if (n.includes(item.k)) {
        return { code: item.c, locale: item.loc, confidence: 'high', source: 'name-en' };
      }
    }

    // Token match for 2-letter codes: e.g. "banner_en", "icon-ar", "es_01"
    for (const [code, loc] of Object.entries(I18N_LOCALE_MAP)) {
      if (code.length === 2) {
        const reg = new RegExp(`(^|[\\s_\\-.\\[\\]/])${code}([\\s_\\-.\\[\\]/]|$)`, 'i');
        if (reg.test(n)) {
          return { code, locale: loc, confidence: 'medium', source: 'name-code' };
        }
      }
    }

    return null;
  },

  // 2. Comprehensive Multi-layer Detection (Name + Text + Script + Diacritics + Stopwords)
  detect(text, artboardName = '') {
    // Check node name first
    const fromName = this.detectFromName(artboardName);
    if (fromName && fromName.confidence === 'high') {
      return fromName;
    }

    if (!text || typeof text !== 'string') {
      return fromName || { code: 'en', locale: 'en-US', confidence: 'low', source: 'default' };
    }
    const clean = text.trim();
    if (!clean) {
      return fromName || { code: 'en', locale: 'en-US', confidence: 'low', source: 'default' };
    }

    // 1. Script-based detection (100% precision)
    // Arabic
    if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(clean)) {
      return { code: 'ar', locale: 'ar-AR', confidence: 'high', source: 'script-arabic' };
    }
    // Hebrew
    if (/[\u0590-\u05FF]/.test(clean)) {
      return { code: 'he', locale: 'he-IL', confidence: 'high', source: 'script-hebrew' };
    }
    // Thai
    if (/[\u0E00-\u0E7F]/.test(clean)) {
      return { code: 'th', locale: 'th-TH', confidence: 'high', source: 'script-thai' };
    }
    // Hindi / Devanagari
    if (/[\u0900-\u097F]/.test(clean)) {
      return { code: 'hi', locale: 'hi-IN', confidence: 'high', source: 'script-hindi' };
    }
    // Bengali
    if (/[\u0980-\u09FF]/.test(clean)) {
      return { code: 'bn', locale: 'bn-BD', confidence: 'high', source: 'script-bengali' };
    }
    // Burmese
    if (/[\u1000-\u109F]/.test(clean)) {
      return { code: 'my', locale: 'my-MM', confidence: 'high', source: 'script-burmese' };
    }
    // Khmer
    if (/[\u1780-\u17FF]/.test(clean)) {
      return { code: 'km', locale: 'km-KH', confidence: 'high', source: 'script-khmer' };
    }
    // Korean
    if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(clean)) {
      return { code: 'ko', locale: 'ko-KR', confidence: 'high', source: 'script-korean' };
    }
    // Japanese (Hiragana/Katakana)
    if (/[\u3040-\u309F\u30A0-\u30FF]/.test(clean)) {
      return { code: 'ja', locale: 'ja-JP', confidence: 'high', source: 'script-japanese' };
    }
    // Greek
    if (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(clean)) {
      return { code: 'el', locale: 'el-GR', confidence: 'high', source: 'script-greek' };
    }
    // Cyrillic family
    if (/[\u0400-\u04FF]/.test(clean)) {
      if (/[іїєґІЇЄҐ]/.test(clean)) return { code: 'uk', locale: 'uk-UA', confidence: 'high', source: 'script-ukrainian' };
      if (/[ђјљњћџЂЈЉЊЋЏ]/.test(clean)) return { code: 'sr', locale: 'sr-RS', confidence: 'high', source: 'script-serbian' };
      if (/[ъЪ]/.test(clean) || /\b(търгувайте|печелете|възстановяване|дневно|точки|регистрирайте|лева|вземете)\b/i.test(clean)) {
        return { code: 'bg', locale: 'bg-BG', confidence: 'high', source: 'script-bulgarian' };
      }
      return { code: 'ru', locale: 'ru-RU', confidence: 'high', source: 'script-russian' };
    }

    // 2. High-specificity Diacritics & Core Overseas Vocabulary
    // German (check before diacritics to catch words like täglich without confusing Slovak ä)
    if (/[ß]/.test(clean) || /\b(rückerstattung|guthaben|verdienen|täglich|gebühren|handeln\s+&\s+guthaben)\b/i.test(clean)) {
      return { code: 'de', locale: 'de-DE', confidence: 'high', source: 'diacritic-german' };
    }
    // Vietnamese
    if (/[\u1EA0-\u1EF9đĐ]/.test(clean)) {
      return { code: 'vi', locale: 'vi-VN', confidence: 'high', source: 'diacritic-vietnamese' };
    }
    // Turkish
    if (/[ğĞıİşŞ]/.test(clean)) {
      return { code: 'tr', locale: 'tr-TR', confidence: 'high', source: 'diacritic-turkish' };
    }
    // Slovak vs Czech
    if (/[ťŤďĎľĽĺĹŕŔôÔ]/.test(clean) || /\b(dvojnásobné\s+vrátenie|prvé\s+obchody|denne|získajte|poplatkami)\b/i.test(clean)) {
      return { code: 'sk', locale: 'sk-SK', confidence: 'high', source: 'diacritic-slovak' };
    }
    if (/[řŘůŮěĚ]/.test(clean) || /\b(dvojnásobné\s+vrácení|první\s+obchody|denně|získejte)\b/i.test(clean)) {
      return { code: 'cs', locale: 'cs-CZ', confidence: 'high', source: 'diacritic-czech' };
    }
    // Polish
    if (/[łŁąĄęĘśŚźŹżŻńŃćĆ]/.test(clean) || /\b(handluj|zdobywaj|podwójne\s+rabaty|transakcje\s+dziennie)\b/i.test(clean)) {
      return { code: 'pl', locale: 'pl-PL', confidence: 'high', source: 'diacritic-polish' };
    }
    // Croatian
    if (/[čČćĆđĐšŠžŽ]/.test(clean) || /\b(trgujte|zaradite|dvostruki\s+povrat|prve\s+3\s+trgovine|dnevno)\b/i.test(clean)) {
      return { code: 'hr', locale: 'hr-HR', confidence: 'high', source: 'diacritic-croatian' };
    }
    // Hungarian
    if (/[őŐűŰ]/.test(clean) || /\b(kereskedj|keress|kreditet|dupla\s+visszatérítés|első\s+3\s+kereskedésedre)\b/i.test(clean)) {
      return { code: 'hu', locale: 'hu-HU', confidence: 'high', source: 'diacritic-hungarian' };
    }
    // Romanian
    if (/[ăĂșȘțȚâÂîÎ]/.test(clean) || /\b(tranzacționați|câștigați|rambursări\s+duble|tranzacții\s+zilnice)\b/i.test(clean)) {
      return { code: 'ro', locale: 'ro-RO', confidence: 'high', source: 'diacritic-romanian' };
    }
    // Spanish
    if (/[ñÑ¿¡]/.test(clean) || /\b(reembolso\s+doble|primeras\s+3\s+operaciones|diarias|gana\s+crédito)\b/i.test(clean)) {
      return { code: 'es', locale: 'es-ES', confidence: 'high', source: 'diacritic-spanish' };
    }
    // Portuguese
    if (/[ãõÃÕ]/.test(clean) || /\b(reembolso\s+duplo|primeiras\s+3\s+negociações|diárias|ganhe\s+crédito)\b/i.test(clean)) {
      return { code: 'pt', locale: 'pt-PT', confidence: 'high', source: 'diacritic-portuguese' };
    }
    // French
    if (/[œŒ]/.test(clean) || /\b(remboursement|premières\s+transactions|quotidiennes|gagnez\s+du\s+crédit)\b/i.test(clean)) {
      return { code: 'fr', locale: 'fr-FR', confidence: 'high', source: 'diacritic-french' };
    }
    // Italian
    if (/\b(doppio\s+rimborso|prime\s+3\s+operazioni|giornaliere|guadagna\s+credito)\b/i.test(clean)) {
      return { code: 'it', locale: 'it-IT', confidence: 'high', source: 'vocab-italian' };
    }
    // Dutch
    if (/\b(dubbele\s+terugbetalingen|eerste\s+3\s+transacties|dagelijks|verdien\s+tegoed)\b/i.test(clean)) {
      return { code: 'nl', locale: 'nl-NL', confidence: 'high', source: 'vocab-dutch' };
    }

    // Nordic: Danish vs Norwegian vs Swedish vs Finnish
    if (/\b(dobbelt|refusion|dagligt|handl|tilmeld|begynd)\b/i.test(clean)) {
      return { code: 'da', locale: 'da-DK', confidence: 'high', source: 'nordic-danish' };
    }
    if (/\b(kreditt|dobbel|refusjon|daglig|opptil|gebyrer|nå|uten)\b/i.test(clean)) {
      return { code: 'no', locale: 'no-NO', confidence: 'high', source: 'nordic-norwegian' };
    }
    if (/(och|upp|börja|courtage|tillgångar)/i.test(clean) || (/[äöÄÖ]/.test(clean) && /(och|få|till|idag|noll|handla)/i.test(clean))) {
      return { code: 'sv', locale: 'sv-SE', confidence: 'high', source: 'nordic-swedish' };
    }
    if (/[äöÄÖ]/.test(clean) && /(ja|on|ei|aloita|ilman|palkkioita|bonuksen)/i.test(clean)) {
      return { code: 'fi', locale: 'fi-FI', confidence: 'high', source: 'nordic-finnish' };
    }

    // Southeast Asian: Malay vs Indonesian
    if (/\b(sehingga|komisen|akaun|boleh|wang|mula|berdagang|rebat|berganda|dagangan)\b/i.test(clean)) {
      return { code: 'ms', locale: 'ms-MY', confidence: 'high', source: 'vocab-malay' };
    }
    if (/\b(hingga|komisi|mulai|akun|bisa|rabat|ganda|bertransaksi)\b/i.test(clean)) {
      return { code: 'id', locale: 'in-ID', confidence: 'high', source: 'vocab-indonesian' };
    }

    // 3. Token frequency matching across comprehensive stopwords
    const cleanLower = clean.toLowerCase();
    const words = cleanLower.split(/[\s,.;:!?_()\-\[\]/\\"'<>+=0-9]+/);
    const wordSet = new Set(words);

    let bestLang = null;
    let maxHits = 0;

    for (const [lang, swList] of Object.entries(STOPWORDS)) {
      let hits = 0;
      for (const sw of swList) {
        if (wordSet.has(sw)) {
          hits += sw.length >= 4 ? 3 : 1;
        }
      }
      if (hits > maxHits) {
        maxHits = hits;
        bestLang = lang;
      }
    }

    if (bestLang && maxHits >= 2) {
      return {
        code: bestLang,
        locale: I18N_LOCALE_MAP[bestLang] || bestLang,
        confidence: maxHits >= 4 ? 'high' : 'medium',
        source: 'stopwords'
      };
    }

    // 4. Chinese Character Check (Evaluated only after Latin/Cyrillic checks to prevent false-positives on overseas banners with Chinese disclaimers)
    const cjkMatches = clean.match(/[\u4E00-\u9FFF]/g) || [];
    const cjkCount = cjkMatches.length;
    if (cjkCount > 0) {
      if (/[們這為與會對發點讓國個從經時現動進註冊體獲無關聯開電腦線購資訊頁面]/.test(clean)) {
        return { code: 'zh-TW', locale: 'zh-TW', confidence: 'high', source: 'script-traditional-chinese' };
      }
      return { code: 'zh-CN', locale: 'zh-CN', confidence: 'high', source: 'script-simplified-chinese' };
    }

    // If node name had a lower confidence match, fallback to it
    if (fromName) return fromName;

    return { code: 'en', locale: 'en-US', confidence: 'low', source: 'default' };
  }
};


// =====================================================================
// 5. PROTOCOL & MESSAGE DISPATCHER
// =====================================================================
function sendToUI(response) {
  figma.ui.postMessage(response);
}

// Modular Feature Handlers Registry
// =====================================================================
// COLOR ADJUSTMENT LOGIC
// =====================================================================
const OriginalColorState = new Map();
let cachedColorNodes = null;
let currentColorVersion = 0;

function revertActiveColorPreview() {
  if (OriginalColorState.size === 0) {
    cachedColorNodes = null;
    return;
  }
  for (const [, original] of OriginalColorState.entries()) {
    try {
      const node = original.node;
      if (node && !node.removed) {
        if ('fills' in node && Array.isArray(original.fills)) {
          node.fills = original.fills;
        }
        if ('strokes' in node && Array.isArray(original.strokes)) {
          node.strokes = original.strokes;
        }
      }
    } catch (e) {}
  }
  OriginalColorState.clear();
  cachedColorNodes = null;
}

figma.on('selectionchange', () => {
  currentColorVersion++;
  revertActiveColorPreview();
});

figma.on('currentpagechange', () => {
  currentColorVersion++;
  revertActiveColorPreview();
});

figma.on('close', () => {
  revertActiveColorPreview();
});

function rgbToHsl(r, g, b) {
  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToRgb(h, s, l) {
  let r, g, b;
  h = ((h % 360) + 360) % 360;
  h /= 360;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    let q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    let p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return {
    r: Math.max(0, Math.min(1, r)),
    g: Math.max(0, Math.min(1, g)),
    b: Math.max(0, Math.min(1, b))
  };
}

function clonePaints(paints) {
  if (!Array.isArray(paints)) return [];
  return paints.map(p => {
    if (p.type === 'SOLID' && p.color) {
      return {
        ...p,
        color: { r: p.color.r, g: p.color.g, b: p.color.b }
      };
    } else if (p.gradientStops && Array.isArray(p.gradientStops)) {
      return {
        ...p,
        gradientStops: p.gradientStops.map(s => ({
          ...s,
          color: { r: s.color.r, g: s.color.g, b: s.color.b, a: s.color.a !== undefined ? s.color.a : 1 }
        }))
      };
    }
    return { ...p };
  });
}

function hexToRgb01(hex) {
  if (!hex) return null;
  hex = hex.replace('#', '').trim();
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  if (hex.length !== 6) return null;
  return {
    r: parseInt(hex.substring(0, 2), 16) / 255,
    g: parseInt(hex.substring(2, 4), 16) / 255,
    b: parseInt(hex.substring(4, 6), 16) / 255
  };
}

function isColorClose(c1, c2, tolerance = 18) {
  if (!c1 || !c2) return false;
  const rDiff = Math.abs(Math.round(c1.r * 255) - Math.round(c2.r * 255));
  const gDiff = Math.abs(Math.round(c1.g * 255) - Math.round(c2.g * 255));
  const bDiff = Math.abs(Math.round(c1.b * 255) - Math.round(c2.b * 255));
  return (rDiff + gDiff + bDiff) <= tolerance;
}

function adjustColorPaint(paint, offsetHue, offsetSat, offsetLit, protectNeutrals = true) {
  if (paint.type === 'SOLID') {
    const hsl = rgbToHsl(paint.color.r, paint.color.g, paint.color.b);

    // If protectNeutrals is on, preserve pure white, pure black, and low-saturation grays
    if (protectNeutrals) {
      const isPureWhite = (paint.color.r > 0.96 && paint.color.g > 0.96 && paint.color.b > 0.96) || hsl.l > 0.97;
      const isPureBlack = (paint.color.r < 0.08 && paint.color.g < 0.08 && paint.color.b < 0.08) || hsl.l < 0.04;
      const isNeutralGray = hsl.s < 0.08;
      if (isPureWhite || isPureBlack || isNeutralGray) {
        return paint; // Protect neutral background/text
      }
    }

    let newH = (hsl.h + offsetHue) % 360;
    if (newH < 0) newH += 360;
    let newS = Math.max(0, Math.min(1, hsl.s + offsetSat / 100));
    let newL = Math.max(0, Math.min(1, hsl.l + offsetLit / 100));
    // Extreme color compensation: allow tinting pure black when protectNeutrals is off
    if (!protectNeutrals && hsl.l < 0.05 && (offsetSat > 0 || offsetHue !== 0)) {
      newL = Math.max(0.12, newL);
    }
    const newRgb = hslToRgb(newH, newS, newL);
    return { ...paint, color: newRgb };
  } else if (paint.type && paint.type.startsWith('GRADIENT_') && Array.isArray(paint.gradientStops)) {
    const newStops = paint.gradientStops.map(stop => {
      const hsl = rgbToHsl(stop.color.r, stop.color.g, stop.color.b);
      if (protectNeutrals) {
        const isPureWhite = (stop.color.r > 0.96 && stop.color.g > 0.96 && stop.color.b > 0.96) || hsl.l > 0.97;
        const isPureBlack = (stop.color.r < 0.08 && stop.color.g < 0.08 && stop.color.b < 0.08) || hsl.l < 0.04;
        const isNeutralGray = hsl.s < 0.08;
        if (isPureWhite || isPureBlack || isNeutralGray) {
          return stop;
        }
      }
      let newH = (hsl.h + offsetHue) % 360;
      if (newH < 0) newH += 360;
      let newS = Math.max(0, Math.min(1, hsl.s + offsetSat / 100));
      let newL = Math.max(0, Math.min(1, hsl.l + offsetLit / 100));
      const newRgb = hslToRgb(newH, newS, newL);
      return {
        ...stop,
        color: {
          r: newRgb.r,
          g: newRgb.g,
          b: newRgb.b,
          a: stop.color.a !== undefined ? stop.color.a : 1
        }
      };
    });
    return { ...paint, gradientStops: newStops };
  }
  return paint;
}

function adjustPaints(paints, offsetHue, offsetSat, offsetLit, protectNeutrals = true) {
  if (!Array.isArray(paints)) return paints;
  return paints.map(p => adjustColorPaint(p, offsetHue, offsetSat, offsetLit, protectNeutrals));
}

function recolorPaintToTone(paint, baseHsl, targetHsl) {
  if (!paint || !baseHsl || !targetHsl) return paint;

  function remapColor(color) {
    if (!color) return color;
    const hsl = rgbToHsl(color.r, color.g, color.b);

    // 1. Absolute Neutral Protection (Pure White, Pure Black, Neutral Gray, Off-White card bases, typography)
    const isPureWhite = color.r > 0.96 && color.g > 0.96 && color.b > 0.96;
    const isPureBlack = color.r < 0.08 && color.g < 0.08 && color.b < 0.08;
    const isNeutralGray = hsl.s < 0.08;
    if (isPureWhite || isPureBlack || isNeutralGray) {
      return color; // Retain crisp neutrals unchanged
    }

    // 2. Harmonic Angle Shift relative to base theme color
    let offsetFromBase = hsl.h - baseHsl.h;
    if (offsetFromBase > 180) offsetFromBase -= 360;
    if (offsetFromBase < -180) offsetFromBase += 360;

    // Elements in the primary family (offset within 40 degrees) converge tightly on the target hue
    // Elements that are secondary/accent maintain their harmonic relationship
    let newH;
    if (Math.abs(offsetFromBase) <= 40) {
      // Primary family: button, light container, border, active state
      newH = (targetHsl.h + offsetFromBase * 0.35 + 720) % 360;
    } else {
      // Secondary/Accents: maintain full harmonic relation
      newH = (targetHsl.h + offsetFromBase + 720) % 360;
    }

    // 3. New Saturation: scale proportionally to target vibrancy
    let newS = hsl.s;
    if (baseHsl.s > 0.15) {
      const sRatio = targetHsl.s / baseHsl.s;
      newS = Math.max(0.06, Math.min(1, hsl.s * Math.max(0.5, Math.min(1.8, sRatio))));
    } else {
      newS = Math.max(0.06, Math.min(1, hsl.s + (targetHsl.s - baseHsl.s)));
    }

    // 4. New Lightness: adaptive curve preservation
    const deltaL = targetHsl.l - baseHsl.l;
    const factor = Math.max(0, 1 - Math.abs(hsl.l - 0.5) * 1.6);
    let newL = Math.max(0.04, Math.min(0.96, hsl.l + deltaL * factor));

    return hslToRgb(newH, newS, newL);
  }

  if (paint.type === 'SOLID') {
    const newColor = remapColor(paint.color);
    return { ...paint, color: newColor };
  } else if (paint.type && paint.type.startsWith('GRADIENT_') && Array.isArray(paint.gradientStops)) {
    const newStops = paint.gradientStops.map(stop => {
      const newColor = remapColor(stop.color);
      return {
        ...stop,
        color: {
          r: newColor.r,
          g: newColor.g,
          b: newColor.b,
          a: stop.color.a !== undefined ? stop.color.a : 1
        }
      };
    });
    return { ...paint, gradientStops: newStops };
  }
  return paint;
}

function getAllColorNodes(nodes) {
  const map = new Map();
  function walk(node) {
    if (('fills' in node && node.fills !== figma.mixed && Array.isArray(node.fills) && node.fills.length > 0) || 
        ('strokes' in node && node.strokes !== figma.mixed && Array.isArray(node.strokes) && node.strokes.length > 0)) {
      if (!map.has(node.id)) {
        map.set(node.id, node);
      }
    }
    if ('children' in node) {
      for (const child of node.children) {
        walk(child);
      }
    }
  }
  for (const n of (nodes || figma.currentPage.selection)) {
    walk(n);
  }
  return Array.from(map.values());
}

function getCachedColorNodes() {
  if (!cachedColorNodes) {
    cachedColorNodes = getAllColorNodes(figma.currentPage.selection);
  }
  return cachedColorNodes;
}

const NativeLineHeightCache = new Map();

async function getExactDefaultLineHeight(fontName, fontSize) {
  const key = `${fontName.family}_${fontName.style}_${fontSize}`;
  if (NativeLineHeightCache.has(key)) {
    return NativeLineHeightCache.get(key);
  }

  try {
    await figma.loadFontAsync(fontName);
    const testNode = figma.createText();
    testNode.fontName = fontName;
    testNode.fontSize = fontSize;
    testNode.characters = 'Ag';
    testNode.lineHeight = { unit: 'AUTO' };
    testNode.textAutoResize = 'WIDTH_AND_HEIGHT';
    
    const rawHeight = testNode.height;
    testNode.remove();
    
    // Exact native line height value from Figma's font layout engine
    const exactVal = Math.round(rawHeight * 100) / 100;
    NativeLineHeightCache.set(key, exactVal);
    return exactVal;
  } catch (e) {
    console.error('[Get Native LineHeight Error]', e);
    return Math.round(fontSize * 1.2);
  }
}

// =====================================================================
// SMART MOCK ENGINE (Context-Aware & Semantic-Driven)
// =====================================================================
const SmartMockEngine = {
  CHINESE_NAMES: ['张伟', '王芳', '李娜', '刘洋', '陈杰', '杨敏', '赵敏', '周强', '徐磊', '孙悦', '林晨', '黄博', '吴昊', '朱婷', '何静', '高飞', '郭涛', '马超', '唐雪', '范文'],
  ENGLISH_NAMES: ['Alex Morgan', 'Sarah Jenkins', 'Michael Chang', 'Jessica Taylor', 'David Miller', 'Emma Watson', 'James Wilson', 'Olivia Brown', 'Daniel Craig', 'Sophia Garcia'],
  CITIES: ['北京市朝阳区', '上海市浦东新区', '深圳市南山区', '广州市天河区', '杭州市西湖区', '成都市高新区', '武汉市武昌区', '南京市玄武区', '苏州市工业园区'],
  GLOBAL_CITIES: ['New York, US', 'London, UK', 'Tokyo, Japan', 'Singapore', 'Paris, France', 'Sydney, Australia', 'Berlin, Germany', 'Toronto, Canada', 'Seoul, Korea'],
  COMPANIES: ['字节跳动', '腾讯科技', '阿里巴巴', '美团点评', '蚂蚁集团', '小红书', '商汤科技', '米哈游', '快手科技', '微软中国', '谷歌中国', '苹果公司'],
  JOB_TITLES: ['高级产品经理', '全栈开发工程师', '资深视觉设计师', '运营总监', '技术专家', '用户增长负责人', '系统架构师', '市场战略专家'],
  STATUSES: ['进行中', '已完成', '待支付', '审核中', '已发货', '已归档', '处理中', '已关闭', '待确认'],
  PRODUCT_NAMES: ['无线降噪蓝牙耳机 Pro', '4K 超清智能投影仪', '人体工学机械键盘', '便携式快充移动电源', '极简陶瓷马克杯', '智能恒温电水壶', '全自动手冲咖啡机', '真皮极简卡包'],
  DESCRIPTIONS: [
    '打造下一代高效协同设计体验，专注于用户价值与业务增长。',
    '基于前沿大模型与自动化工作流，重塑数字产品研发全生命周期。',
    '极简现代工业美学设计，兼顾极致性能与直觉化操作手感。',
    '覆盖全球多语言与本地化设计规范，助力团队无缝开拓出海业务。'
  ],
  TICKERS: ['USDX', 'EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'BTCUSD', 'ETHUSD', 'USOIL', 'HK0700', 'AAPL', 'TSLA', 'NVDA', 'AUDUSD', 'USDCAD', 'NZDUSD', 'USDCHF'],
  NAMES: ['腾讯控股', '苹果', '特斯拉', '英伟达', '美元指数', '欧元/美元', '英镑/美元', '黄金', '比特币', '原油', '纳斯达克', '标普500'],

  mockText(original, node) {
    const trimmed = (original || '').trim();
    const layerName = node ? (node.name || '').toLowerCase() : '';

    // --- Phase 1: Layer Name Context Inference ---
    if (layerName) {
      // 1. User Names
      if (/name|姓名|用户|author|user|昵称|owner/i.test(layerName)) {
        if (/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(trimmed) || /en_name|english/i.test(layerName)) {
          return this.ENGLISH_NAMES[Math.floor(Math.random() * this.ENGLISH_NAMES.length)];
        }
        return this.CHINESE_NAMES[Math.floor(Math.random() * this.CHINESE_NAMES.length)];
      }

      // 2. Price & Amounts
      if (/price|价格|金额|cost|fee|原价|现价|售价|amount/i.test(layerName)) {
        const symbolMatch = trimmed.match(/^([¥$€£￥]\s*)/);
        const prefix = symbolMatch ? symbolMatch[1] : (trimmed.startsWith('¥') ? '¥' : '');
        const suffixMatch = trimmed.match(/(\s*[\/月年次件套包])$/);
        const suffix = suffixMatch ? suffixMatch[1] : '';
        const priceVal = (Math.floor(Math.random() * 800) + 19) + (Math.random() > 0.5 ? '.00' : '.90');
        return `${prefix}${priceVal}${suffix}`;
      }

      // 3. City / Address
      if (/city|城市|address|地址|location|地区|省份/i.test(layerName)) {
        if (/global|en|world/i.test(layerName) || /^[A-Za-z\s,]+$/.test(trimmed)) {
          return this.GLOBAL_CITIES[Math.floor(Math.random() * this.GLOBAL_CITIES.length)];
        }
        return this.CITIES[Math.floor(Math.random() * this.CITIES.length)];
      }

      // 4. Company / Org
      if (/company|公司|企业|org|corp|brand|品牌/i.test(layerName)) {
        return this.COMPANIES[Math.floor(Math.random() * this.COMPANIES.length)];
      }

      // 5. Job Title
      if (/job|title|role|position|职位|岗位|角色/i.test(layerName)) {
        return this.JOB_TITLES[Math.floor(Math.random() * this.JOB_TITLES.length)];
      }

      // 6. Status / Tag / Badge
      if (/status|state|tag|badge|状态|标签/i.test(layerName)) {
        return this.STATUSES[Math.floor(Math.random() * this.STATUSES.length)];
      }

      // 7. Product / Item / Goods
      if (/product|goods|item|sku|商品|产品/i.test(layerName)) {
        return this.PRODUCT_NAMES[Math.floor(Math.random() * this.PRODUCT_NAMES.length)];
      }

      // 8. Order / ID / Code
      if (/order|sn|no|id|code|订单|单号|编号/i.test(layerName)) {
        const year = 2024;
        const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
        const randomNum = Math.floor(Math.random() * 900000) + 100000;
        return `ORD${year}${month}${randomNum}`;
      }

      // 9. Score / Rating
      if (/score|rate|rating|star|评分|评价|得分/i.test(layerName)) {
        return (4.5 + Math.random() * 0.5).toFixed(1);
      }

      // 10. Description / Intro
      if (/desc|intro|summary|bio|content|描述|简介|摘要|内容/i.test(layerName) && trimmed.length > 10) {
        return this.DESCRIPTIONS[Math.floor(Math.random() * this.DESCRIPTIONS.length)];
      }
    }

    // --- Phase 2: Content Pattern Matching (Text Regex) ---
    let modified = original;

    // A. Tickers & Financial Names
    if (this.TICKERS.includes(trimmed) || /^[A-Z]{4,6}$/.test(trimmed)) {
      return this.TICKERS[Math.floor(Math.random() * this.TICKERS.length)];
    }
    if (this.NAMES.includes(trimmed)) {
      return this.NAMES[Math.floor(Math.random() * this.NAMES.length)];
    }

    // B. Chinese Names (2-3 chars matching common surnames)
    if (/^[赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳酆鲍史唐费廉岑薛雷贺倪汤滕殷罗毕郝邬安常乐于时傅皮卞齐康伍余元卜顾孟平黄和穆萧尹姚邵湛汪祁毛禹狄米贝明臧计伏成戴谈宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季麻强贾路娄危江童颜郭梅盛林刁钟徐邱骆高夏蔡田樊胡凌霍虞万支柯昝管卢莫经房裘缪干解应宗丁宣贲邓郁单杭洪包诸左石崔吉钮龚程嵇邢滑裴陆荣翁荀羊於惠甄曲家封芮羿储靳汲邴糜松井段富巫乌焦巴弓牧隗山谷车侯宓蓬全郗班仰秋仲伊宫宁仇栾暴甘钭厉戎祖武符刘景詹束龙叶幸司韶郜黎蓟薄印宿白怀蒲邰从鄂索咸籍赖卓蔺屠蒙池乔阴鬱胥能苍双闻莘党翟谭贡劳逄姬申扶堵冉宰郦雍郤璩桑桂濮扈套寿通边扈燕冀郏浦尚农温别庄晏柴瞿阎充慕连茹习宦艾鱼容向古易慎戈廖庾终暨居衡步都耿满弘匡国文寇广禄阙东欧殳沃利蔚越夔隆师巩厍聂晁勾敖融冷訾辛阚那简饶空曾毋沙乜养鞠须丰巢关蒯相查后荆红游竺权逯盖益桓公][\u4e00-\u9fa5]{1,2}$/.test(trimmed)) {
      return this.CHINESE_NAMES[Math.floor(Math.random() * this.CHINESE_NAMES.length)];
    }

    // C. English Full Names (Capitalized First + Last)
    if (/^[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}$/.test(trimmed)) {
      return this.ENGLISH_NAMES[Math.floor(Math.random() * this.ENGLISH_NAMES.length)];
    }

    // D. Emails
    modified = modified.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
      const domains = ['gmail.com', 'outlook.com', '163.com', 'qq.com', 'company.com'];
      const names = ['alex', 'sarah', 'michael', 'jessica', 'chen', 'li', 'wang', 'smith', 'john'];
      return `${names[Math.floor(Math.random() * names.length)]}${Math.floor(Math.random() * 999)}@${domains[Math.floor(Math.random() * domains.length)]}`;
    });

    // E. Phones (11 digits, typical Chinese mobile, spaced or dashed)
    modified = modified.replace(/(^|[^\d])(1[3-9]\d)([-\s]?)(\d{4})\3(\d{4})(?![\d])/g, (match, prefix, head, sep, m1, m2) => {
      const newHead = '1' + (Math.floor(Math.random() * 7) + 3) + Math.floor(Math.random() * 10);
      const newM1 = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      const newM2 = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      return `${prefix}${newHead}${sep}${newM1}${sep}${newM2}`;
    });

    // F. Dates (YYYY-MM-DD, YYYY/MM/DD, or MM/DD)
    modified = modified.replace(/(^|[^\d])((?:19|20)\d{2})([-\/.])(\d{1,2})\3(\d{1,2})(?![\d])/g, (match, prefix, yStr, sep, mStr, dStr) => {
      const y = 2024 + Math.floor(Math.random() * 3);
      const m = Math.floor(Math.random() * 12 + 1).toString().padStart(mStr.length, '0');
      const d = Math.floor(Math.random() * 28 + 1).toString().padStart(dStr.length, '0');
      return `${prefix}${y}${sep}${m}${sep}${d}`;
    });
    modified = modified.replace(/(^|[^\d])(\d{1,2})([-\/])(\d{1,2})(?![\d])/g, (match, prefix, mStr, sep, dStr) => {
      const m = Math.floor(Math.random() * 12 + 1).toString().padStart(mStr.length, '0');
      const d = Math.floor(Math.random() * 28 + 1).toString().padStart(dStr.length, '0');
      return `${prefix}${m}${sep}${d}`;
    });

    // G. A-Share Codes (e.g. 600519)
    modified = modified.replace(/(^|[^\d])(600|601|603|688|000|002|003|300)(\d{3})(?![\d])/g, (match, prefix, head) => {
      const tail = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      return `${prefix}${head}${tail}`;
    });

    // H. Times (HH:MM or HH:MM:SS)
    modified = modified.replace(/\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/g, (match, hStr, mStr, sStr) => {
      const h = Math.floor(Math.random() * 24).toString().padStart(hStr.length, '0');
      const m = Math.floor(Math.random() * 60).toString().padStart(2, '0');
      if (sStr) {
        const s = Math.floor(Math.random() * 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
      }
      return `${h}:${m}`;
    });

    // I. Currency & Price Numbers (e.g. ¥199.00 or $49.90)
    modified = modified.replace(/(¥|\$|€|£|￥)\s*(\d+)(?:\.(\d+))?/g, (match, symbol, intPart, decPart) => {
      const newInt = Math.floor(Math.random() * 800) + 19;
      const newDec = decPart ? (Math.random() > 0.5 ? '00' : '90') : '';
      return newDec ? `${symbol}${newInt}.${newDec}` : `${symbol}${newInt}`;
    });

    // J. Percentages & Decimals
    modified = modified.replace(/([+-]?\s*)(\d+)(?:\.(\d+))?(%?)/g, (match, sign, intStr, decStr, isPercent) => {
      if (!decStr && !isPercent) return match;
      
      let min = Math.pow(10, intStr.length - 1);
      if (intStr === '0') min = 0;
      let max = Math.pow(10, intStr.length) - 1;
      if (intStr === '0') max = 0;
      
      let newInt = Math.floor(Math.random() * (max - min + 1)) + min;
      
      let newDec = '';
      if (decStr) {
        for (let j = 0; j < decStr.length; j++) newDec += Math.floor(Math.random() * 10);
        return `${sign}${newInt}.${newDec}${isPercent}`;
      } else {
        return `${sign}${newInt}${isPercent}`;
      }
    });

    // K. Isolated Integers
    modified = modified.replace(/(^|[^\d\.:])([+-]?\s*)(\d+)(?![\d\.%:\/])/g, (match, prefix, sign, intStr) => {
      if (intStr.length === 4 && (intStr.startsWith('1') || intStr.startsWith('2'))) return match; // Skip years
      if (intStr === '0') return match;
      if ((prefix === '-' || prefix === '/') && intStr.length <= 2) return match;

      let min = Math.pow(10, intStr.length - 1);
      let max = Math.pow(10, intStr.length) - 1;
      let newInt = Math.floor(Math.random() * (max - min + 1)) + min;
      return `${prefix}${sign}${newInt}`;
    });

    return modified;
  },

  mockTaggedText(taggedText, node) {
    return taggedText.replace(/<\s*(?:span|s)\s+id\s*=\s*["']?(\d+)["']?\s*>([\s\S]*?)<\/\s*(?:span|s)\s*>/gi, (match, id, innerText) => {
      const transformed = this.mockText(innerText, node);
      return `<s id="${id}">${transformed}</s>`;
    });
  }
};

// =====================================================================
// AutoMarkExportEngine - 三层混合精准切图标注与多层容器识别引擎
// =====================================================================
const AutoMarkExportEngine = {
  // 单行干净导出标记（告别 1x/2x/3x 三行冗余，开发在 Figma/DevMode 可按需自选倍率）
  SVG_EXPORT_SETTINGS: [
    { format: 'SVG' }
  ],

  PNG_EXPORT_SETTINGS: [
    { format: 'PNG', constraint: { type: 'SCALE', value: 1 } }
  ],

  // 系统级组件黑名单（状态栏、信号电池、底部 Home 指示条等绝不切图）
  isBlacklistedSystemNode(node) {
    if (!node) return true;
    const name = (node.name || '').trim().toLowerCase();
    if (/status\s*bar|statusbar|状态栏|系统栏|导航条背景|home\s*indicator|home\s*bar|gesture\s*bar|底部指示条|底部横条|safe\s*area|^battery$|^wifi$|^cellular$|mobile\s*signal/i.test(name)) {
      return true;
    }
    const w = node.width;
    const h = node.height;
    if (typeof w === 'number' && typeof h === 'number') {
      // iOS / Android 底部 Home Indicator 小横条特征 (约 134x5)
      if (w >= 95 && w <= 180 && h >= 3 && h <= 6 && !this.hasTextDescendant(node)) {
        return true;
      }
      // 顶部系统状态栏特征（位于画板顶部 y <= 12，高度 <= 56，且包含 9:41 / 9:30 等时间文本）
      if ((node.type === 'FRAME' || node.type === 'GROUP' || node.type === 'INSTANCE' || node.type === 'COMPONENT') &&
          w >= 280 && h >= 18 && h <= 56 && typeof node.y === 'number' && node.y <= 12) {
        if (this.hasStatusBarClockText(node)) return true;
      }
    }
    return false;
  },

  hasStatusBarClockText(node) {
    if (!node) return false;
    if (node.type === 'TEXT' && typeof node.characters === 'string') {
      const t = node.characters.trim();
      if (/^(?:0?[9]|1[0-2]):[0-5]\d$/.test(t)) return true;
    }
    if ('children' in node && Array.isArray(node.children)) {
      for (const c of node.children) {
        if (this.hasStatusBarClockText(c)) return true;
      }
    }
    return false;
  },

  isExplicitExportName(name) {
    if (!name) return false;
    return /\.export$|\.导出$|\.切图$|^[-_]export[-_]/i.test(name.trim());
  },

  isIconKeywordName(name) {
    if (!name) return false;
    return /(?:^|[\/_\-\s])(icon|icons|ic|ico|svg)(?:[\/_\-\s\d]|$)|arrow|chevron|close|search|bell|wallet|avatar_icon|tab_icon/i.test(name.trim());
  },

  // 1. 判断是否包含任何文本节点（文本绝对阻断，防止误切按钮/卡片/标签）
  hasTextDescendant(node) {
    if (!node || node.visible === false) return false;
    if (node.type === 'TEXT') return true;
    if ('children' in node && Array.isArray(node.children)) {
      for (const child of node.children) {
        if (this.hasTextDescendant(child)) return true;
      }
    }
    return false;
  },

  // 2. 判断自身是否具有位图图片填充
  hasImageFill(node) {
    if (!node || !('fills' in node) || node.fills === figma.mixed || !Array.isArray(node.fills)) return false;
    return node.fills.some(p => p && p.type === 'IMAGE' && p.visible !== false);
  },

  // 3. 判断子级中是否包含图片填充
  hasImageDescendant(node) {
    if (!node || node.visible === false) return false;
    if (this.hasImageFill(node)) return true;
    if ('children' in node && Array.isArray(node.children)) {
      for (const child of node.children) {
        if (this.hasImageDescendant(child)) return true;
      }
    }
    return false;
  },

  // 4. 判断是否是基础矢量图形节点（排除 LINE 直分割线）
  isVectorLeaf(node) {
    if (!node) return false;
    return (
      node.type === 'VECTOR' ||
      node.type === 'BOOLEAN_OPERATION' ||
      node.type === 'STAR' ||
      node.type === 'POLYGON'
    );
  },

  // 5. 判断是否包含矢量图形内容
  hasVectorDescendant(node) {
    if (!node || node.visible === false) return false;
    if (this.isVectorLeaf(node)) return true;
    if ('children' in node && Array.isArray(node.children)) {
      for (const child of node.children) {
        if (this.hasVectorDescendant(child)) return true;
      }
    }
    return false;
  },

  // 6. 检查节点是否具有圆角（安全兼容 figma.mixed Symbol）
  hasCornerRadius(node) {
    if (!node || !('cornerRadius' in node)) return false;
    if (node.cornerRadius === figma.mixed) return true;
    return typeof node.cornerRadius === 'number' && node.cornerRadius > 0;
  },

  // 7. 检查节点自身是否具备独立视觉样式（背景色、描边、阴影或圆角）
  hasVisualStyling(node) {
    if (!node) return false;
    const hasFill = ('fills' in node && node.fills !== figma.mixed && Array.isArray(node.fills) && node.fills.some(p => p && p.visible !== false && p.opacity !== 0));
    const hasStroke = ('strokes' in node && node.strokes !== figma.mixed && Array.isArray(node.strokes) && node.strokes.some(p => p && p.visible !== false && p.opacity !== 0));
    const hasEffect = ('effects' in node && Array.isArray(node.effects) && node.effects.some(e => e && e.visible !== false));
    return hasFill || hasStroke || hasEffect;
  },

  // 8. 判断容器是否符合 Icon 候选标准（剔除 <12px 圆点角标与非方正条块）
  isIconContainerCandidate(node) {
    if (!node || this.isBlacklistedSystemNode(node)) return false;
    if (node.type !== 'FRAME' && node.type !== 'GROUP' && node.type !== 'COMPONENT' && node.type !== 'INSTANCE') {
      return false;
    }
    if (node.type === 'SECTION') return false;

    const w = node.width;
    const h = node.height;
    if (typeof w !== 'number' || typeof h !== 'number' || h === 0) return false;

    // 尺寸门限：剔除 <12px 的状态圆点/红点/小三角，上限 72px（覆盖常规图标与金刚区徽章）
    if (w < 12 || w > 72 || h < 12 || h > 72) {
      return false;
    }

    // 严格方正比门限（0.75 ~ 1.33），防止长条标签或行情折线误判
    const ratio = w / h;
    if (ratio < 0.75 || ratio > 1.33) {
      return false;
    }

    // 严禁包含文本
    if (this.hasTextDescendant(node)) {
      return false;
    }

    // 严禁包含图片填充（图片走图片管道）
    if (this.hasImageFill(node) || this.hasImageDescendant(node)) {
      return false;
    }

    // 必须包含矢量图形内容
    if (!this.hasVectorDescendant(node)) {
      return false;
    }

    return true;
  },

  // 9. 三维互锁判定最外层有效 Icon 容器
  isIconContainer(node) {
    if (!this.isIconContainerCandidate(node)) return false;

    const hasVisual = this.hasVisualStyling(node);
    const name = node.name || '';
    const isIconName = this.isIconKeywordName(name) || this.isExplicitExportName(name);
    const isStandardGrid = [14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 56, 64].some(
      sz => Math.abs(node.width - sz) <= 1.5 && Math.abs(node.height - sz) <= 1.5
    );
    const isComponent = (node.type === 'COMPONENT' || node.type === 'INSTANCE');

    // 若外层仅为无底色无描边的透明布局占位（如 44x44 点击槽包裹 24x24 真实图标），放行下钻到内部图标容器
    if (!hasVisual && !isIconName && !isComponent && 'children' in node && Array.isArray(node.children) && node.children.length === 1 && this.isIconContainerCandidate(node.children[0])) {
      return false;
    }

    return isIconName || isComponent || isStandardGrid || hasVisual;
  },

  // 独立矢量叶子严格校验（过滤 <12px 圆点、分割线、行情走势折线等非图标矢量）
  isStandaloneIconLeaf(node) {
    if (!this.isVectorLeaf(node) || this.isBlacklistedSystemNode(node)) return false;
    const w = node.width;
    const h = node.height;
    if (typeof w !== 'number' || typeof h !== 'number' || h === 0) return false;
    if (this.isExplicitExportName(node.name) || this.isIconKeywordName(node.name)) {
      return w >= 8 && h >= 8 && w <= 96 && h <= 96;
    }
    if (w < 12 || w > 48 || h < 12 || h > 48) return false;
    const ratio = w / h;
    return ratio >= 0.75 && ratio <= 1.33;
  },

  applyExportMarkSafely(node, settings) {
    try {
      if (node.getPluginData('volc_auto_export') !== '1') {
        const prev = Array.isArray(node.exportSettings) ? node.exportSettings : [];
        node.setPluginData('volc_prev_export_backup', JSON.stringify(prev));
        node.setPluginData('volc_auto_export', '1');
      }
      node.exportSettings = settings;
      return true;
    } catch (e) {
      return false;
    }
  },

  // 10. 执行全选区扫描与切图标注
  processSelection(selection) {
    const stats = {
      iconCount: 0,
      imageCount: 0,
      totalMarked: 0,
      markedNodeIds: []
    };

    if (!selection || selection.length === 0) return stats;

    const walk = (node) => {
      if (!node || node.visible === false) return;
      if (this.isBlacklistedSystemNode(node)) return; // 整棵状态栏/Home条子树直接跳过

      try {
        const w = typeof node.width === 'number' ? node.width : 0;
        const h = typeof node.height === 'number' ? node.height : 0;

        // 跳过极细分割线（宽或高 <= 2px）
        if ((w > 0 && w <= 2) || (h > 0 && h <= 2)) return;

        // 仅将尺寸 > 120px 的页面/大容器视作画板根容器（单独选中的 24x24 / 40x40 顶层图标容器正常识别不拆碎）
        const isLargeRootContainer = (
          (node.type === 'FRAME' || node.type === 'SECTION' || node.type === 'COMPONENT_SET') &&
          (w > 120 || h > 120) &&
          !this.hasImageFill(node) &&
          !this.isExplicitExportName(node.name)
        );

        if (!isLargeRootContainer) {
          // 0. 显式命名标记 (.export / .切图) 100% 优先命中
          if (this.isExplicitExportName(node.name)) {
            const usePng = this.hasImageFill(node) || this.hasImageDescendant(node);
            if (this.applyExportMarkSafely(node, usePng ? this.PNG_EXPORT_SETTINGS : this.SVG_EXPORT_SETTINGS)) {
              if (usePng) stats.imageCount++;
              else stats.iconCount++;
              stats.totalMarked++;
              stats.markedNodeIds.push(node.id);
            }
            return;
          }

          // A. 识别位图图片（自身带有 IMAGE 填充）
          if (this.hasImageFill(node)) {
            if (this.applyExportMarkSafely(node, this.PNG_EXPORT_SETTINGS)) {
              stats.imageCount++;
              stats.totalMarked++;
              stats.markedNodeIds.push(node.id);
            }
            return;
          }

          // A2. 识别头像/插画裁剪容器（带裁剪或圆角且内部包裹位图、不含文本）
          if ((('clipsContent' in node && node.clipsContent) || this.hasCornerRadius(node)) &&
              w >= 16 && h >= 16 && w <= 320 && h <= 320 &&
              this.hasImageDescendant(node) && !this.hasTextDescendant(node)) {
            if (this.applyExportMarkSafely(node, this.PNG_EXPORT_SETTINGS)) {
              stats.imageCount++;
              stats.totalMarked++;
              stats.markedNodeIds.push(node.id);
            }
            return;
          }

          // B. 识别 Icon 最外层容器（含多层底色、圆角、热区 Frame / 组件实例）
          if (this.isIconContainer(node)) {
            if (this.applyExportMarkSafely(node, this.SVG_EXPORT_SETTINGS)) {
              stats.iconCount++;
              stats.totalMarked++;
              stats.markedNodeIds.push(node.id);
            }
            return; // 剪枝！内部子矢量与中间层绝不重复打标
          }

          // C. 识别独立合规矢量图标叶子
          if (this.isStandaloneIconLeaf(node)) {
            if (this.applyExportMarkSafely(node, this.SVG_EXPORT_SETTINGS)) {
              stats.iconCount++;
              stats.totalMarked++;
              stats.markedNodeIds.push(node.id);
            }
            return;
          }
        }

        // 继续遍历子节点
        if ('children' in node && Array.isArray(node.children)) {
          for (const child of node.children) {
            walk(child);
          }
        }
      } catch (err) {
        console.warn('[AutoMarkExport Engine Walk Warning]', err);
      }
    };

    for (const node of selection) {
      walk(node);
    }

    return stats;
  },

  // 11. 安全清除选区内切图导出标记（优先无损恢复设计师原有手动设置）
  clearSelectionExportMarks(selection) {
    let clearedCount = 0;
    if (!selection || selection.length === 0) return { clearedCount };

    let hasPluginMarked = false;
    const checkMarked = (n) => {
      if (!n) return;
      try {
        if (n.getPluginData('volc_auto_export') === '1') {
          hasPluginMarked = true;
          return;
        }
      } catch (e) {}
      if (!hasPluginMarked && 'children' in n && Array.isArray(n.children)) {
        for (const c of n.children) checkMarked(c);
      }
    };
    for (const n of selection) checkMarked(n);

    const walk = (node) => {
      if (!node) return;
      try {
        if (node.getPluginData('volc_auto_export') === '1') {
          const backupRaw = node.getPluginData('volc_prev_export_backup');
          let restored = [];
          if (backupRaw) {
            try { restored = JSON.parse(backupRaw) || []; } catch (e) {}
          }
          node.exportSettings = restored;
          node.setPluginData('volc_auto_export', '');
          node.setPluginData('volc_prev_export_backup', '');
          clearedCount++;
        } else if (!hasPluginMarked && 'exportSettings' in node && Array.isArray(node.exportSettings) && node.exportSettings.length > 0) {
          node.exportSettings = [];
          clearedCount++;
        }
      } catch (e) {}
      if ('children' in node && Array.isArray(node.children)) {
        for (const child of node.children) {
          walk(child);
        }
      }
    };

    for (const node of selection) {
      walk(node);
    }
    return { clearedCount };
  }
};

// =====================================================================
// LAYER ORGANIZER & NATIVE BATCH RENAME ENGINE
// =====================================================================
const LayerOrganizerEngine = {
  // Pure-JS natural alphanumeric comparator (QuickJS-safe, zero Intl dependency)
  naturalCompare(aRaw, bRaw) {
    const a = String(aRaw ?? '');
    const b = String(bRaw ?? '');
    if (a === b) return 0;
    const chunksA = a.match(/(\d+|\D+)/g) || [];
    const chunksB = b.match(/(\d+|\D+)/g) || [];
    const len = Math.min(chunksA.length, chunksB.length);
    for (let i = 0; i < len; i++) {
      const ca = chunksA[i];
      const cb = chunksB[i];
      if (ca === cb) continue;
      const isNumA = /^\d+$/.test(ca);
      const isNumB = /^\d+$/.test(cb);
      if (isNumA && isNumB) {
        const diff = parseInt(ca, 10) - parseInt(cb, 10);
        if (diff !== 0) return diff;
        if (ca.length !== cb.length) return ca.length - cb.length;
      } else {
        const la = ca.toLowerCase();
        const lb = cb.toLowerCase();
        if (la < lb) return -1;
        if (la > lb) return 1;
      }
    }
    return chunksA.length - chunksB.length;
  },

  isAutoLayoutContainer(parent) {
    return Boolean(parent && 'layoutMode' in parent && parent.layoutMode && parent.layoutMode !== 'NONE');
  },

  isAbsoluteChildInAutoLayout(parent, child) {
    return this.isAutoLayoutContainer(parent) && Boolean(child && 'layoutPositioning' in child && child.layoutPositioning === 'ABSOLUTE');
  },

  // Compute child's visual top-to-bottom rank (0 = top of Figma Layers Panel) using a cached per-parent index map (O(1) lookup, avoids O(M^2) parent.children proxy copies!)
  getLayersPanelRankInParent(parent, child, parentCache) {
    if (!parent || !child) return 0;
    const pid = parent.id;
    let entry = parentCache ? parentCache.get(pid) : null;
    if (!entry) {
      const children = ('children' in parent && Array.isArray(parent.children)) ? parent.children : [];
      const indexById = new Map();
      for (let i = 0; i < children.length; i++) {
        indexById.set(children[i].id, i);
      }
      entry = {
        total: children.length,
        isAuto: this.isAutoLayoutContainer(parent),
        indexById
      };
      if (parentCache) parentCache.set(pid, entry);
    }
    const idx = entry.indexById.get(child.id);
    if (idx === undefined) return 0;
    if (entry.isAuto) {
      if ('layoutPositioning' in child && child.layoutPositioning === 'ABSOLUTE') {
        return -1000000 + (entry.total - 1 - idx);
      }
      return idx;
    }
    return entry.total - 1 - idx;
  },

  getAncestorRankPath(node, parentCache) {
    const ranks = [];
    let cur = node;
    while (cur && cur.parent && cur.type !== 'PAGE' && cur.type !== 'DOCUMENT') {
      ranks.push(this.getLayersPanelRankInParent(cur.parent, cur, parentCache));
      cur = cur.parent;
    }
    ranks.reverse();
    return ranks;
  },

  // Sort arbitrary nodes into exact top-to-bottom Figma Layers Panel order (O(M + K log K), 1 parent.children read per parent)
  sortByLayersPanelOrder(nodes, sharedParentCache = null) {
    if (!nodes || nodes.length <= 1) return nodes ? [...nodes] : [];
    const parentCache = sharedParentCache || new Map();
    const decorated = nodes.map((node, origIdx) => ({
      node,
      origIdx,
      path: this.getAncestorRankPath(node, parentCache)
    }));
    decorated.sort((a, b) => {
      const len = Math.min(a.path.length, b.path.length);
      for (let i = 0; i < len; i++) {
        if (a.path[i] !== b.path[i]) return a.path[i] - b.path[i];
      }
      if (a.path.length !== b.path.length) return a.path.length - b.path.length;
      return a.origIdx - b.origIdx;
    });
    return decorated.map(d => d.node);
  },

  // Fast O(1) visual bounds: NEVER calls node.absoluteBoundingBox (which forces full C++ subtree render-bounds compute on heavy artboards!)
  getVisualBounds(node, sameParent = false) {
    const w = Math.max(1, typeof node.width === 'number' ? node.width : 1);
    const h = Math.max(1, typeof node.height === 'number' ? node.height : 1);
    if (sameParent && typeof node.x === 'number' && typeof node.y === 'number') {
      return { x: node.x, y: node.y, w, h };
    }
    const t = node.absoluteTransform;
    if (Array.isArray(t) && t[0] && t[1] && typeof t[0][2] === 'number' && typeof t[1][2] === 'number') {
      return { x: t[0][2], y: t[1][2], w, h };
    }
    return {
      x: typeof node.x === 'number' ? node.x : 0,
      y: typeof node.y === 'number' ? node.y : 0,
      w,
      h
    };
  },

  // Sort nodes by 2D Canvas reading order (Top-to-Bottom rows, Left-to-Right columns)
  sortGroupByCanvasReadingOrder(nodes, opts = {}) {
    if (!nodes || nodes.length <= 1) return nodes ? [...nodes] : [];
    const sameParent = Boolean(opts.sameParent);
    const panelOrdered = opts.alreadyPanelOrdered
      ? nodes
      : this.sortByLayersPanelOrder(nodes, opts.parentCache || null);
    const items = panelOrdered.map((node, panelIdx) => {
      const b = this.getVisualBounds(node, sameParent);
      return {
        node,
        panelIdx,
        x: b.x,
        y: b.y,
        w: b.w,
        h: b.h,
        cy: b.y + b.h / 2,
        bottom: b.y + b.h
      };
    });

    // Provisional sort by vertical center, then X
    items.sort((a, b) => (a.cy - b.cy) || (a.x - b.x) || (a.panelIdx - b.panelIdx));

    // Row-band clustering (handles slight Y offsets cleanly across both small icons and tall banners)
    const rows = [];
    for (const it of items) {
      let bestRow = null;
      // Since items are sorted by cy ascending, check from the last few rows first (O(1) amortized!)
      for (let r = rows.length - 1; r >= 0; r--) {
        const row = rows[r];
        const avgCy = row.sumCy / row.items.length;
        const avgH = Math.max(1, row.sumH / row.items.length);
        const rowTop = avgCy - avgH / 2;
        const rowBot = avgCy + avgH / 2;
        if (it.y > rowBot + Math.max(avgH, it.h)) break;
        const overlap = Math.min(rowBot, it.bottom) - Math.max(rowTop, it.y);
        const minH = Math.min(avgH, it.h);
        if (overlap >= minH * 0.38 || Math.abs(it.cy - avgCy) <= minH * 0.42) {
          bestRow = row;
          break;
        }
      }
      if (bestRow) {
        bestRow.items.push(it);
        bestRow.sumCy += it.cy;
        bestRow.sumH += it.h;
      } else {
        rows.push({ items: [it], sumCy: it.cy, sumH: it.h });
      }
    }

    rows.sort((r1, r2) => (r1.sumCy / r1.items.length) - (r2.sumCy / r2.items.length));

    const result = [];
    for (const row of rows) {
      row.items.sort((a, b) => {
        if (Math.abs(a.x - b.x) > 0.5) return a.x - b.x;
        if (Math.abs(a.y - b.y) > 0.5) return a.y - b.y;
        const nameCmp = this.naturalCompare(a.node.name || '', b.node.name || '');
        if (nameCmp !== 0) return nameCmp;
        return a.panelIdx - b.panelIdx;
      });
      for (const it of row.items) result.push(it.node);
    }
    return result;
  },

  sortGroupByLayerName(nodes, opts = {}) {
    if (!nodes || nodes.length <= 1) return nodes ? [...nodes] : [];
    const panelOrdered = opts.alreadyPanelOrdered
      ? nodes
      : this.sortByLayersPanelOrder(nodes, opts.parentCache || null);
    const wrapped = panelOrdered.map((node, idx) => ({ node, idx }));
    wrapped.sort((a, b) => {
      const cmp = this.naturalCompare(a.node.name || '', b.node.name || '');
      return cmp !== 0 ? cmp : (a.idx - b.idx);
    });
    return wrapped.map(w => w.node);
  },

  canReorderParent(parent) {
    if (!parent || typeof parent.insertChild !== 'function' || !('children' in parent)) return false;
    if (parent.type === 'BOOLEAN_OPERATION') return false;
    let p = parent;
    while (p) {
      if (p.type === 'INSTANCE') return false;
      p = p.parent;
    }
    return true;
  },

  // Place orderedTopToBottom ([TopOfPanel ... BottomOfPanel]) into parent with:
  // - Exactly 1 read of parent.children (eliminates O(M^2) WASM bridge copies)
  // - ZERO unselected siblings ever touched (eliminates 500+ unselected artboard reparent storms)
  // - Strict backward-only insertChild moves + prefix/suffix trimming + chunked yielding for mega-selections
  async applyTopToBottomOrderInParent(parent, targetNodes, orderedTopToBottom) {
    if (!this.canReorderParent(parent) || targetNodes.length <= 1) {
      return { changed: false, count: 0, blockedByInstance: !this.canReorderParent(parent) };
    }

    const origChildren = parent.children; // Read ONCE per parent!
    const isAuto = this.isAutoLayoutContainer(parent);
    const yieldStep = isAuto ? 12 : 60;
    let totalMoved = 0;

    const applySubset = async (subsetTargets, subsetOrdered, reverseForZStack) => {
      const K = subsetOrdered.length;
      if (subsetTargets.length <= 1 || K <= 1) return false;

      const targetIdSet = new Set();
      for (let i = 0; i < subsetTargets.length; i++) targetIdSet.add(subsetTargets[i].id);

      const slots = [];
      for (let i = 0; i < origChildren.length; i++) {
        if (targetIdSet.has(origChildren[i].id)) slots.push(i);
      }
      if (slots.length !== K) return false;

      // Standard containers: highest children index = top of Figma Layers Panel
      const desiredOrder = reverseForZStack ? [...subsetOrdered].reverse() : subsetOrdered;

      // Fast-path: already in exact relative order -> 0 insertChild calls!
      let alreadyOrdered = true;
      for (let k = 0; k < K; k++) {
        if (origChildren[slots[k]].id !== desiredOrder[k].id) {
          alreadyOrdered = false;
          break;
        }
      }
      if (alreadyOrdered) return false;

      const minSlot = slots[0];
      const maxSlot = slots[K - 1];
      const isContiguous = (maxSlot - minSlot + 1 === K);

      let start = 0;
      let end = K - 1;
      if (isContiguous) {
        // Trim already-in-place prefix and suffix so partial fixes touch only the out-of-order slice
        while (start <= end && origChildren[minSlot + start].id === desiredOrder[start].id) start++;
        while (end >= start && origChildren[minSlot + end].id === desiredOrder[end].id) end--;
        if (start > end) return false;
      }

      const effMinSlot = minSlot + start;
      const anchorOrigId = origChildren[effMinSlot] ? origChildren[effMinSlot].id : null;
      const batchSize = end - start + 1;
      const shouldYield = isAuto ? batchSize > 15 : batchSize > 80;

      // Strictly backward-only insertions at effMinSlot (k = end down to start):
      // Every node desiredOrder[k] resides at index >= effMinSlot, so insertChild(effMinSlot, node)
      // NEVER exceeds remaining siblings and NEVER moves unselected nodes!
      for (let k = end; k >= start; k--) {
        const node = desiredOrder[k];
        if (!node || node.removed) continue;
        if (k === end && anchorOrigId && node.id === anchorOrigId) {
          continue; // Already sitting at effMinSlot!
        }
        try {
          parent.insertChild(effMinSlot, node);
          totalMoved++;
          if (shouldYield && totalMoved % yieldStep === 0) {
            await new Promise(r => setTimeout(r, 0));
          }
        } catch (err) {
          console.warn('[LayerSort insertChild skipped]', node.name, err);
        }
      }
      return true;
    };

    let anyChanged = false;
    if (isAuto) {
      const absTargets = [];
      const flowTargets = [];
      const absIdSet = new Set();
      for (let i = 0; i < targetNodes.length; i++) {
        const n = targetNodes[i];
        if (this.isAbsoluteChildInAutoLayout(parent, n)) {
          absTargets.push(n);
          absIdSet.add(n.id);
        } else {
          flowTargets.push(n);
        }
      }
      if (absTargets.length > 1) {
        const absOrdered = orderedTopToBottom.filter(n => absIdSet.has(n.id));
        if (await applySubset(absTargets, absOrdered, true)) anyChanged = true;
      }
      if (flowTargets.length > 1) {
        const flowOrdered = orderedTopToBottom.filter(n => !absIdSet.has(n.id));
        if (await applySubset(flowTargets, flowOrdered, false)) anyChanged = true;
      }
    } else {
      anyChanged = await applySubset(targetNodes, orderedTopToBottom, true);
    }

    return { changed: anyChanged, count: targetNodes.length, movedOps: totalMoved, blockedByInstance: false };
  },

  // Sort selection (or single selected container's children) in Layers Panel
  async sortSelection(selection, { direction = 'asc', basis = 'canvas' } = {}) {
    if (!selection || selection.length === 0) {
      return { ok: false, reason: 'empty', sortedCount: 0 };
    }

    let targetNodes = [...selection];
    let sortedSingleContainerName = '';
    if (targetNodes.length === 1) {
      const only = targetNodes[0];
      if (only && 'children' in only && Array.isArray(only.children) && only.children.length >= 2) {
        targetNodes = [...only.children];
        sortedSingleContainerName = only.name || '容器';
      } else {
        return { ok: false, reason: 'need_multiple', sortedCount: 0 };
      }
    }

    // Group target nodes by immediate parent ID (immune to wrapper identity differences)
    const byParentId = new Map();
    for (let i = 0; i < targetNodes.length; i++) {
      const n = targetNodes[i];
      if (!n || !n.parent) continue;
      const pid = n.parent.id;
      let bucket = byParentId.get(pid);
      if (!bucket) {
        bucket = { parent: n.parent, nodes: [] };
        byParentId.set(pid, bucket);
      }
      bucket.nodes.push(n);
    }

    const parentCache = new Map();
    let sortedCount = 0;
    let changedGroups = 0;
    let blockedByInstance = false;

    for (const { parent, nodes: group } of byParentId.values()) {
      if (group.length < 2) continue;
      let ordered = basis === 'name'
        ? this.sortGroupByLayerName(group, { parentCache })
        : this.sortGroupByCanvasReadingOrder(group, { sameParent: true, parentCache });
      if (direction === 'desc') {
        ordered = [...ordered].reverse();
      }
      const res = await this.applyTopToBottomOrderInParent(parent, group, ordered);
      if (res.blockedByInstance) {
        blockedByInstance = true;
      } else {
        sortedCount += res.count;
        if (res.changed) changedGroups++;
      }
    }

    if (sortedCount === 0 && blockedByInstance) {
      return { ok: false, reason: 'instance_locked', sortedCount: 0 };
    }
    if (sortedCount === 0) {
      return { ok: false, reason: 'not_siblings', sortedCount: 0 };
    }

    return {
      ok: true,
      changed: changedGroups > 0,
      sortedCount,
      sortedSingleContainerName
    };
  },

  serializeSelection(selection) {
    if (!selection || selection.length === 0) {
      return { layers: [], isCanvasAligned: true };
    }
    const parentCache = new Map();
    const panelOrdered = this.sortByLayersPanelOrder(selection, parentCache);
    let isCanvasAligned = true;
    if (panelOrdered.length >= 2) {
      const byParentId = new Map();
      for (let i = 0; i < panelOrdered.length; i++) {
        const n = panelOrdered[i];
        if (!n.parent) continue;
        const pid = n.parent.id;
        let group = byParentId.get(pid);
        if (!group) {
          group = [];
          byParentId.set(pid, group);
        }
        group.push(n);
      }
      for (const group of byParentId.values()) {
        if (group.length < 2) continue;
        const canvasOrdered = this.sortGroupByCanvasReadingOrder(group, {
          sameParent: true,
          alreadyPanelOrdered: true,
          parentCache
        });
        for (let i = 0; i < group.length; i++) {
          if (group[i].id !== canvasOrdered[i].id) {
            isCanvasAligned = false;
            break;
          }
        }
        if (!isCanvasAligned) break;
      }
    }

    return {
      layers: panelOrdered.map(n => ({
        id: n.id,
        name: n.name || '',
        type: n.type
      })),
      isCanvasAligned
    };
  }
};

const schemeUndoStack = [];
let accountSyncDebounceTimer = null;

function getCurrentUserSafely() {
  try {
    if (typeof figma !== 'undefined' && figma.currentUser) {
      return {
        id: figma.currentUser.id || 'local_user',
        name: figma.currentUser.name || '当前账号',
        photoUrl: figma.currentUser.photoUrl || null,
      };
    }
  } catch (e) {
    console.warn('[Get Current User Warning]', e);
  }
  return {
    id: 'local_user',
    name: '当前账号',
    photoUrl: null,
  };
}

let isSortingLayersLock = false;
let activeCancelEpoch = 0;

function buildCollageRows(selection, columns) {
  const colNum = parseInt(columns, 10);
  if (Number.isFinite(colNum) && colNum > 0) {
    const ordered = LayerOrganizerEngine.sortGroupByCanvasReadingOrder(selection);
    const rows = [];
    for (let i = 0; i < ordered.length; i += colNum) {
      rows.push(ordered.slice(i, i + colNum));
    }
    return rows;
  }
  return LayoutEngine.groupByCanvasRows(selection);
}

const Handlers = {
  // --- 0. Global Task Control ---
  'task/cancel': async (requestId) => {
    activeCancelEpoch++;
    figma.notify('⏹️ 已取消当前任务');
    sendToUI({
      type: 'task/failed',
      requestId,
      payload: { taskId: requestId, cancelled: true, error: { code: 'CANCELLED', message: '任务已取消' } }
    });
  },

  // --- 1. Selection & Core Handlers ---
  'selection/request': async (requestId) => {
    const summary = SelectionEngine.scan();
    sendToUI({ type: 'selection/changed', requestId, payload: summary });
  },

  'settings/save': async (requestId, payload) => {
    const updated = await StorageEngine.saveSettings(payload);
    sendToUI({ type: 'settings/updated', requestId, payload: updated });

    // Background silent auto-sync via Figma account (silent: true prevents UI focus theft)
    if (updated.accountSync?.enabled !== false) {
      const user = getCurrentUserSafely();
      const userId = user.id;
      if (accountSyncDebounceTimer) clearTimeout(accountSyncDebounceTimer);
      accountSyncDebounceTimer = setTimeout(async () => {
        try {
          const latest = await StorageEngine.getSettings();
          const res = await CloudSyncEngine.pushForUser(userId, latest);
          if (res) {
            if (!latest.accountSync) latest.accountSync = {};
            latest.accountSync.lastSyncTime = res.updatedAt;
            await StorageEngine.saveSettings({ accountSync: latest.accountSync });
            sendToUI({
              type: 'account/sync-status-updated',
              payload: {
                success: true,
                silent: true,
                status: 'synced',
                lastSyncTime: res.updatedAt
              }
            });
          }
        } catch (e) {
          console.warn('[Background Account AutoSync Error]', e);
        }
      }, 1200);
    } else if (updated.cloudSync?.enabled && updated.cloudSync?.syncKey && updated.cloudSync?.autoSync) {
      setTimeout(async () => {
        try {
          const res = await CloudSyncEngine.pushSync(updated.cloudSync.syncKey, updated);
          updated.cloudSync.lastSyncTime = res.updatedAt;
          await StorageEngine.saveSettings({ cloudSync: updated.cloudSync });
        } catch (e) {
          console.warn('[Background AutoSync Error]', e);
        }
      }, 1200);
    }
  },

  'account/toggle-sync': async (requestId, payload) => {
    const enabled = !!payload?.enabled;
    const current = await StorageEngine.getSettings();
    const accountSync = { ...(current.accountSync || {}), enabled };
    const updated = await StorageEngine.saveSettings({ accountSync });
    
    if (enabled) {
      const user = getCurrentUserSafely();
      const userId = user.id;
      try {
        const res = await CloudSyncEngine.pushForUser(userId, updated);
        accountSync.lastSyncTime = res?.updatedAt || new Date().toISOString();
        await StorageEngine.saveSettings({ accountSync });
        figma.notify('☁️ 已开启 Figma 账号云同步');
        sendToUI({
          type: 'account/sync-status-updated',
          requestId,
          payload: {
            success: true,
            status: 'synced',
            lastSyncTime: accountSync.lastSyncTime,
            settings: updated,
            message: '☁️ 已开启 Figma 账号云同步'
          }
        });
        return;
      } catch (e) {
        console.warn('[Toggle Account Sync Error]', e);
      }
    } else {
      figma.notify('已关闭账号云同步');
    }

    sendToUI({
      type: 'account/sync-status-updated',
      requestId,
      payload: {
        success: true,
        status: enabled ? 'synced' : 'disabled',
        settings: updated
      }
    });
  },

  'account/manual-sync': async (requestId) => {
    try {
      const current = await StorageEngine.getSettings();
      const user = getCurrentUserSafely();
      const userId = user.id;
      const syncRes = await CloudSyncEngine.syncForUser(userId, current);
      let updated = current;
      let syncTimestamp = new Date().toISOString();

      if (syncRes && syncRes.appliedSettings) {
        // Cloud has newer settings -> pull & merge without destroying local baseline
        syncTimestamp = syncRes.updatedAt || syncTimestamp;
        updated = await StorageEngine.saveSettings({
          ...syncRes.appliedSettings,
          accountSync: { ...(current.accountSync || {}), enabled: true, lastSyncTime: syncTimestamp }
        });
        figma.notify('☁️ 已拉取并应用云端最新配置！');
      } else {
        // Local is up-to-date or newer -> push to cloud
        const pushRes = await CloudSyncEngine.pushForUser(userId, current);
        syncTimestamp = pushRes?.updatedAt || syncTimestamp;
        const accountSync = {
          ...(current.accountSync || {}),
          enabled: true,
          lastSyncTime: syncTimestamp
        };
        updated = await StorageEngine.saveSettings({ accountSync });
        figma.notify('✨ 本地配置已同步至云端！');
      }

      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: {
          success: true,
          status: 'synced',
          lastSyncTime: syncTimestamp,
          settings: updated,
          message: '✨ 云端配置已同步！'
        }
      });
    } catch (e) {
      console.error('[Manual Sync Error]', e);
      figma.notify('同步失败: ' + e.message, { error: true });
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: false, error: e.message }
      });
    }
  },

  'config/save-to-document': async (requestId, payload) => {
    try {
      const dataToSave = payload || await StorageEngine.getSettings();
      figma.root.setPluginData('volcbox_doc_config', JSON.stringify(dataToSave));
      await StorageEngine.saveSettings({ docSyncEnabled: true });
      figma.notify('🔗 已成功绑定并写入当前 Figma 文档！');
      sendToUI({
        type: 'config/document-status',
        requestId,
        payload: { success: true, hasDocConfig: true }
      });
    } catch (e) {
      console.error('[Save to Doc Error]', e);
      figma.notify('写入文档失败: ' + e.message, { error: true });
    }
  },

  'config/load-from-document': async (requestId) => {
    try {
      const raw = figma.root.getPluginData('volcbox_doc_config');
      if (raw) {
        const parsed = JSON.parse(raw);
        const updated = await StorageEngine.saveSettings(parsed);
        figma.notify('📥 已成功从当前 Figma 文档恢复配置！');
        sendToUI({
          type: 'app/initialized',
          requestId,
          payload: { settings: updated, hasDocConfig: true }
        });
      } else {
        figma.notify('当前文档未存储 VolcBox 配置');
      }
    } catch (e) {
      console.error('[Load from Doc Error]', e);
      figma.notify('读取文档配置失败: ' + e.message, { error: true });
    }
  },

  'account/create-sync-key': async (requestId) => {
    try {
      const current = await StorageEngine.getSettings();
      const res = await CloudSyncEngine.createSync(current);
      
      const cloudSync = {
        enabled: true,
        syncKey: res.syncKey,
        lastSyncTime: res.updatedAt,
        autoSync: true
      };
      
      const updated = await StorageEngine.saveSettings({ cloudSync });
      void CloudSyncEngine.registerWithControlCenter(res.syncKey);
      figma.notify('✨ 密钥已生成并备份到云端！');
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: true, settings: updated, cloudSync, message: '✨ 密钥已生成并备份到云端' }
      });
    } catch (e) {
      console.error('[Create Sync Key Error]', e);
      figma.notify('❌ 生成密钥失败: ' + e.message, { error: true });
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: false, error: e.message }
      });
    }
  },

  'account/bind-sync-key': async (requestId, payload) => {
    const { syncKey } = payload || {};
    if (!syncKey) {
      figma.notify('请输入有效的同步密钥', { error: true });
      return;
    }

    try {
      const res = await CloudSyncEngine.pullSync(syncKey);
      const cloudSync = {
        enabled: true,
        syncKey: res.syncKey,
        lastSyncTime: res.updatedAt,
        autoSync: true
      };

      const toMerge = {
        ...res.settings,
        cloudSync
      };

      const updated = await StorageEngine.saveSettings(toMerge);
      void CloudSyncEngine.registerWithControlCenter(res.syncKey);
      figma.notify('✅ 成功绑定并还原云端配置！');
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: true, settings: updated, cloudSync, message: '✅ 成功绑定并还原云端配置' }
      });
    } catch (e) {
      console.error('[Bind Sync Key Error]', e);
      figma.notify('❌ 绑定失败: ' + e.message, { error: true });
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: false, error: e.message }
      });
    }
  },

  'account/push-backup': async (requestId) => {
    try {
      const current = await StorageEngine.getSettings();
      const syncKey = current.cloudSync?.syncKey;
      if (!syncKey) {
        throw new Error('未绑定同步密钥');
      }

      const res = await CloudSyncEngine.pushSync(syncKey, current);
      const cloudSync = {
        ...current.cloudSync,
        lastSyncTime: res.updatedAt
      };

      const updated = await StorageEngine.saveSettings({ cloudSync });
      void CloudSyncEngine.registerWithControlCenter(syncKey);
      figma.notify('✅ 配置已成功备份至云端！');
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: true, settings: updated, cloudSync, message: '✅ 配置已成功备份至云端' }
      });
    } catch (e) {
      console.error('[Push Backup Error]', e);
      figma.notify('❌ 备份失败: ' + e.message, { error: true });
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: false, error: e.message }
      });
    }
  },

  'account/pull-backup': async (requestId) => {
    try {
      const current = await StorageEngine.getSettings();
      const syncKey = current.cloudSync?.syncKey;
      if (!syncKey) {
        throw new Error('未绑定同步密钥');
      }

      const res = await CloudSyncEngine.pullSync(syncKey);
      const cloudSync = {
        ...current.cloudSync,
        lastSyncTime: res.updatedAt
      };

      const toMerge = {
        ...res.settings,
        cloudSync
      };

      const updated = await StorageEngine.saveSettings(toMerge);
      figma.notify('✅ 已从云端拉取并同步最新配置！');
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: true, settings: updated, cloudSync, message: '✅ 已从云端拉取并同步最新配置' }
      });
    } catch (e) {
      console.error('[Pull Backup Error]', e);
      figma.notify('❌ 拉取失败: ' + e.message, { error: true });
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: false, error: e.message }
      });
    }
  },

  'account/unbind': async (requestId) => {
    try {
      const cloudSync = {
        enabled: false,
        syncKey: '',
        lastSyncTime: null,
        autoSync: true
      };

      const updated = await StorageEngine.saveSettings({ cloudSync });
      figma.notify('已解除当前设备同步绑定');
      sendToUI({
        type: 'account/sync-status-updated',
        requestId,
        payload: { success: true, settings: updated, cloudSync, message: '已解除设备绑定' }
      });
    } catch (e) {
      console.error('[Unbind Error]', e);
    }
  },

  'settings/reset': async (requestId) => {
    const reset = await StorageEngine.resetSettings();
    sendToUI({ type: 'settings/updated', requestId, payload: reset });
  },
  
  'toast': async (requestId, payload) => {
    const msg = typeof payload === 'string' ? payload : (payload?.message || '');
    if (msg) figma.notify(msg, { error: !!(payload && payload.error) });
  },

  'notify': async (requestId, payload) => {
    const msg = typeof payload === 'string' ? payload : (payload?.message || '');
    if (msg) figma.notify(msg, { error: !!(payload && payload.error) });
  },

  'compression/test-api': async (requestId, payload) => {
    const { apiKey } = payload || {};
    
    try {
      const res = await fetch('https://api.walkyufeng.xyz/tinify-validate', {
        method: 'POST',
        headers: { 'X-Tinify-Key': apiKey }
      });
      
      const data = await res.json();
      
      if (res.ok && data.usable) {
        sendToUI({ type: 'compression/test-api-result', requestId, payload: { success: true, apiKey, compressionCount: data.compressionCount } });
      } else {
        sendToUI({ type: 'compression/test-api-result', requestId, payload: { success: false, error: data.message || 'API Key 无效或额度不足' } });
      }
    } catch (e) {
      console.error("Proxy validation failed:", e);
      sendToUI({ type: 'compression/test-api-result', requestId, payload: { success: false, error: '验证服务无法连接，请检查网络环境' } });
    }
  },

  'compression/refresh-quotas': async (requestId, payload) => {
    const { tinifyKeys = [], manual = false } = payload || {};
    if (!tinifyKeys || tinifyKeys.length === 0) {
      sendToUI({ type: 'compression/refresh-quotas-result', requestId, payload: { keys: [], manual } });
      return;
    }

    try {
      const results = await Promise.all(tinifyKeys.map(async (kObj) => {
        const key = typeof kObj === 'string' ? kObj : kObj.key;
        if (!key) return null;
        try {
          const res = await fetch('https://api.walkyufeng.xyz/tinify-validate', {
            method: 'POST',
            headers: { 'X-Tinify-Key': key }
          });
          const data = await res.json();
          if (res.ok && data.usable) {
            return { key, compressCount: data.compressionCount ?? 0, valid: true };
          } else {
            return { key, compressCount: data.compressionCount ?? 500, valid: false, message: data.message };
          }
        } catch (err) {
          return { key, compressCount: kObj.compressCount || 0, valid: true };
        }
      }));

      sendToUI({
        type: 'compression/refresh-quotas-result',
        requestId,
        payload: { keys: results.filter(Boolean), manual }
      });
    } catch (e) {
      console.error("Failed to refresh quotas:", e);
      sendToUI({
        type: 'compression/refresh-quotas-result',
        requestId,
        payload: { keys: [], manual, error: e.message }
      });
    }
  },

  'compression/start': async (requestId, payload) => {
    const { scale = 2, format = 'PNG', tinifyKeys, zipName = '' } = payload || {};
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中图层', { error: true });
      sendToUI({ type: 'compression/done', requestId, payload: { items: [], zipName: '', error: '请先选中需要导出的图层' } });
      return;
    }
    
    try {
      const myCancelEpoch = activeCancelEpoch;
      const total = selection.length;
      const keys = (tinifyKeys || []).filter(k => (k.compressCount || 0) < 500);
      const isCloudCompress = keys.length > 0;
      
      const compressedItems = new Array(total);
      let completedCount = 0;
      let keyPointer = 0;

      // Parallel worker pool (Concurrency: 6 for maximum network & export throughput)
      const CONCURRENCY = Math.min(6, total);
      let nextIndex = 0;

      sendToUI({
        type: 'compression/progress',
        requestId,
        payload: {
          phase: 'start',
          current: 0,
          total,
          layerName: selection[0]?.name || '图层',
          text: `启动并发引擎 (${CONCURRENCY} 线程)...`
        }
      });

      async function worker() {
        while (nextIndex < total) {
          if (activeCancelEpoch !== myCancelEpoch) return;
          const i = nextIndex++;
          const node = selection[i];
          const layerName = node.name || `图层 ${i + 1}`;

          sendToUI({
            type: 'compression/progress',
            requestId,
            payload: {
              phase: isCloudCompress ? 'compressing' : 'extracting',
              current: completedCount,
              total,
              layerName,
              text: isCloudCompress ? `正在云端压缩: ${layerName}` : `正在提取: ${layerName}`
            }
          });

          // 1. Export from Figma
          const bytes = await node.exportAsync({
            format: format,
            constraint: { type: 'SCALE', value: scale }
          });

          let finalBytes = bytes;

          // 2. Cloud Compression (if keys available)
          if (isCloudCompress) {
            let success = false;
            let lastError = null;
            let attempts = 0;

            while (!success && attempts < keys.length) {
              const currentKeyObj = keys[(keyPointer + attempts) % keys.length];
              if (!currentKeyObj || currentKeyObj.compressCount >= 500) {
                attempts++;
                continue;
              }

              try {
                const targetUrl = 'https://api.walkyufeng.xyz/tinify-compress';
                const response = await fetch(targetUrl, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/octet-stream',
                    'X-Tinify-Key': currentKeyObj.key
                  },
                  body: bytes
                });

                if (response.ok) {
                  let countHeader = null;
                  if (response.headers) {
                    countHeader = typeof response.headers.get === 'function'
                      ? response.headers.get('Compression-Count')
                      : (response.headers['compression-count'] || response.headers['Compression-Count']);
                  }

                  if (countHeader) {
                    const parsedCount = parseInt(countHeader, 10);
                    currentKeyObj.compressCount = parsedCount;
                    sendToUI({
                      type: 'compression/quota-update',
                      requestId,
                      payload: { apiKey: currentKeyObj.key, count: parsedCount }
                    });
                  }

                  const compBuf = await response.arrayBuffer();
                  finalBytes = new Uint8Array(compBuf);
                  success = true;
                  keyPointer = (keyPointer + 1) % keys.length; // Rotate key for next image
                } else {
                  const status = response.status;
                  lastError = await response.text();
                  if (status === 429) {
                    currentKeyObj.compressCount = 500;
                    sendToUI({
                      type: 'compression/quota-update',
                      requestId,
                      payload: { apiKey: currentKeyObj.key, count: 500 }
                    });
                  }
                  attempts++;
                }
              } catch (err) {
                lastError = err.message;
                attempts++;
              }
            }

            if (!success) {
              console.warn(`[Cloud Compress Failed for ${layerName}, using original bytes]:`, lastError);
            }
          }

          compressedItems[i] = {
            name: layerName,
            bytes: finalBytes,
            format
          };

          completedCount++;
          sendToUI({
            type: 'compression/progress',
            requestId,
            payload: {
              phase: 'item_done',
              current: completedCount,
              total,
              layerName,
              text: `已处理 (${completedCount}/${total})`
            }
          });
        }
      }

      const workers = [];
      for (let w = 0; w < CONCURRENCY; w++) {
        workers.push(worker());
      }
      await Promise.all(workers);

      if (activeCancelEpoch !== myCancelEpoch) {
        return;
      }

      sendToUI({
        type: 'compression/progress',
        requestId,
        payload: {
          phase: 'packing',
          current: total,
          total,
          layerName: 'ZIP 打包',
          text: '正在生成 ZIP 压缩包...'
        }
      });

      figma.notify(`✨ ${total} 个图层处理完毕，正在下载...`, { timeout: 1200 });
      sendToUI({ type: 'compression/done', requestId, payload: { items: compressedItems, zipName } });
    } catch (e) {
      console.error('[Compression Export Error]', e);
      sendToUI({ type: 'compression/done', requestId, payload: { items: [], zipName: '', error: e.message } });
      figma.notify(`导出失败: ${e.message}`, { error: true });
    }
  },

  // --- 2. Translation Handlers (UI-side network architecture) ---
  // code.js has NO network access in Figma sandbox.
  // Flow: code.js collects texts → sends to UI → UI fetches translation → sends back → code.js writes.

  'translation/start': async (requestId, payload) => {
    const { targetLanguage = 'en', preserveRichText = false, scenario = 'auto', compactUiWidth = true, simplifyText = true } = payload || {};
    const textNodes = SelectionEngine.getTextNodes(null, true);

    if (textNodes.length === 0) {
      figma.notify('请先选择包含文本的图层或画板');
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, error: { message: '未选中任何文本图层' } },
      });
      return;
    }

    // 1. Collect unique texts with node mapping, frame name and optional tagging
    const nodeTexts = textNodes.map((n) => {
      let text = n.characters;
      let richStyles = null;
      if (preserveRichText && RichTextHelper.isRich(n)) {
        const extracted = RichTextHelper.extract(n);
        text = extracted.taggedText;
        richStyles = extracted.styles;
      }
      let frameName = '';
      let p = n.parent;
      while (p && p.type !== 'PAGE') {
        if (p.type === 'FRAME' || p.type === 'SECTION' || p.type === 'COMPONENT') {
          frameName = p.name || '';
          break;
        }
        p = p.parent;
      }
      return { id: n.id, text, richStyles, frameName, layerName: n.name || '' };
    });

    const detectedScenario = SelectionEngine.inferScenario(figma.currentPage.selection);

    // 2. Send to UI for translation (UI has network access)
    sendToUI({
      type: 'translation/do-translate',
      requestId,
      payload: {
        targetLanguage,
        nodeTexts,
        preserveRichText,
        scenario,
        detectedScenario,
        simplifyText: (simplifyText !== false && compactUiWidth !== false),
        compactUiWidth: (simplifyText !== false && compactUiWidth !== false)
      },
    });
    // UI will call back with 'translation/apply-results'
  },

  'translation/apply-results': async (requestId, payload) => {
    const { results, preserveRichText, protectText = true, isSchemeClone = false, fallbackWarning = '' } = payload || {};
    // results = [{ id, translated, richStyles }]
    if (!results || results.length === 0) {
      figma.notify('翻译结果为空');
      sendToUI({ type: 'task/failed', requestId, payload: { taskId: requestId, error: { message: '翻译结果为空' } } });
      return;
    }

    // 1. Filter valid nodes to modify
    const nodesToModify = [];
    const targetItems = [];

    for (const item of results) {
      const node = await figma.getNodeByIdAsync(item.id);
      if (node && node.type === 'TEXT' && item.translated && item.translated !== node.characters) {
        if (protectText !== false && DataProtectionEngine.isProtected(node.characters)) {
          continue;
        }
        nodesToModify.push(node);
        targetItems.push(item);
      }
    }

    // 2. Record clean in-memory history before changing (only for in-place text translation, NOT cloned frames)
    if (!isSchemeClone && nodesToModify.length > 0) {
      NodeHistoryManager.recordBeforeChange(nodesToModify, 'translate');
    }

    // 3. Batch preload all needed fonts concurrently
    const fontsToPreload = [];
    for (let i = 0; i < nodesToModify.length; i++) {
      const node = nodesToModify[i];
      const item = targetItems[i];
      if (preserveRichText && item.richStyles && Array.isArray(item.richStyles)) {
        for (const s of item.richStyles) {
          const fn = s.fontName || s.font;
          if (fn && fn !== figma.mixed) fontsToPreload.push(fn);
        }
      }
      if (node.fontName && node.fontName !== figma.mixed) {
        fontsToPreload.push(node.fontName);
      }
    }
    await FontManagerService.preloadFonts(fontsToPreload);

    // 4. Smooth slice write-back with microtask yielding
    let completed = 0;
    const SLICE_SIZE = 15;
    for (let i = 0; i < nodesToModify.length; i += SLICE_SIZE) {
      const sliceNodes = nodesToModify.slice(i, i + SLICE_SIZE);
      const sliceItems = targetItems.slice(i, i + SLICE_SIZE);

      for (let j = 0; j < sliceNodes.length; j++) {
        const node = sliceNodes[j];
        const item = sliceItems[j];
        try {
          if (preserveRichText && item.richStyles) {
            await NativeRichTextEngine.apply(node, item.translated, item.richStyles);
          } else {
            const baseFont = node.fontName === figma.mixed ? node.getRangeFontName(0, 1) : node.fontName;
            await FontManagerService.safeLoadFont(baseFont);
            if (node.fontName === figma.mixed) {
              node.fontName = baseFont;
            }
            node.characters = item.translated;
          }
          completed++;
        } catch (e) {
          console.error('[Write Node Error]', e);
        }
      }

      if (i + SLICE_SIZE < nodesToModify.length) {
        await new Promise(r => setTimeout(r, 0));
      }
    }

    if (fallbackWarning) {
      figma.notify(`⚠️ ${fallbackWarning}（已完成 ${completed} 个图层翻译）`, { timeout: 4500 });
    } else if (completed > 0) {
      figma.notify(`⚡️ 翻译完成，已更新 ${completed} 个文本图层`);
    } else {
      figma.notify(`⚡️ 选中文本均为纯数据或已是目标语言，内容保持原样`);
    }

    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, scope: 'translate', message: `翻译完成 ${completed} 个图层` },
    });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'translation/frame-scheme-run': async (requestId, payload) => {
    const { scheme, preserveRichText, compactUiWidth = true, simplifyText = true } = payload || {};
    if (!scheme || !Array.isArray(scheme.languages) || scheme.languages.length === 0) {
      figma.notify('当前多语言方案尚未添加目标语种，请先编辑方案添加语言', { error: true });
      sendToUI({ type: 'task/failed', requestId, payload: { scope: 'translate', error: { message: '方案未配置目标语种' } } });
      return;
    }
    const selection = figma.currentPage.selection;
    const targets = selection.filter(n => n.type === 'FRAME' || n.type === 'SECTION' || n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'GROUP' || n.type === 'TEXT');

    if (targets.length === 0) {
      figma.notify('请先选中至少一个画板、组件、编组或文本');
      sendToUI({ type: 'task/failed', requestId, payload: { scope: 'translate', error: { message: '未选中目标' } } });
      return;
    }

    const gap = (scheme.spacing !== undefined && scheme.spacing !== null && !isNaN(Number(scheme.spacing)))
      ? Math.max(0, Number(scheme.spacing))
      : 100;

    // Compute union bounding box across all selected targets so multi-artboard cloning never overlaps!
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of targets) {
      if (n.x < minX) minX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.x + n.width > maxX) maxX = n.x + n.width;
      if (n.y + n.height > maxY) maxY = n.y + n.height;
    }
    const strideX = (maxX - minX) + gap;
    const strideY = (maxY - minY) + gap;

    const batches = [];
    const allClones = [];

    for (let langIdx = 0; langIdx < scheme.languages.length; langIdx++) {
      const langObj = scheme.languages[langIdx];
      const langCode = langObj.code;
      const langTexts = [];
      const step = langIdx + 1;
      
      for (const node of targets) {
        const clone = node.clone();
        if (node.parent) {
          node.parent.appendChild(clone);
        }
        
        if (scheme.direction === 'right') {
          clone.x = node.x + strideX * step;
          clone.y = node.y;
        } else {
          clone.x = node.x;
          clone.y = node.y + strideY * step;
        }
        
        // Format cloned artboard name according to scheme.namingPattern
        clone.name = formatArtboardName(scheme.namingPattern, node.name, langObj);
        clone.setPluginData('volc_locale', langObj.locale || langCode);
        clone.setPluginData('volc_lang_code', langCode);
        clone.setPluginData('volc_orig_base_name', node.name || '');
        clone.setPluginData('volc_last_renamed_to', clone.name);
        
        allClones.push(clone);
        
        // Gather visible unlocked texts only
        const textNodes = [];
        function walk(n) {
          if (!n || n.visible === false || n.locked === true) return;
          if (n.type === 'TEXT') textNodes.push(n);
          if ('children' in n) n.children.forEach(walk);
        }
        walk(clone);
        
        for (const t of textNodes) {
          if (!t.characters || !t.characters.trim()) continue;
          if (preserveRichText && RichTextHelper.isRich(t)) {
            const extracted = RichTextHelper.extract(t);
            langTexts.push({ id: t.id, text: extracted.taggedText, richStyles: extracted.styles });
          } else {
            langTexts.push({ id: t.id, text: t.characters });
          }
        }
      }
      
      if (langTexts.length > 0) {
        batches.push({ targetLanguage: langCode, nodeTexts: langTexts });
      }
    }

    if (allClones.length > 0) {
      schemeUndoStack.push({ clones: allClones, originals: targets });
      if (schemeUndoStack.length > 20) schemeUndoStack.shift();
      figma.currentPage.selection = allClones;
      figma.viewport.scrollAndZoomIntoView(allClones);
    }

    if (batches.length === 0) {
      figma.notify('画板中没有可翻译的可见文本');
      sendToUI({ type: 'task/completed', requestId, payload: { scope: 'translate' } });
      sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
      return;
    }

    figma.notify('⚡️ 正在生成并翻译多语言画板矩阵...');
    const detectedScenario = SelectionEngine.inferScenario(selection);
    sendToUI({
      type: 'translation/do-scheme-translate',
      requestId,
      payload: {
        batches,
        preserveRichText,
        scenario: scheme.scenario || 'auto',
        detectedScenario,
        simplifyText: (simplifyText !== false && compactUiWidth !== false),
        compactUiWidth: (simplifyText !== false && compactUiWidth !== false)
      }
    });
  },

  'translation/scheme-cleanup-failed': async () => {
    const latest = schemeUndoStack.pop();
    if (latest && Array.isArray(latest.clones)) {
      for (const node of latest.clones) {
        try {
          if (node && !node.removed) node.remove();
        } catch (e) {}
      }
      if (Array.isArray(latest.originals)) {
        const validOriginals = latest.originals.filter(n => n && !n.removed);
        if (validOriginals.length > 0) {
          figma.currentPage.selection = validOriginals;
        }
      }
    }
    sendToUI({ type: 'selection/changed', payload: SelectionEngine.scan() });
  },

  'translation/scheme-undo': async (requestId) => {
    let removedCount = 0;
    while (schemeUndoStack.length > 0 && removedCount === 0) {
      const entry = schemeUndoStack.pop();
      if (entry && Array.isArray(entry.clones)) {
        for (const node of entry.clones) {
          try {
            if (node && !node.removed) {
              node.remove();
              removedCount++;
            }
          } catch (e) {
            console.warn('[Scheme Undo] Failed to remove node:', e);
          }
        }
        if (removedCount > 0 && Array.isArray(entry.originals)) {
          const validOriginals = entry.originals.filter(n => n && !n.removed);
          if (validOriginals.length > 0) {
            figma.currentPage.selection = validOriginals;
            figma.viewport.scrollAndZoomIntoView(validOriginals);
          }
        }
      }
    }

    if (removedCount > 0) {
      figma.notify(`↩️ 已成功撤回，移除了 ${removedCount} 个批量生成的画板`);
    } else {
      figma.notify('当前没有可撤回的批量画板记录');
    }

    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, scope: 'translate', message: `已撤回` },
    });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'artboards/detect-languages': async (requestId, payload) => {
    const { pattern = '{locale}' } = payload || {};
    const selection = figma.currentPage.selection || [];
    let targets = [];

    for (const node of selection) {
      if (node.type === 'SECTION' && 'children' in node) {
        // Only if user selected a SECTION container, take its immediate child artboards
        const frameChildren = node.children.filter(n => 
          n.type === 'FRAME' || n.type === 'COMPONENT' || n.type === 'COMPONENT_SET' || n.type === 'INSTANCE'
        );
        if (frameChildren.length > 0) {
          targets.push(...frameChildren);
        } else {
          targets.push(node);
        }
      } else if (node.type === 'FRAME' || node.type === 'COMPONENT' || node.type === 'COMPONENT_SET' || node.type === 'INSTANCE' || node.type === 'GROUP') {
        // The user explicitly selected this artboard: ONLY rename this node! Do not unpack inner layers!
        targets.push(node);
      }
    }

    if (targets.length === 0) {
      // If user selected an inner child layer (text, shape), find its top-level artboard
      const parentFrames = new Set();
      for (const node of selection) {
        let curr = node;
        while (curr && curr.parent && curr.parent.type !== 'PAGE') {
          if (curr.parent.type === 'SECTION') break;
          curr = curr.parent;
        }
        if (curr && (curr.type === 'FRAME' || curr.type === 'SECTION' || curr.type === 'COMPONENT' || curr.type === 'COMPONENT_SET' || curr.type === 'INSTANCE' || curr.type === 'GROUP')) {
          parentFrames.add(curr);
        }
      }
      targets = Array.from(parentFrames);
    }

    if (targets.length === 0) {
      sendToUI({
        type: 'artboards/languages-detected',
        requestId,
        payload: { error: '未选中画板', artboards: [] }
      });
      return;
    }

    // Sort artboards in natural visual reading order: top-to-bottom, left-to-right
    const sortedTargets = LayoutEngine.sortByVisualOrder(targets);

    const detectedList = [];
    for (let i = 0; i < sortedTargets.length; i++) {
      const artboard = sortedTargets[i];
      const pluginDataLocale = artboard.getPluginData('volc_locale') || '';

      // Gather ALL text inside artboard with font sizes
      const textItems = [];
      function walk(n) {
        if (n.visible === false) return;
        if (n.type === 'TEXT' && n.characters) {
          const t = n.characters.trim();
          if (t && !/^[\d\s.,:;!?%$\/()\-+*#@€£¥₹]+$/.test(t)) {
            let fontSize = 12;
            try {
              if (typeof n.fontSize === 'number') fontSize = n.fontSize;
              else if (typeof n.getRangeFontSize === 'function') fontSize = n.getRangeFontSize(0, 1) || 12;
            } catch (e) {}
            textItems.push({ text: t, fontSize });
          }
        }
        if ('children' in n) {
          for (const c of n.children) walk(c);
        }
      }
      walk(artboard);

      // Sort by font size descending so headlines/titles appear first
      textItems.sort((a, b) => (b.fontSize || 0) - (a.fontSize || 0));
      const prominentTexts = textItems.slice(0, 10).map(item => item.text);
      // Combine ALL text layers to provide complete linguistic context
      const combinedText = textItems.map(item => item.text).join(' ');

      let detectResult = null;
      if (pluginDataLocale && I18N_LOCALE_MAP[pluginDataLocale]) {
        const stdLoc = I18N_LOCALE_MAP[pluginDataLocale];
        detectResult = {
          code: stdLoc.split('-')[0],
          locale: stdLoc,
          confidence: 'high',
          source: 'plugin-data'
        };
      } else {
        detectResult = LanguageDetector.detect(combinedText, artboard.name);
      }

      const locale = detectResult.locale;
      const code = detectResult.code;
      const langName = I18N_LANGUAGE_NAMES[locale] || locale;
      const flag = I18N_LANGUAGE_FLAGS[locale] || '🌐';

      // Preserve clean base name across repeated renames so {name}_{locale} never doubles suffixes
      let baseOriginalName = artboard.name || '';
      try {
        const savedBase = artboard.getPluginData('volc_orig_base_name');
        const lastRenamedTo = artboard.getPluginData('volc_last_renamed_to');
        if (savedBase && lastRenamedTo && artboard.name === lastRenamedTo) {
          baseOriginalName = savedBase;
        }
      } catch (e) {}

      const previewName = formatArtboardName(pattern, baseOriginalName, {
        code,
        locale,
        name: langName,
        en: locale
      });

      detectedList.push({
        id: artboard.id,
        currentName: artboard.name,
        originalName: baseOriginalName,
        previewName,
        code,
        locale,
        langName,
        flag,
        confidence: detectResult.confidence,
        source: detectResult.source || 'text',
        sampleText: combinedText.slice(0, 150),
        prominentTexts,
        pluginDataLocale,
        textCount: textItems.length
      });
    }

    sendToUI({
      type: 'artboards/languages-detected',
      requestId,
      payload: {
        artboards: detectedList,
        pattern
      }
    });
  },

  'artboards/apply-locales-rename': async (requestId, payload) => {
    const { renames = [] } = payload || {};
    const resolvedItems = [];
    for (const item of renames) {
      try {
        let node = null;
        if (typeof figma.getNodeByIdAsync === 'function') {
          node = await figma.getNodeByIdAsync(item.id);
        }
        if (!node) {
          try {
            node = (figma.currentPage.selection || []).find(n => n.id === item.id);
          } catch (e) {}
        }
        if (!node) {
          try {
            node = figma.currentPage.findOne(n => n.id === item.id);
          } catch (e) {}
        }
        if (node && item.newName && typeof item.newName === 'string') {
          resolvedItems.push({ node, item });
        } else {
          console.warn(`[Artboard Rename] Node not found or invalid newName for item:`, item);
        }
      } catch (err) {
        console.warn(`[Artboard Rename] Error resolving node ${item.id}:`, err);
      }
    }

    if (resolvedItems.length > 0) {
      NodeHistoryManager.recordLayerNamesBeforeChange(resolvedItems.map(r => r.node), 'layers');
    }

    let renamedCount = 0;
    for (const { node, item } of resolvedItems) {
      try {
        const finalName = item.newName.trim();
        try {
          const savedBase = node.getPluginData('volc_orig_base_name');
          const lastRenamedTo = node.getPluginData('volc_last_renamed_to');
          if (!savedBase || (lastRenamedTo && node.name !== lastRenamedTo)) {
            node.setPluginData('volc_orig_base_name', item.baseName || node.name);
          }
          node.setPluginData('volc_last_renamed_to', finalName);
          if (item.locale) {
            node.setPluginData('volc_locale', item.locale);
          }
        } catch (e) {}
        node.name = finalName;
        renamedCount++;
      } catch (err) {
        console.warn(`[Artboard Rename] Error renaming node ${item.id}:`, err);
      }
    }

    if (renamedCount > 0) {
      figma.notify(`✅ 成功重命名 ${renamedCount} 个画板`);
    } else {
      figma.notify(`⚠️ 未能重命名画板 (未找到对应图层)`, { error: true });
    }

    sendToUI({
      type: 'artboards/rename-completed',
      requestId,
      payload: { renamedCount, total: renames.length }
    });
    sendToUI({
      type: 'selection/changed',
      requestId,
      payload: { ...SelectionEngine.scan(), suppressAutoDetect: true }
    });
  },

  'translation/undo': async (requestId) => {
    // If the user explicitly selected specific text layer(s) directly, undo only those.
    // If user selected a Frame/Group or nothing, undo the most recent transaction cleanly!
    const directSelection = figma.currentPage.selection;
    const isExplicitTextOnly = directSelection.length > 0 && directSelection.every(n => n.type === 'TEXT');
    const textNodes = isExplicitTextOnly ? directSelection : null;
    const result = await NodeHistoryManager.undo('translate', textNodes);

    if (result.restored > 0) {
      figma.notify(`↩️ 已成功撤回，恢复 ${result.restored} 个图层至上一步`);
    } else if (result.reason === 'selection_no_history') {
      figma.notify('当前选中的图层在本次会话中没有可撤回的修改记录');
    } else {
      figma.notify('当前没有可撤回的翻译记录');
    }
    
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, message: `已撤回 ${result.restored} 个图层` },
    });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  // --- 3. Fill Handlers ---
  'fill/smart': async (requestId) => {
    const textNodes = SelectionEngine.getTextNodes();
    if (textNodes.length === 0) {
      figma.notify('请先选中包含文本的图层或画板');
      sendToUI({ type: 'task/failed', requestId, payload: { taskId: requestId, error: { message: '未选中文本图层' } } });
      return;
    }

    NodeHistoryManager.recordBeforeChange(textNodes, 'fill');

    let count = 0;
    for (let i = 0; i < textNodes.length; i++) {
      const node = textNodes[i];
      const original = node.characters;
      const isRich = RichTextHelper.isRich(node);

      try {
        if (isRich) {
          const extracted = RichTextHelper.extract(node);
          const modifiedTagged = SmartMockEngine.mockTaggedText(extracted.taggedText, node);
          if (modifiedTagged !== extracted.taggedText) {
            await RichTextHelper.apply(node, modifiedTagged, extracted.styles);
            count++;
          }
        } else {
          const modified = SmartMockEngine.mockText(original, node);
          if (modified !== original) {
            let baseFont;
            if (node.fontName === figma.mixed) {
              baseFont = node.getRangeFontName(0, 1);
              await FontManagerService.safeLoadFont(baseFont);
              node.fontName = baseFont;
            } else {
              baseFont = node.fontName;
              await FontManagerService.safeLoadFont(baseFont);
            }
            node.characters = modified;
            count++;
          }
        }
      } catch (err) {
        console.error('[Smart Fill Node Error]', err);
      }
    }

    figma.notify(`✨ 数据模拟完成 (替换了 ${count} 个数据节点)`);
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, message: `替换完成` },
    });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'fill/undo': async (requestId) => {
    const directSelection = figma.currentPage.selection;
    const isExplicitTextOnly = directSelection.length > 0 && directSelection.every(n => n.type === 'TEXT');
    const textNodes = isExplicitTextOnly ? directSelection : null;
    const result = await NodeHistoryManager.undo('fill', textNodes);

    if (result.restored > 0) {
      figma.notify(`↩️ 已撤回 ${result.restored} 个图层的填充`);
    } else if (result.reason === 'selection_no_history') {
      figma.notify('当前选中的图层在本次会话中没有可撤回的填充记录');
    } else {
      figma.notify('当前没有可撤回的填充记录');
    }
    
    sendToUI({ type: 'task/completed', requestId, payload: { taskId: requestId, message: '撤回完成' } });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'fill/start': async (requestId, payload) => {
    const { lines, prefix = '', suffix = '', mode = 'sequential' } = payload || {};
    const validLines = Array.isArray(lines) ? lines.filter(l => typeof l === 'string' && l.trim().length > 0) : [];
    if (validLines.length === 0) {
      figma.notify('请提供有效的非空填充数据');
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, scope: 'fill', error: { message: '填充内容为空' } },
      });
      return;
    }

    // Order top-level selection & inner text nodes strictly by Canvas Visual Reading Order (Top-to-Bottom, Left-to-Right)
    const visualSelection = LayerOrganizerEngine.sortGroupByCanvasReadingOrder(figma.currentPage.selection || []);
    const seenTextIds = new Set();
    const textNodes = [];
    for (const rootNode of visualSelection) {
      const inner = SelectionEngine.getTextNodes([rootNode]);
      const orderedInner = inner.length > 1
        ? LayerOrganizerEngine.sortGroupByCanvasReadingOrder(inner)
        : inner;
      for (const tn of orderedInner) {
        if (!seenTextIds.has(tn.id)) {
          seenTextIds.add(tn.id);
          textNodes.push(tn);
        }
      }
    }
    if (textNodes.length === 0) {
      figma.notify('请先选中需要填充的可见文本图层');
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, scope: 'fill', error: { message: '未选中文本图层' } },
      });
      return;
    }

    NodeHistoryManager.recordBeforeChange(textNodes, 'fill');

    let count = 0;
    for (let i = 0; i < textNodes.length; i++) {
      const node = textNodes[i];
      try {
        let baseFont;
        if (node.fontName === figma.mixed) {
          baseFont = node.getRangeFontName(0, 1);
          await FontManagerService.safeLoadFont(baseFont);
          node.fontName = baseFont;
        } else {
          baseFont = node.fontName;
          await FontManagerService.safeLoadFont(baseFont);
        }

        let raw = validLines[i % validLines.length];
        if (mode === 'random') {
          raw = validLines[Math.floor(Math.random() * validLines.length)];
        } else if (mode === 'reverse') {
          raw = validLines[(validLines.length - 1) - (i % validLines.length)];
        }

        node.characters = `${prefix}${raw}${suffix}`;
        count++;
      } catch (err) {
        console.error('[Fill Node Error]', err);
      }
    }

    figma.notify(`✨ 成功填充 ${count} 个文本图层`);
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, scope: 'fill', message: `成功填充 ${count} 个图层` },
    });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'layers/rename': async (requestId, payload) => {
    const { lines, prefix = '', suffix = '', mode = 'sequential' } = payload || {};
    const validLines = Array.isArray(lines) ? lines.filter(l => typeof l === 'string' && l.trim().length > 0) : [];
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要重命名的图层');
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, scope: 'layers', error: { message: '未选中图层' } },
      });
      return;
    }

    // Isolated 'layers' undo stack (never pollutes 'fill' or 'translate')
    NodeHistoryManager.recordLayerNamesBeforeChange(selection, 'layers');

    // Follow Canvas Visual Reading Order (Top-to-Bottom rows, Left-to-Right columns) so banner naming matches visual layout!
    const orderedSelection = LayerOrganizerEngine.sortGroupByCanvasReadingOrder(selection);
    let count = 0;
    for (let i = 0; i < orderedSelection.length; i++) {
      const node = orderedSelection[i];
      let raw = node.name;
      if (validLines.length > 0) {
        if (mode === 'random') {
          raw = validLines[Math.floor(Math.random() * validLines.length)];
        } else if (mode === 'reverse') {
          raw = validLines[(validLines.length - 1) - (i % validLines.length)];
        } else {
          raw = validLines[i % validLines.length];
        }
      }
      node.name = `${prefix}${raw}${suffix}`;
      count++;
    }

    figma.notify(`🏷️ 成功重命名 ${count} 个图层（可点撤回恢复）`);
    sendToUI({
      type: 'layers/renamed',
      requestId,
      payload: {
        ok: true,
        renamedCount: count,
        ...LayerOrganizerEngine.serializeSelection(figma.currentPage.selection)
      }
    });
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, scope: 'layers', message: `成功重命名 ${count} 个图层` },
    });
    sendToUI({ type: 'selection/changed', requestId, payload: { ...SelectionEngine.scan(), suppressAutoDetect: true } });
  },

  'layers/undo': async (requestId) => {
    const result = await NodeHistoryManager.undo('layers');
    if (result.restored > 0) {
      figma.notify(`↩️ 已撤回图层命名，恢复 ${result.restored} 个图层`);
    } else {
      figma.notify('当前没有可撤回的图层命名记录');
    }
    sendToUI({
      type: 'layers/renamed',
      requestId,
      payload: {
        ok: result.restored > 0,
        renamedCount: 0,
        undoneCount: result.restored,
        ...LayerOrganizerEngine.serializeSelection(figma.currentPage.selection)
      }
    });
    sendToUI({ type: 'selection/changed', requestId, payload: { ...SelectionEngine.scan(), suppressAutoDetect: true } });
  },

  // --- 4. Crop & Tools Handlers ---
  'line-height/fixed-to-auto': async (requestId) => {
    const textNodes = SelectionEngine.getTextNodes();
    if (textNodes.length === 0) {
      figma.notify('请先选中包含文本的图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, scope: 'tools', error: { message: '未选中文本图层' } },
      });
      return;
    }

    let count = 0;
    for (const node of textNodes) {
      try {
        if (node.fontName === figma.mixed) {
          const uniqueFonts = new Map();
          const len = node.characters.length;
          for (let i = 0; i < len; i++) {
            const f = node.getRangeFontName(i, i + 1);
            if (f && f !== figma.mixed) {
              const k = `${f.family}::${f.style}`;
              if (!uniqueFonts.has(k)) uniqueFonts.set(k, f);
            }
          }
          await FontManagerService.preloadFonts(Array.from(uniqueFonts.values()));
        } else {
          await FontManagerService.safeLoadFont(node.fontName);
        }

        if (node.lineHeight !== figma.mixed) {
          if (node.lineHeight.unit !== 'AUTO') {
            node.lineHeight = { unit: 'AUTO' };
            count++;
          }
        } else {
          const len = node.characters.length;
          let changed = false;
          for (let i = 0; i < len; i++) {
            const lh = node.getRangeLineHeight(i, i + 1);
            if (lh.unit !== 'AUTO') {
              node.setRangeLineHeight(i, i + 1, { unit: 'AUTO' });
              changed = true;
            }
          }
          if (changed) count++;
        }
      } catch (err) {
        console.error('[LineHeight Auto Error]', err);
      }
    }

    figma.notify(`✨ 已将 ${count} 个文本图层行高设为 Auto`);
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, message: `已将 ${count} 个图层转为 auto 行高` },
    });
  },

  'line-height/auto-to-pixels': async (requestId) => {
    const textNodes = SelectionEngine.getTextNodes();
    if (textNodes.length === 0) {
      figma.notify('请先选中包含文本的图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, error: { message: '未选中文本图层' } },
      });
      return;
    }

    let count = 0;
    for (const node of textNodes) {
      try {
        if (node.fontName !== figma.mixed && node.fontSize !== figma.mixed) {
          if (node.lineHeight !== figma.mixed && node.lineHeight.unit === 'AUTO') {
            await figma.loadFontAsync(node.fontName);
            const exactHeight = await getExactDefaultLineHeight(node.fontName, node.fontSize);
            node.lineHeight = { unit: 'PIXELS', value: exactHeight };
            count++;
          }
        } else {
          const len = node.characters.length;
          let changed = false;
          for (let i = 0; i < len; i++) {
            const lh = node.getRangeLineHeight(i, i + 1);
            if (lh.unit === 'AUTO') {
              const font = node.getRangeFontName(i, i + 1);
              const sz = node.getRangeFontSize(i, i + 1);
              if (font !== figma.mixed && typeof sz === 'number') {
                await figma.loadFontAsync(font);
                const exactHeight = await getExactDefaultLineHeight(font, sz);
                node.setRangeLineHeight(i, i + 1, { unit: 'PIXELS', value: exactHeight });
                changed = true;
              }
            }
          }
          if (changed) count++;
        }
      } catch (err) {
        console.error('[LineHeight Convert Error]', err);
      }
    }

    figma.notify(`📏 已将 ${count} 个文本图层的 auto 行高具体化为默认固定行高`);
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, message: `已将 ${count} 个文本图层转为默认固定行高` },
    });
  },

  'crop/trim-png': async (requestId) => {
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要裁切透明边缘的 PNG 图片或图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, error: { message: '未选中图层' } },
      });
      return;
    }

    const imageNodes = [];
    
    // Helper function to extract or export image data from a node
    async function processCandidateNode(node) {
      if (!node || node.removed) return;
      
      let imgFill = null;
      if ('fills' in node && Array.isArray(node.fills)) {
        imgFill = node.fills.find(f => f.type === 'IMAGE' && f.imageHash);
      }

      let rawBytes = null;
      if (imgFill) {
        try {
          const image = figma.getImageByHash(imgFill.imageHash);
          if (image) {
            rawBytes = await image.getBytesAsync();
          }
        } catch (e) {
          console.error('[Get Image Bytes Error]', e);
        }
      }

      let exportedBytes = null;
      let prevFills = null;
      try {
        // Suppress any solid background fills during export so Figma exports on a true transparent canvas
        if ('fills' in node && Array.isArray(node.fills)) {
          const hasSolid = node.fills.some(f => f.type === 'SOLID');
          if (hasSolid) {
            prevFills = node.fills;
            node.fills = node.fills.filter(f => f.type !== 'SOLID');
          }
        }

        const maxDim = Math.max(node.width, node.height);
        const scale = maxDim > 3000 ? 1 : (maxDim > 1500 ? 1.5 : 2);
        exportedBytes = await node.exportAsync({
          format: 'PNG',
          constraint: { type: 'SCALE', value: scale }
        });
      } catch (e) {
        console.error('[Export Node Error]', e);
      } finally {
        if (prevFills !== null) {
          try { node.fills = prevFills; } catch (e2) {}
        }
      }

      // Primary bytes: rawBytes if scaleMode is FILL; otherwise exportedBytes rendering actual canvas bounds
      const primaryBytes = (imgFill && imgFill.scaleMode === 'FILL' && rawBytes) ? rawBytes : (exportedBytes || rawBytes);

      if (primaryBytes) {
        imageNodes.push({
          nodeId: node.id,
          nodeType: node.type,
          nodeName: node.name,
          bytes: primaryBytes,
          rawBytes: rawBytes || null,
          exportedBytes: exportedBytes || null,
          width: node.width,
          height: node.height,
          hasChildren: ('children' in node && node.children.length > 0),
          isContainerFrame: (node.type === 'FRAME' || node.type === 'COMPONENT' || node.type === 'INSTANCE') && 'children' in node && node.children.length > 0,
          scaleMode: imgFill ? imgFill.scaleMode : null,
          type: imgFill ? 'image_fill' : 'rendered_node'
        });
      }
    }

    for (const node of selection) {
      await processCandidateNode(node);
    }

    if (imageNodes.length === 0) {
      figma.notify('未找到有效的图片或图层', { error: true });
      sendToUI({
        type: 'crop/completed',
        requestId,
        payload: { trimmedCount: 0 }
      });
      return;
    }

    sendToUI({
      type: 'crop/do-trim-images',
      requestId,
      payload: { images: imageNodes }
    });
  },

  'crop/apply-trimmed-image': async (requestId, payload) => {
    const {
      nodeId, newBytes, origW, origH, cropX, cropY, cropW, cropH,
      noCropNeeded, type, nodeType, isContainerFrame,
      topTrim, bottomTrim, leftTrim, rightTrim,
      batchIndex = 0, batchTotal = 1
    } = payload || {};

    const node = await figma.getNodeByIdAsync(nodeId);
    if (!node || node.removed || noCropNeeded || !newBytes) {
      if (batchIndex === batchTotal - 1) {
        sendToUI({ type: 'crop/completed', requestId, payload: { trimmedCount: 0 } });
      }
      return;
    }

    try {
      const newImage = figma.createImage(newBytes);
      const scaleX = node.width / (origW || node.width);
      const scaleY = node.height / (origH || node.height);
      const newW = Math.max(1, Math.round(cropW * scaleX));
      const newH = Math.max(1, Math.round(cropH * scaleY));
      const dx = cropX * scaleX;
      const dy = cropY * scaleY;

      // Handle position with rotation
      const rot = ('rotation' in node && typeof node.rotation === 'number') ? node.rotation : 0;
      const rad = (rot * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const shiftX = dx * cos - dy * sin;
      const shiftY = dx * sin + dy * cos;

      if (isContainerFrame && 'children' in node && node.children.length > 0) {
        // For container frames with children: adjust frame size and shift children so absolute canvas positions are preserved
        node.x += shiftX;
        node.y += shiftY;
        node.resize(newW, newH);
        // Clear any solid background fills on the frame so it remains transparent
        if ('fills' in node && Array.isArray(node.fills)) {
          node.fills = node.fills.filter(f => f.type !== 'SOLID');
        }
        for (const child of node.children) {
          child.x -= dx;
          child.y -= dy;
        }
      } else if ('fills' in node && node.type !== 'GROUP') {
        node.x += shiftX;
        node.y += shiftY;
        if ('resize' in node) {
          node.resize(newW, newH);
        }
        // Set ONLY the transparent image fill, removing any previous solid background
        node.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: newImage.hash }];
      } else {
        // Protect vector/text Groups from destructive rasterization
        figma.notify(`⚠️ 图层「${node.name}」为纯编组而非位图图层，已自动跳过保护原结构`);
        if (batchIndex === batchTotal - 1) {
          sendToUI({ type: 'crop/completed', requestId, payload: { trimmedCount: 0 } });
        }
        return;
      }

      figma.notify(`✂️ PNG 透明边缘已精确裁切 (上:${Math.round(topTrim * scaleY)}px 下:${Math.round(bottomTrim * scaleY)}px 左:${Math.round(leftTrim * scaleX)}px 右:${Math.round(rightTrim * scaleX)}px)`);
      if (batchIndex === batchTotal - 1) {
        sendToUI({ type: 'crop/completed', requestId, payload: { trimmedCount: batchTotal } });
      }
    } catch (e) {
      console.error('[Apply Trim Error]', e);
      figma.notify('裁切应用失败: ' + e.message, { error: true });
      if (batchIndex === batchTotal - 1) {
        sendToUI({ type: 'crop/completed', requestId, payload: { error: e.message } });
      }
    }
  },

  'tools/auto-mark-export': async (requestId) => {
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要标注切图的画板或图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, scope: 'tools', error: { message: '未选中图层' } },
      });
      return;
    }

    try {
      const stats = AutoMarkExportEngine.processSelection(selection);
      if (stats.totalMarked === 0) {
        figma.notify('⚠️ 未在当前选区中识别到需要切图的 Icon 或图片', { timeout: 3500 });
      } else {
        figma.notify(`✅ 标注完成！已标记 ${stats.iconCount} 个图标 (SVG) 与 ${stats.imageCount} 张图片 (PNG)`, { timeout: 4000 });
      }
      sendToUI({
        type: 'tools/auto-mark-export-completed',
        requestId,
        payload: stats
      });
    } catch (err) {
      console.error('[AutoMarkExport Error]', err);
      figma.notify(`切图标注异常: ${err.message}`, { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { scope: 'tools', error: { message: err.message } }
      });
    }
  },

  'tools/clear-export-marks': async (requestId) => {
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要清除切图标注的画板或图层', { error: true });
      return;
    }
    try {
      const res = AutoMarkExportEngine.clearSelectionExportMarks(selection);
      if (res.clearedCount === 0) {
        figma.notify('当前选区内没有已添加的切图标注');
      } else {
        figma.notify(`🧹 已清除当前选区内 ${res.clearedCount} 个图层的切图导出标记`);
      }
      sendToUI({
        type: 'tools/clear-export-marks-completed',
        requestId,
        payload: res
      });
    } catch (err) {
      console.error('[ClearExportMarks Error]', err);
      figma.notify(`清除标注异常: ${err.message}`, { error: true });
    }
  },

  'layers/inspect-selection': async (requestId) => {
    const selection = figma.currentPage.selection;
    const snapshot = LayerOrganizerEngine.serializeSelection(selection);
    sendToUI({
      type: 'layers/selection-inspected',
      requestId,
      payload: snapshot
    });
  },

  'layers/sort': async (requestId, payload) => {
    if (isSortingLayersLock) return;
    isSortingLayersLock = true;
    try {
      const { direction = 'asc', basis = 'canvas', includeSnapshot = false } = payload || {};
      const selection = figma.currentPage.selection;
      const res = await LayerOrganizerEngine.sortSelection(selection, { direction, basis });

      if (!res.ok) {
        let errMsg = '请先选中至少 2 个同级图层进行排序';
        if (res.reason === 'empty') errMsg = '请先在画布中选中需要理清顺序的图层';
        else if (res.reason === 'need_multiple') errMsg = '请选中至少 2 个图层（或包含多个子图层的容器）';
        else if (res.reason === 'instance_locked') errMsg = '组件实例内部子图层受 Figma 限制无法调整顺序';
        else if (res.reason === 'not_siblings') errMsg = '请选中同一父级下的多个图层进行排序';
        figma.notify(`⚠️ ${errMsg}`, { error: true });
        sendToUI({
          type: 'layers/sorted',
          requestId,
          payload: {
            ok: false,
            error: errMsg,
            ...(includeSnapshot ? LayerOrganizerEngine.serializeSelection(selection) : {})
          }
        });
        return;
      }

      const dirLabel = direction === 'desc' ? '倒序' : '正序';
      const basisLabel = basis === 'name' ? '按名称' : '按画布位置';
      const toastMsg = res.sortedSingleContainerName
        ? `✓ 已将「${res.sortedSingleContainerName}」内 ${res.sortedCount} 个子图层${basisLabel}${dirLabel}理清`
        : (res.changed
            ? `✓ 已将 ${res.sortedCount} 个图层${basisLabel}${dirLabel}理清`
            : `✓ 当前 ${res.sortedCount} 个图层已是${basisLabel}${dirLabel}状态`);
      figma.notify(toastMsg);

      const snapshot = includeSnapshot
        ? LayerOrganizerEngine.serializeSelection(figma.currentPage.selection)
        : {};
      sendToUI({
        type: 'layers/sorted',
        requestId,
        payload: { ok: true, changed: res.changed, sortedCount: res.sortedCount, message: toastMsg, ...snapshot }
      });
    } catch (err) {
      console.error('[LayerSort Error]', err);
      figma.notify(`图层排序异常: ${err.message || '未知错误'}`, { error: true });
      sendToUI({
        type: 'layers/sorted',
        requestId,
        payload: { ok: false, error: err.message || '图层排序异常' }
      });
    } finally {
      isSortingLayersLock = false;
    }
  },

  'layers/batch-rename': async (requestId, payload) => {
    const { renames = [] } = payload || {};
    if (!Array.isArray(renames) || renames.length === 0) {
      sendToUI({
        type: 'layers/renamed',
        requestId,
        payload: { ok: false, renamedCount: 0, ...LayerOrganizerEngine.serializeSelection(figma.currentPage.selection) }
      });
      return;
    }

    // Pre-fetch all target nodes via async API first so the subsequent name mutations commit in one atomic Undo step
    const resolved = await Promise.all(
      renames.map(async (item) => {
        if (!item || !item.id || typeof item.newName !== 'string') return null;
        const node = await figma.getNodeByIdAsync(item.id);
        return (node && !node.removed) ? { node, newName: item.newName } : null;
      })
    );

    const validResolved = resolved.filter(Boolean);
    if (validResolved.length > 0) {
      NodeHistoryManager.recordLayerNamesBeforeChange(validResolved.map(r => r.node), 'layers');
    }

    let renamedCount = 0;
    for (const entry of validResolved) {
      if (entry.node.name !== entry.newName) {
        entry.node.name = entry.newName;
        renamedCount++;
      }
    }

    if (renamedCount > 0) {
      figma.notify(`✓ 已重命名 ${renamedCount} 个图层`);
    }

    const summary = SelectionEngine.scan();
    sendToUI({ type: 'selection/changed', payload: { ...summary, suppressAutoDetect: true } });
    sendToUI({
      type: 'layers/renamed',
      requestId,
      payload: {
        ok: true,
        renamedCount,
        ...LayerOrganizerEngine.serializeSelection(figma.currentPage.selection)
      }
    });
  },

  'artboards/create-canvas-composite': async (requestId, payload) => {
    const { withTitles = true, columns = 'auto' } = payload || {};
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要拼图的画板或图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, scope: 'tools', error: { message: '未选中图层' } },
      });
      return;
    }

    let loadedTitleFont = { family: "Inter", style: "Regular" };
    try {
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    } catch (e0) {}
    try {
      await figma.loadFontAsync({ family: "Inter", style: "Bold" });
      loadedTitleFont = { family: "Inter", style: "Bold" };
    } catch (e) {
      try {
        await figma.loadFontAsync({ family: "Roboto", style: "Bold" });
        loadedTitleFont = { family: "Roboto", style: "Bold" };
      } catch (err) {}
    }

    try {
      const rows = buildCollageRows(selection, columns);
      const allNodesCount = selection.length;

      let maxX = -Infinity, minY = Infinity;
      for (const n of selection) {
        if (n.x + n.width > maxX) maxX = n.x + n.width;
        if (n.y < minY) minY = n.y;
      }

      const parentFrame = figma.createFrame();
      parentFrame.name = withTitles ? `📋 设计方案拼图(带标题) - ${allNodesCount}个画板` : `📋 设计方案拼图(无标题) - ${allNodesCount}个画板`;
      parentFrame.fills = [{ type: 'SOLID', color: { r: 0.957, g: 0.957, b: 0.961 } }];
      parentFrame.cornerRadius = 16;
      parentFrame.layoutMode = 'VERTICAL';
      parentFrame.itemSpacing = 36;
      parentFrame.paddingLeft = 40;
      parentFrame.paddingRight = 40;
      parentFrame.paddingTop = 40;
      parentFrame.paddingBottom = 40;
      parentFrame.primaryAxisSizingMode = 'AUTO';
      parentFrame.counterAxisSizingMode = 'AUTO';

      for (const row of rows) {
        const rowFrame = figma.createFrame();
        rowFrame.name = 'Row';
        rowFrame.layoutMode = 'HORIZONTAL';
        rowFrame.itemSpacing = 36;
        rowFrame.fills = [];
        rowFrame.primaryAxisSizingMode = 'AUTO';
        rowFrame.counterAxisSizingMode = 'AUTO';

        for (const node of row) {
          const clone = node.clone();
          if (withTitles) {
            const cardFrame = figma.createFrame();
            cardFrame.name = node.name;
            cardFrame.layoutMode = 'VERTICAL';
            cardFrame.primaryAxisSizingMode = 'AUTO';
            cardFrame.counterAxisSizingMode = 'AUTO';
            cardFrame.itemSpacing = 12;
            cardFrame.fills = [];

            const titleText = figma.createText();
            try {
              titleText.fontName = loadedTitleFont;
            } catch(e){}
            titleText.fontSize = 20;
            titleText.characters = node.name;
            titleText.fills = [{ type: 'SOLID', color: { r: 0.094, g: 0.094, b: 0.106 } }];

            cardFrame.appendChild(titleText);
            cardFrame.appendChild(clone);
            rowFrame.appendChild(cardFrame);
          } else {
            rowFrame.appendChild(clone);
          }
        }
        parentFrame.appendChild(rowFrame);
      }

      parentFrame.x = maxX + 80;
      parentFrame.y = minY;

      figma.currentPage.selection = [parentFrame];
      figma.viewport.scrollAndZoomIntoView([parentFrame]);
      figma.notify('✨ 拼图画板已生成！按 ⌘+Shift+C 即可复制超清图片到聊天框', { timeout: 4000 });

      sendToUI({
        type: 'task/completed',
        requestId,
        payload: { taskId: requestId, scope: 'tools', message: '拼图画板生成成功' }
      });
    } catch (err) {
      console.error('[Create Canvas Composite Error]', err);
      figma.notify('生成拼图画板失败: ' + err.message, { error: true });
      sendToUI({ type: 'task/failed', requestId, payload: { scope: 'tools', error: { message: err.message } } });
    }
  },

  'artboards/render-composite-for-local': async (requestId, payload) => {
    const { withTitles = true, columns = 'auto' } = payload || {};
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要拼图的画板或图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, error: { message: '未选中图层' } },
      });
      return;
    }

    figma.notify('⏳ 正在导出并合成拼图...', { timeout: 1500 });

    try {
      const rows = buildCollageRows(selection, columns);
      const rowsPayload = [];

      for (const row of rows) {
        const rowItems = [];
        for (const node of row) {
          // Dynamic safe scaling to prevent browser/clipboard canvas memory overflow on huge artboards
          const maxDim = Math.max(node.width, node.height);
          const safeScale = maxDim > 3000 ? 1 : (maxDim > 1800 ? 1.5 : 2);
          const bytes = await node.exportAsync({
            format: 'PNG',
            constraint: { type: 'SCALE', value: safeScale }
          });
          rowItems.push({
            name: node.name,
            width: Math.round(node.width * safeScale),
            height: Math.round(node.height * safeScale),
            bytes
          });
        }
        rowsPayload.push(rowItems);
      }

      sendToUI({
        type: 'artboards/do-local-image-clipboard',
        requestId,
        payload: { rows: rowsPayload, withTitles: withTitles !== false }
      });
    } catch (err) {
      console.error('[Render Composite For Local Error]', err);
      figma.notify('导出画板失败: ' + err.message, { error: true });
    }
  },

  'artboards/export-files-for-local': async (requestId) => {
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要复制的画板或图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, error: { message: '未选中图层' } },
      });
      return;
    }

    figma.notify('⏳ 正在导出画板文件...', { timeout: 1500 });

    try {
      const sortedNodes = LayoutEngine.sortByVisualOrder(selection);

      const files = [];
      for (let i = 0; i < sortedNodes.length; i++) {
        const node = sortedNodes[i];
        const bytes = await node.exportAsync({
          format: 'PNG',
          constraint: { type: 'SCALE', value: 2 }
        });
        const safeName = (node.name || `Artboard_${i + 1}`).replace(/[\\/:*?"<>|]/g, '_');
        files.push({
          name: safeName,
          bytes
        });
      }

      sendToUI({
        type: 'artboards/do-local-files-clipboard',
        requestId,
        payload: { files }
      });
    } catch (err) {
      console.error('[Export Files For Local Error]', err);
      figma.notify('导出画板失败: ' + err.message, { error: true });
    }
  },

  'export/export-selected-artboards': async (requestId) => {
    const selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.notify('请先选中需要导出的画板或图层', { error: true });
      sendToUI({
        type: 'task/failed',
        requestId,
        payload: { taskId: requestId, error: { message: '未选中图层' } },
      });
      return;
    }

    figma.notify('⏳ 正在导出所选画板...', { timeout: 1500 });

    try {
      const sortedNodes = LayoutEngine.sortByVisualOrder(selection);

      const items = [];
      for (let i = 0; i < sortedNodes.length; i++) {
        const node = sortedNodes[i];
        const bytes = await node.exportAsync({
          format: 'PNG',
          constraint: { type: 'SCALE', value: 2 }
        });
        const safeName = (node.name || `Artboard_${i + 1}`).replace(/[\\/:*?"<>|]/g, '_');
        items.push({
          name: safeName,
          format: 'PNG',
          bytes
        });
      }

      sendToUI({
        type: 'export/completed-artboards',
        requestId,
        payload: {
          items,
          zipName: `所选画板切图_${items.length}张`
        }
      });
      figma.notify(`✅ 成功导出 ${items.length} 个画板切图`);
    } catch (err) {
      console.error('[Export Selected Artboards Error]', err);
      figma.notify('批量导出失败: ' + err.message, { error: true });
      sendToUI({ type: 'task/failed', requestId, payload: { scope: 'tools', error: { message: err.message } } });
    }
  },

  'color/preview': async (requestId, payload) => {
    const { hue = 0, saturation = 0, lightness = 0, scope = 'all', protectNeutrals = true, selectionEpoch } = payload || {};
    if (selectionEpoch !== undefined && selectionEpoch !== currentColorVersion) {
      return; // Stale preview packet from previous selection, ignore!
    }
    if (hue === 0 && saturation === 0 && lightness === 0 && OriginalColorState.size === 0) {
      return;
    }
    const targetNodes = getCachedColorNodes();
    
    for (let i = 0; i < targetNodes.length; i++) {
      const node = targetNodes[i];
      if (node.removed) continue;
      
      let original = OriginalColorState.get(node.id);
      if (!original) {
        original = {
          node,
          fills: ('fills' in node && Array.isArray(node.fills)) ? clonePaints(node.fills) : [],
          strokes: ('strokes' in node && Array.isArray(node.strokes)) ? clonePaints(node.strokes) : []
        };
        OriginalColorState.set(node.id, original);
      }
      
      if ('fills' in node && original.fills.length > 0) {
        try {
          if (scope === 'all' || scope === 'fill') {
            node.fills = adjustPaints(original.fills, hue, saturation, lightness, protectNeutrals);
          } else {
            node.fills = original.fills;
          }
        } catch (e) {}
      }
      
      if ('strokes' in node && original.strokes.length > 0) {
        try {
          if (scope === 'all' || scope === 'stroke') {
            node.strokes = adjustPaints(original.strokes, hue, saturation, lightness, protectNeutrals);
          } else {
            node.strokes = original.strokes;
          }
        } catch (e) {}
      }
    }
  },

  'color/discard-preview': async () => {
    currentColorVersion++;
    revertActiveColorPreview();
  },

  'color/reset': async (requestId) => {
    currentColorVersion++;
    revertActiveColorPreview();
    figma.notify('🔄 调色已重置');
  },

  'color/apply': async (requestId, payload) => {
    currentColorVersion++;
    const { hue = 0, saturation = 0, lightness = 0, scope = 'all', protectNeutrals = true } = payload || {};
    const targetNodes = getCachedColorNodes();
    
    for (const node of targetNodes) {
      if (node.removed) continue;
      const original = OriginalColorState.get(node.id);
      const baseFills = original ? original.fills : (('fills' in node && Array.isArray(node.fills)) ? node.fills : []);
      const baseStrokes = original ? original.strokes : (('strokes' in node && Array.isArray(node.strokes)) ? node.strokes : []);

      if ('fills' in node && baseFills.length > 0) {
        try {
          if (scope === 'all' || scope === 'fill') {
            node.fills = adjustPaints(baseFills, hue, saturation, lightness, protectNeutrals);
          } else if (original) {
            node.fills = original.fills;
          }
        } catch (e) {}
      }
      if ('strokes' in node && baseStrokes.length > 0) {
        try {
          if (scope === 'all' || scope === 'stroke') {
            node.strokes = adjustPaints(baseStrokes, hue, saturation, lightness, protectNeutrals);
          } else if (original) {
            node.strokes = original.strokes;
          }
        } catch (e) {}
      }
    }
    OriginalColorState.clear();
    cachedColorNodes = null;
    figma.notify('🎨 调色已应用');
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'color/replace-exact': async (requestId, payload) => {
    const { sourceHex, targetHex, scope = 'all', matchTolerance = 18 } = payload || {};
    const targetNodes = getAllColorNodes(figma.currentPage.selection);
    const targetRgb = hexToRgb01(targetHex);
    const sourceRgb = hexToRgb01(sourceHex);

    if (!targetRgb || !sourceRgb) {
      figma.notify('颜色代码解析失败', { error: true });
      return;
    }

    let count = 0;
    for (const node of targetNodes) {
      let modified = false;
      if ('fills' in node && (scope === 'all' || scope === 'fill') && Array.isArray(node.fills)) {
        const newFills = node.fills.map(fill => {
          if (fill.type === 'SOLID' && isColorClose(fill.color, sourceRgb, matchTolerance)) {
            modified = true;
            return { ...fill, color: targetRgb };
          }
          return fill;
        });
        if (modified) {
          try { node.fills = newFills; } catch(e){}
        }
      }
      if ('strokes' in node && (scope === 'all' || scope === 'stroke') && Array.isArray(node.strokes)) {
        const newStrokes = node.strokes.map(stroke => {
          if (stroke.type === 'SOLID' && isColorClose(stroke.color, sourceRgb, matchTolerance)) {
            modified = true;
            return { ...stroke, color: targetRgb };
          }
          return stroke;
        });
        if (modified) {
          try { node.strokes = newStrokes; } catch(e){}
        }
      }
      if (modified) count++;
    }

    figma.notify(`🎯 已将 ${count} 个图层的 ${sourceHex} 精准替换为 ${targetHex}`);
    sendToUI({ type: 'task/completed', requestId, payload: { taskId: requestId, message: `替换了 ${count} 处色彩` } });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'theme/recolor-to-tone': async (requestId, payload) => {
    const { baseHex, targetHex, scope = 'all' } = payload || {};
    const targetNodes = getAllColorNodes(figma.currentPage.selection);
    if (!targetNodes || targetNodes.length === 0) {
      figma.notify('请先在画布上选中需要换色的设计内容', { error: true });
      return;
    }

    const targetRgb = hexToRgb01(targetHex);
    if (!targetRgb) {
      figma.notify('未能识别目标颜色色值', { error: true });
      return;
    }

    let baseHsl = null;
    const baseRgb = hexToRgb01(baseHex);
    if (baseRgb) {
      baseHsl = rgbToHsl(baseRgb.r, baseRgb.g, baseRgb.b);
    } else {
      const scan = SelectionEngine.scan();
      if (scan && scan.dominantColor) {
        baseHsl = { h: scan.dominantColor.h, s: scan.dominantColor.s / 100, l: scan.dominantColor.l / 100 };
      }
    }
    if (!baseHsl) {
      baseHsl = { h: 217, s: 1, l: 0.5 };
    }

    const targetHsl = rgbToHsl(targetRgb.r, targetRgb.g, targetRgb.b);

    let modifiedCount = 0;
    for (const node of targetNodes) {
      let nodeModified = false;
      if ('fills' in node && (scope === 'all' || scope === 'fill') && Array.isArray(node.fills) && node.fills.length > 0) {
        const newFills = node.fills.map(fill => {
          const adapted = recolorPaintToTone(fill, baseHsl, targetHsl);
          if (adapted !== fill) nodeModified = true;
          return adapted;
        });
        if (nodeModified) {
          try { node.fills = newFills; } catch (e) {}
        }
      }
      if ('strokes' in node && (scope === 'all' || scope === 'stroke') && Array.isArray(node.strokes) && node.strokes.length > 0) {
        const newStrokes = node.strokes.map(stroke => {
          const adapted = recolorPaintToTone(stroke, baseHsl, targetHsl);
          if (adapted !== stroke) nodeModified = true;
          return adapted;
        });
        if (nodeModified) {
          try { node.strokes = newStrokes; } catch (e) {}
        }
      }
      if (nodeModified) modifiedCount++;
    }

    figma.notify(`✨ 选中设计已自适应切换至 ${targetHex.toUpperCase()} 整体色调`);
    sendToUI({ type: 'task/completed', requestId, payload: { taskId: requestId, message: `已自适应切换至 ${targetHex} 整体色调` } });
    sendToUI({ type: 'selection/changed', requestId, payload: SelectionEngine.scan() });
  },

  'images/batch-import': async (requestId, payload) => {
    const { items, cols = 5, xGap = 24, yGap = 24 } = payload || {};
    if (!Array.isArray(items) || items.length === 0) {
      figma.notify('没有可导入的图片数据', { error: true });
      sendToUI({ type: 'task/failed', requestId, payload: { scope: 'import', error: { message: '没有可导入的图片数据' } } });
      return;
    }

    const numCols = Math.max(1, parseInt(cols) || 5);
    const numXGap = Math.max(0, parseInt(xGap) || 0);
    const numYGap = Math.max(0, parseInt(yGap) || 0);
    const isSingleRow = numCols >= items.length;

    const center = figma.viewport.center;
    let container;

    if (isSingleRow) {
      container = figma.createFrame();
      container.name = `批量导入_${items.length}张`;
      container.fills = [];
      container.layoutMode = 'HORIZONTAL';
      container.itemSpacing = numXGap;
      container.counterAxisAlignItems = 'MIN';
      container.primaryAxisSizingMode = 'AUTO';
      container.counterAxisSizingMode = 'AUTO';
    } else {
      container = figma.createFrame();
      container.name = `批量导入_${items.length}张`;
      container.fills = [];
      container.layoutMode = 'VERTICAL';
      container.itemSpacing = numYGap;
      container.counterAxisAlignItems = 'MIN';
      container.primaryAxisSizingMode = 'AUTO';
      container.counterAxisSizingMode = 'AUTO';
    }

    container.x = Math.round(center.x);
    container.y = Math.round(center.y);

    let currentRowFrame = null;
    let rowCount = 0;
    let successCount = 0;
    const createdNodes = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      try {
        let createdNode = null;
        const w = Math.max(1, Math.round(item.width || 100));
        const h = Math.max(1, Math.round(item.height || 100));
        const targetName = item.layerName || item.name || `Image_${i + 1}`;

        // 优先为 SVG 生成原生可编辑矢量图层
        if (item.isSvg && typeof item.svgText === 'string' && item.svgText.trim()) {
          try {
            const svgNode = figma.createNodeFromSvg(item.svgText);
            svgNode.name = targetName;
            if (item.width && item.height && typeof svgNode.resize === 'function') {
              svgNode.resize(w, h);
            }
            createdNode = svgNode;
          } catch (svgErr) {
            console.warn('[Batch Import] createNodeFromSvg fallback to PNG:', svgErr);
          }
        }

        if (!createdNode && item.bytes) {
          const uint8Data = new Uint8Array(item.bytes);
          const image = figma.createImage(uint8Data);
          const rect = figma.createRectangle();
          rect.name = targetName;
          rect.resize(w, h);
          rect.fills = [{
            type: 'IMAGE',
            imageHash: image.hash,
            scaleMode: 'FILL'
          }];
          createdNode = rect;
        }

        if (!createdNode) continue;

        createdNode.opacity = 0;
        createdNodes.push(createdNode);

        if (isSingleRow) {
          container.appendChild(createdNode);
        } else {
          if (successCount % numCols === 0) {
            rowCount++;
            currentRowFrame = figma.createFrame();
            currentRowFrame.name = `第 ${rowCount} 行`;
            currentRowFrame.fills = [];
            currentRowFrame.layoutMode = 'HORIZONTAL';
            currentRowFrame.itemSpacing = numXGap;
            currentRowFrame.counterAxisAlignItems = 'MIN';
            currentRowFrame.primaryAxisSizingMode = 'AUTO';
            currentRowFrame.counterAxisSizingMode = 'AUTO';
            container.appendChild(currentRowFrame);
          }
          currentRowFrame.appendChild(createdNode);
        }
        successCount++;
      } catch (err) {
        console.error(`Failed to create image node for ${item.name}:`, err);
      }
    }

    if (successCount === 0 || createdNodes.length === 0) {
      container.remove();
      figma.notify('图片节点生成失败，请检查图片格式或尺寸', { error: true });
      sendToUI({ type: 'task/failed', requestId, payload: { scope: 'import', error: { message: '图片节点生成失败' } } });
      return;
    }

    // 1. 自动定位到所有导入图片的区域，并缩小到能看到全部的位置
    figma.viewport.scrollAndZoomIntoView([container]);
    const fitZoom = figma.viewport.zoom;

    const comfortableZoom = Math.min(fitZoom * 0.78, 1.0);
    figma.viewport.zoom = comfortableZoom;

    const containerCenterX = container.x + container.width / 2;
    const containerCenterY = container.y + container.height / 2;
    const offsetScreenPx = 220;
    figma.viewport.center = {
      x: containerCenterX - (offsetScreenPx / comfortableZoom),
      y: containerCenterY
    };

    figma.currentPage.selection = [container];

    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const totalRects = createdNodes.length;

    let fadeSteps = 4;
    let stepDelay = 18;
    if (totalRects <= 6) {
      fadeSteps = 5;
      stepDelay = 20;
    } else if (totalRects <= 15) {
      fadeSteps = 4;
      stepDelay = 16;
    } else if (totalRects <= 30) {
      fadeSteps = 3;
      stepDelay = 14;
    } else if (totalRects <= 60) {
      fadeSteps = 3;
      stepDelay = 10;
    } else {
      fadeSteps = 2;
      stepDelay = 8;
    }

    for (let i = 0; i < totalRects; i++) {
      const rect = createdNodes[i];
      sendToUI({
        type: 'images/import-progress',
        payload: {
          current: i + 1,
          total: totalRects,
          percent: Math.round(((i + 1) / totalRects) * 100),
          name: `(${i + 1}/${totalRects}) ${rect.name}`
        }
      });

      for (let step = 1; step <= fadeSteps; step++) {
        rect.opacity = step / fadeSteps;
        await sleep(stepDelay);
      }
      rect.opacity = 1;
    }

    figma.notify(`✨ 成功导入并排列 ${successCount} 个图像/矢量元素`);
    sendToUI({
      type: 'task/completed',
      requestId,
      payload: { taskId: requestId, scope: 'import', message: `已成功导入并排版 ${successCount} 张图片` }
    });
  },
};

// Vertical-Slice Route Registry (Startup Duplicate-Route Guard)
const RouteRegistry = new Map();
function registerRoute(route, handler) {
  if (typeof route !== 'string' || !route) {
    throw new Error('[RouteRegistry] Route name must be a non-empty string');
  }
  if (typeof handler !== 'function') {
    throw new Error(`[RouteRegistry] Handler for "${route}" must be a function`);
  }
  if (RouteRegistry.has(route)) {
    throw new Error(`[RouteRegistry] Duplicate route registration blocked: "${route}"`);
  }
  RouteRegistry.set(route, handler);
}

for (const routeKey of Object.keys(Handlers)) {
  registerRoute(routeKey, Handlers[routeKey]);
}

// Central Request Router
async function handleUIRequest(request) {
  const { type, requestId, payload } = request;
  try {
    const handler = RouteRegistry.get(type);
    if (typeof handler === 'function') {
      await handler(requestId, payload);
    } else {
      console.log(`[Router] Unhandled action: ${type}`, payload);
      sendToUI({
        type: 'task/completed',
        requestId,
        payload: { taskId: requestId, message: `指令 ${type} 执行完成` },
      });
    }
  } catch (err) {
    console.error(`[Router] Error executing ${type}:`, err);
    figma.notify(`执行异常: ${err.message}`, { error: true });
    sendToUI({
      type: 'task/failed',
      requestId,
      payload: {
        taskId: requestId,
        error: { code: 'EXEC_ERROR', message: err.message },
      },
    });
  }
}

// =====================================================================
// 6. BOOTSTRAP & LIFECYCLE
// =====================================================================
async function bootstrap() {
  // 1. Render UI Frame
  figma.showUI(__html__, {
    width: CONFIG.UI.WIDTH,
    height: CONFIG.UI.HEIGHT,
    themeColors: true,
    title: CONFIG.UI.TITLE,
  });

  // 2. Bind Message Listener
  figma.ui.onmessage = async (msg) => {
    await handleUIRequest(msg);
  };

  // 3. Bind Canvas Selection Listener
  let debounceTimer = null;
  figma.on('selectionchange', () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const summary = SelectionEngine.scan();
      sendToUI({ type: 'selection/changed', payload: summary });
    }, 80);
  });

  // 4. Push Initial State to UI
  const settings = await StorageEngine.getSettings();
  const styleLibrary = await StorageEngine.getStyleLibrary();
  const selection = SelectionEngine.scan();

  const currentUser = getCurrentUserSafely();

  let hasDocConfig = false;
  try {
    const rawDoc = figma.root.getPluginData('volcbox_doc_config');
    if (rawDoc) {
      hasDocConfig = true;
    }
  } catch (e) {}

  if (settings.cloudSync?.syncKey) {
    void CloudSyncEngine.registerWithControlCenter(settings.cloudSync.syncKey);
  }

  sendToUI({
    type: 'app/initialized',
    payload: { settings, styleLibrary, selection, hasDocConfig, currentUser },
  });

  // 5. Silent Auto-Sync on Launch
  if (settings.accountSync?.enabled !== false && currentUser?.id) {
    setTimeout(async () => {
      try {
        const syncRes = await CloudSyncEngine.syncForUser(currentUser.id, settings);
        if (syncRes && syncRes.appliedSettings) {
          const merged = await StorageEngine.saveSettings(syncRes.appliedSettings);
          if (!merged.accountSync) merged.accountSync = {};
          merged.accountSync.lastSyncTime = syncRes.updatedAt;
          await StorageEngine.saveSettings({ accountSync: merged.accountSync });
          sendToUI({
            type: 'account/sync-status-updated',
            payload: {
              success: true,
              status: 'synced',
              lastSyncTime: syncRes.updatedAt,
              settings: merged,
              message: '✨ 已自动同步云端偏好设置'
            }
          });
        }
      } catch (e) {
        console.warn('[Account AutoSync Launch Error]', e);
      }
    }, 400);
  }
}

bootstrap();

