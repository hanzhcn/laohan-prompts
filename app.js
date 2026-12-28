(() => {
  const CATEGORIES = window.LAOHAN_CATEGORIES || [];
  const PROMPTS = window.LAOHAN_PROMPTS || [];

  const STAR_KEY = 'laohan_prompts_starred_v1';
  const THEME_KEY = 'laohan_prompts_theme_v1';
  const COLLAPSE_CHARS = 210;

  const state = {
    category: 'all',
    skill: '',
    skillsOpen: false,
    query: '',
    starred: loadStarred(),
    expanded: new Set(),
    theme: loadTheme(),
  };

  const els = {
    searchInput: document.getElementById('searchInput'),
    searchKbd: document.getElementById('searchKbd'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    categoryBar: document.getElementById('categoryBar'),
    skillToggleBtn: document.getElementById('skillToggleBtn'),
    skillToggleLabel: document.getElementById('skillToggleLabel'),
    activeSkillBadge: document.getElementById('activeSkillBadge'),
    skillBar: document.getElementById('skillBar'),
    resultSummary: document.getElementById('resultSummary'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    promptGrid: document.getElementById('promptGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    themeText: document.getElementById('themeText'),
    toast: document.getElementById('toast'),
    fillDialog: document.getElementById('fillDialog'),
    fillForm: document.getElementById('fillForm'),
    fillDialogTitle: document.getElementById('fillDialogTitle'),
    fillFields: document.getElementById('fillFields'),
    fillPreview: document.getElementById('fillPreview'),
    closeFillBtn: document.getElementById('closeFillBtn'),
    cancelFillBtn: document.getElementById('cancelFillBtn'),
  };

  let toastTimer = null;
  let activeFillItem = null;
  let activeFillTokens = [];

  function loadStarred() {
    try {
      const raw = localStorage.getItem(STAR_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
    } catch {
      return new Set();
    }
  }

  function saveStarred() {
    try {
      localStorage.setItem(STAR_KEY, JSON.stringify([...state.starred]));
    } catch {
      // ignore storage quota / private mode errors
    }
  }

  function loadTheme() {
    try {
      const t = localStorage.getItem(THEME_KEY);
      return t === 'light' || t === 'dark' ? t : 'auto';
    } catch {
      return 'auto';
    }
  }

  function applyTheme() {
    if (state.theme === 'auto') {
      document.documentElement.removeAttribute('data-theme');
      els.themeIcon.textContent = '◐';
      els.themeText.textContent = '自动';
    } else if (state.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      els.themeIcon.textContent = '☾';
      els.themeText.textContent = '深色';
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      els.themeIcon.textContent = '☀';
      els.themeText.textContent = '浅色';
    }
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // ignore
    }
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2000);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function extractPlaceholders(text) {
    const matches = [...text.matchAll(/【([^】]{1,40})】/g)].map((m) => m[1]);
    return [...new Set(matches)];
  }

  function collectSkills() {
    const counts = new Map();
    for (const item of PROMPTS) {
      for (const sk of item.skills || []) {
        counts.set(sk, (counts.get(sk) || 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }

  function matchesFilters(item, ignoreCategory = false) {
    if (!ignoreCategory) {
      if (state.category === 'starred' && !state.starred.has(item.id)) return false;
      if (state.category !== 'all' && state.category !== 'starred' && item.category !== state.category) {
        return false;
      }
    }
    if (state.skill && !(item.skills || []).includes(state.skill)) return false;
    if (state.query) {
      const q = state.query.toLowerCase();
      const hay = [
        item.title,
        item.when,
        item.prompt,
        item.tip || '',
        item.source || '',
        ...(item.skills || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    }
    return true;
  }

  function renderCategories() {
    els.categoryBar.textContent = '';
    for (const cat of CATEGORIES) {
      let count = 0;
      if (cat.id === 'all') {
        count = PROMPTS.filter((p) => matchesFilters(p, true)).length;
      } else if (cat.id === 'starred') {
        count = PROMPTS.filter((p) => state.starred.has(p.id) && matchesFilters(p, true)).length;
      } else {
        count = PROMPTS.filter((p) => p.category === cat.id && matchesFilters(p, true)).length;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      const toneCls = cat.tone ? ` tone-${cat.tone}` : '';
      btn.className = `cat-pill${toneCls}${state.category === cat.id ? ' active' : ''}`;
      btn.setAttribute('aria-pressed', String(state.category === cat.id));

      const labelSpan = document.createElement('span');
      labelSpan.textContent = cat.label;
      const countSpan = document.createElement('span');
      countSpan.className = 'cat-count';
      countSpan.textContent = String(count);

      btn.append(labelSpan, countSpan);
      btn.addEventListener('click', () => {
        state.category = cat.id;
        renderAll();
      });
      els.categoryBar.appendChild(btn);
    }
  }

  function renderSkills() {
    els.skillBar.textContent = '';
    const skills = collectSkills();
    if (!skills.length) return;

    els.skillToggleLabel.textContent = `按联动 Skill / 工具筛选 (${skills.length})`;
    els.skillToggleBtn.setAttribute('aria-expanded', String(state.skillsOpen));
    els.skillBar.hidden = !state.skillsOpen;

    if (state.skill) {
      els.activeSkillBadge.hidden = false;
      els.activeSkillBadge.textContent = `${state.skill} ✕`;
    } else {
      els.activeSkillBadge.hidden = true;
      els.activeSkillBadge.textContent = '';
    }

    for (const [sk, count] of skills) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `skill-chip${state.skill === sk ? ' active' : ''}`;
      btn.setAttribute('aria-pressed', String(state.skill === sk));
      btn.textContent = `${sk} (${count})`;
      btn.addEventListener('click', () => {
        state.skill = state.skill === sk ? '' : sk;
        if (state.skill && state.category !== 'all' && !PROMPTS.some((p) => matchesFilters(p))) {
          state.category = 'all';
        }
        if (window.matchMedia('(max-width: 820px)').matches) {
          state.skillsOpen = false;
        }
        renderAll();
      });
      els.skillBar.appendChild(btn);
    }
  }

  function buildCard(item) {
    const isStarred = state.starred.has(item.id);
    const isLong = item.prompt.length > COLLAPSE_CHARS || item.prompt.split('\n').length > 5;
    const isExpanded = state.expanded.has(item.id);
    const placeholders = extractPlaceholders(item.prompt);
    const catMeta = CATEGORIES.find((c) => c.id === item.category);
    const tone = catMeta && catMeta.tone ? catMeta.tone : '';

    const card = document.createElement('article');
    card.className = `card${item.pinned ? ' pinned-card' : ''}${tone ? ` tone-${tone}` : ''}`;
    card.dataset.id = item.id;

    if (typeof item.step === 'number') {
      const watermark = document.createElement('span');
      watermark.className = 'card-step-watermark';
      watermark.setAttribute('aria-hidden', 'true');
      watermark.textContent = String(item.step);
      card.appendChild(watermark);
    }

    const head = document.createElement('div');
    head.className = 'card-head';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'card-title-group';

    const h2 = document.createElement('h2');
    h2.className = 'card-title';
    h2.textContent = item.title;

    const whenP = document.createElement('p');
    whenP.className = 'card-when';
    whenP.textContent = item.when;

    titleGroup.append(h2, whenP);

    const headTools = document.createElement('div');
    headTools.className = 'card-head-tools';

    if (typeof item.step === 'number') {
      const stepBadge = document.createElement('span');
      stepBadge.className = 'step-badge';
      stepBadge.title = `推荐第 ${item.step} 步使用`;
      stepBadge.textContent = `#${item.step}`;
      headTools.appendChild(stepBadge);
    }

    const starBtn = document.createElement('button');
    starBtn.type = 'button';
    starBtn.className = `star-btn${isStarred ? ' starred' : ''}`;
    starBtn.setAttribute('aria-label', isStarred ? '取消收藏' : '收藏此提示词');
    starBtn.title = isStarred ? '点击取消收藏' : '收藏到置顶';
    starBtn.textContent = isStarred ? '★' : '☆';
    starBtn.addEventListener('click', () => {
      if (state.starred.has(item.id)) {
        state.starred.delete(item.id);
        showToast('已取消收藏');
      } else {
        state.starred.add(item.id);
        showToast('已收藏到「我的收藏」');
      }
      saveStarred();
      renderAll();
    });

    headTools.appendChild(starBtn);
    head.append(titleGroup, headTools);

    const metaRow = document.createElement('div');
    metaRow.className = 'meta-row';

    if (tone && catMeta) {
      const catTag = document.createElement('span');
      catTag.className = `tag-badge cat-label-${tone}`;
      catTag.textContent = `${catMeta.label}${typeof item.step === 'number' ? ` · 第 ${item.step} 步` : ''}`;
      metaRow.appendChild(catTag);
    } else if (item.pinned) {
      const hot = document.createElement('span');
      hot.className = 'tag-badge hot';
      hot.textContent = '高频';
      metaRow.appendChild(hot);
    }

    if (item.source) {
      const src = document.createElement('span');
      src.className = 'tag-badge';
      src.textContent = item.source;
      metaRow.appendChild(src);
    }

    for (const sk of item.skills || []) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `skill-chip${state.skill === sk ? ' active' : ''}`;
      chip.textContent = sk;
      chip.title = `按 ${sk} 筛选`;
      chip.addEventListener('click', () => {
        state.skill = state.skill === sk ? '' : sk;
        renderAll();
      });
      metaRow.appendChild(chip);
    }

    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'prompt-body-wrap';

    const pre = document.createElement('pre');
    pre.className = `prompt-pre${isLong && !isExpanded ? ' collapsed' : ''}`;
    pre.textContent = item.prompt;
    bodyWrap.appendChild(pre);

    if (item.tip) {
      const tipP = document.createElement('p');
      tipP.className = 'card-tip';
      tipP.textContent = `用法提示：${item.tip}`;
      bodyWrap.appendChild(tipP);
    }

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const left = document.createElement('div');
    left.className = 'actions-left';

    if (isLong) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'ghost-btn';
      toggleBtn.textContent = isExpanded ? '收起全文' : '展开全文';
      toggleBtn.addEventListener('click', () => {
        if (state.expanded.has(item.id)) state.expanded.delete(item.id);
        else state.expanded.add(item.id);
        renderCards();
      });
      left.appendChild(toggleBtn);
    }

    if (placeholders.length > 0) {
      const fillBtn = document.createElement('button');
      fillBtn.type = 'button';
      fillBtn.className = 'ghost-btn';
      fillBtn.textContent = '填空复制';
      fillBtn.addEventListener('click', () => openFillDialog(item, placeholders));
      left.appendChild(fillBtn);
    }

    const right = document.createElement('div');
    right.className = 'actions-right';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'primary-btn';
    copyBtn.textContent = '复制提示词';
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(item.prompt);
      if (ok) {
        copyBtn.textContent = '已复制 ✓';
        copyBtn.classList.add('copied');
        showToast(`已复制「${item.title}」`);
        window.setTimeout(() => {
          copyBtn.textContent = '复制提示词';
          copyBtn.classList.remove('copied');
        }, 1600);
      } else {
        showToast('复制失败，请手动选中文本复制');
      }
    });

    right.appendChild(copyBtn);
    actions.append(left, right);

    card.append(head, metaRow, bodyWrap, actions);
    return card;
  }

  function renderCards() {
    const catOrder = new Map(CATEGORIES.map((c, idx) => [c.id, idx]));
    const indexOrder = new Map(PROMPTS.map((p, idx) => [p.id, idx]));
    const list = PROMPTS.filter((p) => matchesFilters(p)).sort((a, b) => {
      // 在单个有序工程分类（开发高频/前端体验/深度重构）中严格按 1→2→3 步骤顺序排列，不被星标打乱
      const keepStepOrder = ['dev', 'frontend', 'refactor'].includes(state.category);
      if (keepStepOrder) {
        return (a.step ?? 99) - (b.step ?? 99);
      }
      const sa = state.starred.has(a.id) ? 1 : 0;
      const sb = state.starred.has(b.id) ? 1 : 0;
      if (sa !== sb) return sb - sa;
      const ca = catOrder.get(a.category) ?? 99;
      const cb = catOrder.get(b.category) ?? 99;
      if (ca !== cb) return ca - cb;
      if (typeof a.step === 'number' && typeof b.step === 'number') {
        return a.step - b.step;
      }
      return (indexOrder.get(a.id) ?? 999) - (indexOrder.get(b.id) ?? 999);
    });

    els.promptGrid.textContent = '';
    const hasFilter = Boolean(state.query || state.skill || state.category !== 'all');
    els.resetFiltersBtn.hidden = !hasFilter;

    if (list.length === 0) {
      els.promptGrid.hidden = true;
      els.emptyState.hidden = false;
      els.resultSummary.textContent = '当前筛选下共 0 条提示词';
      return;
    }

    els.promptGrid.hidden = false;
    els.emptyState.hidden = true;

    const catObj = CATEGORIES.find((c) => c.id === state.category);
    const parts = [`共 ${list.length} 条`];
    if (catObj && catObj.desc && !state.query && !state.skill) {
      parts.push(catObj.desc);
    }
    if (state.skill) parts.push(`联动工具：${state.skill}`);
    if (state.query) parts.push(`关键词：“${state.query}”`);
    els.resultSummary.textContent = parts.join(' · ');

    const frag = document.createDocumentFragment();
    for (const item of list) {
      frag.appendChild(buildCard(item));
    }
    els.promptGrid.appendChild(frag);
  }

  function renderFillPreview() {
    if (!activeFillItem) return '';
    let result = activeFillItem.prompt;
    const inputs = els.fillFields.querySelectorAll('input[data-token]');
    for (const input of inputs) {
      const token = input.dataset.token;
      const val = input.value.trim();
      if (val) {
        result = result.split(`【${token}】`).join(val);
      }
    }
    els.fillPreview.textContent = result;
    return result;
  }

  function openFillDialog(item, tokens) {
    activeFillItem = item;
    activeFillTokens = tokens;
    els.fillDialogTitle.textContent = `填空复制 · ${item.title}`;
    els.fillFields.textContent = '';

    tokens.forEach((tok, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'fill-field';
      const label = document.createElement('label');
      label.setAttribute('for', `fill-input-${idx}`);
      label.textContent = tok;
      const input = document.createElement('input');
      input.id = `fill-input-${idx}`;
      input.type = 'text';
      input.dataset.token = tok;
      input.placeholder = `输入内容替换【${tok}】`;
      input.addEventListener('input', renderFillPreview);
      wrap.append(label, input);
      els.fillFields.appendChild(wrap);
    });

    renderFillPreview();
    if (typeof els.fillDialog.showModal === 'function') {
      els.fillDialog.showModal();
      const firstInput = els.fillFields.querySelector('input');
      if (firstInput) firstInput.focus();
    }
  }

  function closeFillDialog() {
    if (els.fillDialog.open) els.fillDialog.close();
    activeFillItem = null;
    activeFillTokens = [];
  }

  function resetAllFilters() {
    state.category = 'all';
    state.skill = '';
    state.query = '';
    els.searchInput.value = '';
    syncSearchUi();
    renderAll();
  }

  function syncSearchUi() {
    const hasVal = Boolean(els.searchInput.value.trim());
    els.clearSearchBtn.hidden = !hasVal;
    els.searchKbd.hidden = hasVal;
  }

  function renderAll() {
    renderCategories();
    renderSkills();
    renderCards();
  }

  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value.trim();
    syncSearchUi();
    renderAll();
  });

  els.clearSearchBtn.addEventListener('click', () => {
    state.query = '';
    els.searchInput.value = '';
    syncSearchUi();
    els.searchInput.focus();
    renderAll();
  });

  els.resetFiltersBtn.addEventListener('click', resetAllFilters);
  els.emptyResetBtn.addEventListener('click', resetAllFilters);

  els.skillToggleBtn.addEventListener('click', () => {
    state.skillsOpen = !state.skillsOpen;
    renderSkills();
  });

  els.activeSkillBadge.addEventListener('click', () => {
    state.skill = '';
    renderAll();
  });

  els.themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'auto' ? 'dark' : state.theme === 'dark' ? 'light' : 'auto';
    applyTheme();
  });

  els.closeFillBtn.addEventListener('click', closeFillDialog);
  els.cancelFillBtn.addEventListener('click', closeFillDialog);
  els.fillDialog.addEventListener('click', (e) => {
    if (e.target === els.fillDialog) closeFillDialog();
  });

  els.fillForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const finalText = renderFillPreview();
    const ok = await copyText(finalText);
    closeFillDialog();
    showToast(ok ? '已复制填好后的提示词 ✓' : '复制失败，请手动复制');
  });

  document.addEventListener('keydown', (e) => {
    if (els.fillDialog.open) return;
    if (e.key === '/' && document.activeElement !== els.searchInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      els.searchInput.focus();
      els.searchInput.select();
    } else if (e.key === 'Escape' && (state.query || state.skill || state.category !== 'all')) {
      resetAllFilters();
    }
  });

  applyTheme();
  syncSearchUi();
  renderAll();
})();
