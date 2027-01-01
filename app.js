/* ==========================================================================
   Kuş Sıralaması — Tier List & Turnuva Uygulaması
   ========================================================================== */

(function () {
  'use strict';

  // ==================== Constants & Storage Keys ====================

  const STORAGE_KEYS = {
    theme: 'kus-theme-v1',
    tierState: 'kus-tierlist-state-v1',
    tournamentState: 'kus-tournament-state-v1',
    bannerDismissed: 'kus-placeholder-banner-dismissed-v1',
    fitMode: 'kus-tournament-fit-v1'
  };

  const THEME_META_COLORS = {
    light: '#f6f7fa',
    dark: '#0f1117',
    midnight: '#000000'
  };

  const EXPORT_PALETTES = {
    light: {
      bg: '#f6f7fa',
      surface: '#ffffff',
      surfaceMedia: '#edf0f5',
      border: '#dfe4ee',
      text: '#111827',
      textMuted: '#64748b',
      goldBg: '#fef3c7',
      goldText: '#92400e',
      accent: '#2563eb'
    },
    dark: {
      bg: '#0f1117',
      surface: '#171a23',
      surfaceMedia: '#11141c',
      border: '#282e3f',
      text: '#f3f5f9',
      textMuted: '#8e98ad',
      goldBg: '#362d14',
      goldText: '#fde047',
      accent: '#60a5fa'
    },
    midnight: {
      bg: '#000000',
      surface: '#0b0b0f',
      surfaceMedia: '#050508',
      border: '#23232d',
      text: '#fafafa',
      textMuted: '#89899c',
      goldBg: '#2e260f',
      goldText: '#fde047',
      accent: '#7dd3fc'
    }
  };

  const TIER_PRESET_COLORS = [
    '#ff6b6b',
    '#ffa94d',
    '#ffd43b',
    '#69db7c',
    '#38d9a9',
    '#4dabf7',
    '#748ffc',
    '#b197fc',
    '#f783ac',
    '#adb5bd'
  ];

  const DEFAULT_TIERS = [
    { id: 'tier-s', name: 'S', color: '#ff6b6b', items: [] },
    { id: 'tier-a', name: 'A', color: '#ffa94d', items: [] },
    { id: 'tier-b', name: 'B', color: '#ffd43b', items: [] },
    { id: 'tier-c', name: 'C', color: '#69db7c', items: [] },
    { id: 'tier-d', name: 'D', color: '#4dabf7', items: [] },
    { id: 'tier-f', name: 'F', color: '#b197fc', items: [] }
  ];

  // ==================== Application State ====================

  const state = {
    view: 'tierlist',
    theme: document.documentElement.dataset.theme || 'dark',
    birds: [],
    birdMap: new Map(),
    usingCustomUploaded: false,

    // Tier List
    tierListTitle: 'Kuşkito Tier List',
    tiers: clone(DEFAULT_TIERS),
    pool: [],
    undoStack: [],
    selectedBirdId: null,
    editingTierId: null,

    // Tournament
    selectedTournamentSize: 'all',
    tournament: null,
    tournamentUndoStack: [],
    tournamentCoverMode: false,
    isPickAnimating: false,

    // Export modal
    exportMode: 'tierlist', // 'tierlist' | 'tournament'
    exportTheme: 'dark',
    exportHideEmpty: false,
    exportBlob: null,
    exportDataUrl: null,
    exportFilename: 'kuskito-tier-list.png'
  };

  // Drag & Drop Runtime State
  const dnd = {
    pending: null,
    active: null,
    indicatorEl: null,
    rafScrollId: null,
    lastClickBirdId: null,
    lastClickTime: 0
  };

  // Confirm Dialog Callback
  let confirmResolver = null;

  // ==================== Utility Functions ====================

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getContrastTextColor(hex) {
    if (!hex || typeof hex !== 'string') return '#111827';
    let clean = hex.replace('#', '').trim();
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    if (clean.length !== 6) return '#111827';
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    return lum > 0.36 ? '#111827' : '#ffffff';
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2200);
  }

  function safeReadJSON(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  // ==================== IndexedDB Photo Storage ====================

  const PhotoDB = {
    dbName: 'kus-siralamasi-photos-db',
    storeName: 'photos',
    open() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          resolve(null);
          return;
        }
        const req = indexedDB.open(this.dbName, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    async load() {
      try {
        const db = await this.open();
        if (!db) return null;
        return await new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readonly');
          const req = tx.objectStore(this.storeName).get('custom-birds');
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
      } catch {
        return null;
      }
    },
    async save(birds) {
      try {
        const db = await this.open();
        if (!db) return false;
        return await new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readwrite');
          tx.objectStore(this.storeName).put(birds, 'custom-birds');
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        });
      } catch {
        return false;
      }
    },
    async clear() {
      try {
        const db = await this.open();
        if (!db) return;
        await new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readwrite');
          tx.objectStore(this.storeName).delete('custom-birds');
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch {
        // ignore
      }
    }
  };

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Dosya okunamadı'));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
        img.onload = () => {
          const maxDim = 1100;
          let { naturalWidth: w, naturalHeight: h } = img;
          if (w <= maxDim && h <= maxDim && file.size < 450 * 1024) {
            resolve(dataUrl);
            return;
          }
          const ratio = Math.min(maxDim / w, maxDim / h, 1);
          const targetW = Math.max(1, Math.round(w * ratio));
          const targetH = Math.max(1, Math.round(h * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const mime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
          try {
            const out = canvas.toDataURL(mime, 0.86);
            resolve(out.startsWith('data:image/') ? out : canvas.toDataURL('image/jpeg', 0.86));
          } catch {
            resolve(dataUrl);
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== Theme Management ====================

  function applyTheme(theme, persist = true) {
    if (!['light', 'dark', 'midnight'].includes(theme)) theme = 'dark';
    state.theme = theme;
    document.documentElement.dataset.theme = theme;

    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[theme] || '#0f1117');
    }

    document.querySelectorAll('.theme-btn').forEach((btn) => {
      const isActive = btn.dataset.themeValue === theme;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEYS.theme, theme);
      } catch {}
    }
  }

  // ==================== Birds Data Management ====================

  function setBirds(list, isCustomUploaded) {
    // Preserve custom user nicknames stored by Kuşkito Cards
    const savedNames = safeReadJSON('kuskito-custom-names-v1') || {};
    state.birds = list.map((b) => ({
      ...b,
      name: (typeof savedNames[b.id] === 'string' && savedNames[b.id].trim()) ? savedNames[b.id].trim() : b.name
    }));
    state.usingCustomUploaded = isCustomUploaded;
    state.birdMap = new Map(state.birds.map((b) => [b.id, b]));

    const headerCount = document.getElementById('header-photo-count');
    if (headerCount) headerCount.textContent = String(state.birds.length);

    updatePlaceholderBanner();
    syncTierListWithBirds();
    renderTierList();
    renderTournamentSetup();

    // If active tournament references missing birds, reset it cleanly
    if (state.tournament) {
      const validIds = new Set(state.birds.map((b) => b.id));
      const allValid = (state.tournament.allIds || []).every((id) => validIds.has(id));
      if (!allValid) {
        state.tournament = null;
        state.tournamentUndoStack = [];
        localStorage.removeItem(STORAGE_KEYS.tournamentState);
      }
    }
    renderTournamentView();
    if (window.KuskitoCards && typeof window.KuskitoCards.refresh === 'function') {
      window.KuskitoCards.refresh();
    }
  }

  function updatePlaceholderBanner() {
    const banner = document.getElementById('placeholder-banner');
    if (!banner) return;
    const dismissed = localStorage.getItem(STORAGE_KEYS.bannerDismissed) === '1';
    const shouldShow = !state.usingCustomUploaded && Boolean(window.USING_PLACEHOLDER_BIRDS) && !dismissed;
    banner.classList.toggle('hidden', !shouldShow);
  }

  // ==================== Tier List Persistence & Sync ====================

  function loadTierListState() {
    const saved = safeReadJSON(STORAGE_KEYS.tierState);
    if (saved && Array.isArray(saved.tiers) && saved.tiers.length > 0) {
      state.tiers = saved.tiers.map((t, idx) => ({
        id: t.id || `tier-${idx}`,
        name: typeof t.name === 'string' && t.name.trim() ? t.name : 'Sıra',
        color: typeof t.color === 'string' ? t.color : TIER_PRESET_COLORS[idx % TIER_PRESET_COLORS.length],
        items: Array.isArray(t.items) ? t.items : []
      }));
      state.pool = Array.isArray(saved.pool) ? saved.pool : [];
      if (typeof saved.title === 'string' && saved.title.trim()) {
        state.tierListTitle = saved.title === 'Kuş Tier Listimiz' ? 'Kuşkito Tier List' : saved.title;
      }
    } else {
      state.tiers = clone(DEFAULT_TIERS);
      state.pool = state.birds.map((b) => b.id);
    }
    const titleInput = document.getElementById('tierlist-title');
    if (titleInput) titleInput.value = state.tierListTitle;
  }

  function saveTierListState() {
    safeWriteJSON(STORAGE_KEYS.tierState, {
      title: state.tierListTitle,
      tiers: state.tiers,
      pool: state.pool
    });
  }

  function syncTierListWithBirds() {
    const validIds = new Set(state.birds.map((b) => b.id));
    const seen = new Set();

    state.tiers.forEach((tier) => {
      tier.items = tier.items.filter((id) => {
        if (!validIds.has(id) || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    });

    state.pool = state.pool.filter((id) => {
      if (!validIds.has(id) || seen.has(id)) return false;
      seen.add(id);
      return true;
    });

    state.birds.forEach((b) => {
      if (!seen.has(b.id)) {
        state.pool.push(b.id);
        seen.add(b.id);
      }
    });

    if (state.selectedBirdId && !validIds.has(state.selectedBirdId)) {
      state.selectedBirdId = null;
    }

    saveTierListState();
  }

  function pushTierUndo() {
    state.undoStack.push({
      tiers: clone(state.tiers),
      pool: state.pool.slice()
    });
    if (state.undoStack.length > 40) state.undoStack.shift();
    updateTierUndoButton();
  }

  function undoTierAction() {
    if (state.undoStack.length === 0) return;
    const prev = state.undoStack.pop();
    state.tiers = prev.tiers;
    state.pool = prev.pool;
    syncTierListWithBirds();
    renderTierList();
    updateQuickDock();
    updateTierUndoButton();
    showToast('Son hamle geri alındı');
  }

  function updateTierUndoButton() {
    const btn = document.getElementById('btn-tier-undo');
    if (btn) btn.disabled = state.undoStack.length === 0;
  }

  function findBirdLocation(birdId) {
    for (const tier of state.tiers) {
      const idx = tier.items.indexOf(birdId);
      if (idx !== -1) return { zone: tier.id, index: idx };
    }
    const poolIdx = state.pool.indexOf(birdId);
    if (poolIdx !== -1) return { zone: 'pool', index: poolIdx };
    return null;
  }

  function moveBird(birdId, targetZone, targetIndex = null) {
    const current = findBirdLocation(birdId);
    if (!current) return false;

    const getList = (zone) => {
      if (zone === 'pool') return state.pool;
      const tier = state.tiers.find((t) => t.id === zone);
      return tier ? tier.items : null;
    };

    const targetList = getList(targetZone);
    if (!targetList) return false;

    // Check if no-op
    let insertIndex = targetIndex === null || targetIndex === undefined ? targetList.length : targetIndex;
    if (current.zone === targetZone) {
      const effectiveIndex = current.index < insertIndex ? insertIndex - 1 : insertIndex;
      if (effectiveIndex === current.index) return false;
    }

    pushTierUndo();

    const sourceList = getList(current.zone);
    sourceList.splice(current.index, 1);

    if (current.zone === targetZone && current.index < insertIndex) {
      insertIndex -= 1;
    }
    insertIndex = Math.max(0, Math.min(insertIndex, targetList.length));
    targetList.splice(insertIndex, 0, birdId);

    saveTierListState();
    renderTierList();
    updateQuickDock();
    return true;
  }

  // ==================== Tier List Rendering ====================

  function createBirdTile(birdId) {
    const bird = state.birdMap.get(birdId);
    if (!bird) return null;

    const tile = document.createElement('div');
    tile.className = 'bird-tile';
    if (state.selectedBirdId === birdId) tile.classList.add('is-selected');
    tile.dataset.birdId = birdId;
    tile.setAttribute('title', bird.name);

    const img = document.createElement('img');
    img.src = bird.src;
    img.alt = bird.name;
    img.loading = 'lazy';
    img.draggable = false;
    tile.appendChild(img);

    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'bird-tile-zoom';
    zoomBtn.setAttribute('aria-label', `${bird.name} fotoğrafını büyüt`);
    zoomBtn.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16" y2="16"/></svg>';
    zoomBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    zoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(birdId, true);
    });
    tile.appendChild(zoomBtn);

    tile.addEventListener('contextmenu', (e) => e.preventDefault());
    tile.addEventListener('pointerdown', (e) => handleTilePointerDown(e, birdId, tile));
    return tile;
  }

  function renderTierList() {
    const board = document.getElementById('tier-board');
    const poolGrid = document.getElementById('bird-pool-grid');
    if (!board || !poolGrid) return;

    board.innerHTML = '';

    state.tiers.forEach((tier) => {
      const row = document.createElement('div');
      row.className = 'tier-row';
      row.dataset.tierId = tier.id;

      const labelWrap = document.createElement('div');
      labelWrap.className = 'tier-label-wrap';

      const textColor = getContrastTextColor(tier.color);
      const labelBtn = document.createElement('button');
      labelBtn.type = 'button';
      labelBtn.className = 'tier-label-btn' + (tier.name.length > 3 ? ' is-long-label' : '');
      labelBtn.style.backgroundColor = tier.color;
      labelBtn.style.color = textColor;
      labelBtn.textContent = tier.name;
      labelBtn.title = `${tier.name} sırasını düzenle`;
      labelBtn.addEventListener('click', () => {
        if (state.selectedBirdId) {
          moveBird(state.selectedBirdId, tier.id);
          selectBird(null);
        } else {
          openTierEditModal(tier.id);
        }
      });

      const editHint = document.createElement('span');
      editHint.className = 'tier-edit-hint';
      editHint.style.color = textColor;
      editHint.innerHTML = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';

      labelWrap.appendChild(labelBtn);
      labelWrap.appendChild(editHint);

      const dropzone = document.createElement('div');
      dropzone.className = 'tier-dropzone dropzone';
      dropzone.dataset.dropzone = tier.id;

      // Tap empty dropzone space when a bird is selected -> quick place!
      dropzone.addEventListener('click', (e) => {
        if (e.target === dropzone && state.selectedBirdId) {
          moveBird(state.selectedBirdId, tier.id);
          selectBird(null);
        }
      });

      if (tier.items.length === 0) {
        const hint = document.createElement('span');
        hint.className = 'tier-empty-hint';
        hint.textContent = state.selectedBirdId ? 'Yerleştirmek için dokun' : '';
        dropzone.appendChild(hint);
      } else {
        tier.items.forEach((birdId) => {
          const tile = createBirdTile(birdId);
          if (tile) dropzone.appendChild(tile);
        });
      }

      row.appendChild(labelWrap);
      row.appendChild(dropzone);
      board.appendChild(row);
    });

    // Pool grid
    poolGrid.innerHTML = '';
    if (state.pool.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'pool-empty-state';
      empty.textContent = 'Harika! Tüm kuşlar sıralandı. İstersen artık "Çıktı Al" ile görselini kaydedebilirsin.';
      poolGrid.appendChild(empty);
    } else {
      state.pool.forEach((birdId) => {
        const tile = createBirdTile(birdId);
        if (tile) poolGrid.appendChild(tile);
      });
    }

    // Counters
    const total = state.birds.length;
    const ranked = total - state.pool.length;
    const progressEl = document.getElementById('tierlist-progress');
    if (progressEl) progressEl.textContent = `${ranked} / ${total} sıralandı`;
    const poolCountEl = document.getElementById('pool-count');
    if (poolCountEl) poolCountEl.textContent = String(state.pool.length);

    updateTierUndoButton();
  }

  // ==================== Quick-Assign Selection Dock ====================

  function selectBird(birdId) {
    state.selectedBirdId = state.selectedBirdId === birdId ? null : birdId;
    renderTierList();
    updateQuickDock();
  }

  function updateQuickDock() {
    const dock = document.getElementById('quick-assign-dock');
    if (!dock) return;

    if (!state.selectedBirdId || state.view !== 'tierlist') {
      dock.classList.add('hidden');
      return;
    }

    const bird = state.birdMap.get(state.selectedBirdId);
    if (!bird) {
      dock.classList.add('hidden');
      return;
    }

    const loc = findBirdLocation(state.selectedBirdId);
    document.getElementById('quick-dock-img').src = bird.src;
    document.getElementById('quick-dock-name').textContent = bird.name;

    const tiersWrap = document.getElementById('quick-dock-tiers');
    tiersWrap.innerHTML = '';

    state.tiers.forEach((tier) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-tier-btn' + (loc && loc.zone === tier.id ? ' is-current' : '');

      const dot = document.createElement('span');
      dot.className = 'dock-tier-dot';
      dot.style.backgroundColor = tier.color;

      const label = document.createElement('span');
      label.textContent = tier.name;

      btn.appendChild(dot);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        moveBird(state.selectedBirdId, tier.id);
        selectBird(null);
      });
      tiersWrap.appendChild(btn);
    });

    if (loc && loc.zone !== 'pool') {
      const poolBtn = document.createElement('button');
      poolBtn.type = 'button';
      poolBtn.className = 'dock-tier-btn';
      poolBtn.textContent = 'Havuza Al';
      poolBtn.addEventListener('click', () => {
        moveBird(state.selectedBirdId, 'pool');
        selectBird(null);
      });
      tiersWrap.appendChild(poolBtn);
    }

    dock.classList.remove('hidden');
  }

  // ==================== Unified Pointer Drag & Drop ====================

  function handleTilePointerDown(e, birdId, tileEl) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (dnd.pending || dnd.active) return;

    const isTouch = e.pointerType === 'touch';

    dnd.pending = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      birdId,
      tileEl,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      holdTimer: null
    };

    if (isTouch) {
      dnd.pending.holdTimer = setTimeout(() => {
        if (!dnd.pending) return;
        const p = dnd.pending;
        dnd.pending = null;
        if (navigator.vibrate) {
          try { navigator.vibrate(14); } catch {}
        }
        startActiveDrag(p);
      }, 170);
    }
  }

  function startActiveDrag(info) {
    const bird = state.birdMap.get(info.birdId);
    if (!bird) return;

    const rect = info.tileEl.getBoundingClientRect();
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    const img = document.createElement('img');
    img.src = bird.src;
    img.alt = '';
    ghost.appendChild(img);
    document.body.appendChild(ghost);

    if (!dnd.indicatorEl) {
      dnd.indicatorEl = document.createElement('div');
      dnd.indicatorEl.className = 'drop-indicator';
    }

    info.tileEl.classList.add('is-dragging-source');
    document.body.classList.add('is-dragging');

    // Close quick dock while dragging so full screen is clear
    const dock = document.getElementById('quick-assign-dock');
    if (dock) dock.classList.add('hidden');

    dnd.active = {
      pointerId: info.pointerId,
      birdId: info.birdId,
      tileEl: info.tileEl,
      ghostEl: ghost,
      halfW: rect.width / 2,
      halfH: rect.height / 2,
      clientX: info.lastX,
      clientY: info.lastY,
      targetZone: null,
      targetIndex: null
    };

    updateDragVisuals(info.lastX, info.lastY);
    startAutoScrollLoop();
  }

  function updateDragVisuals(clientX, clientY) {
    if (!dnd.active) return;
    dnd.active.clientX = clientX;
    dnd.active.clientY = clientY;

    const x = clientX - dnd.active.halfW;
    const y = clientY - dnd.active.halfH;
    dnd.active.ghostEl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.06)`;

    // Clear previous drop highlights
    document.querySelectorAll('.tier-row.is-drop-target, .pool-section.is-drop-target').forEach((el) => {
      el.classList.remove('is-drop-target');
    });

    // Hit-test tier rows and pool section generously
    let matchedDropzone = null;
    let matchedZoneId = null;

    const tierRows = document.querySelectorAll('#tier-board .tier-row');
    for (const row of tierRows) {
      const r = row.getBoundingClientRect();
      if (clientX >= r.left - 12 && clientX <= r.right + 12 && clientY >= r.top - 4 && clientY <= r.bottom + 4) {
        row.classList.add('is-drop-target');
        matchedDropzone = row.querySelector('.tier-dropzone');
        matchedZoneId = row.dataset.tierId;
        break;
      }
    }

    if (!matchedDropzone) {
      const poolSec = document.getElementById('bird-pool-section');
      if (poolSec) {
        const r = poolSec.getBoundingClientRect();
        if (clientX >= r.left - 12 && clientX <= r.right + 12 && clientY >= r.top - 4 && clientY <= r.bottom + 18) {
          poolSec.classList.add('is-drop-target');
          matchedDropzone = document.getElementById('bird-pool-grid');
          matchedZoneId = 'pool';
        }
      }
    }

    if (matchedDropzone && matchedZoneId) {
      const insertIndex = computeDropIndex(matchedDropzone, clientX, clientY);
      dnd.active.targetZone = matchedZoneId;
      dnd.active.targetIndex = insertIndex;
      placeDropIndicator(matchedDropzone, insertIndex);
    } else {
      dnd.active.targetZone = null;
      dnd.active.targetIndex = null;
      if (dnd.indicatorEl && dnd.indicatorEl.parentNode) {
        dnd.indicatorEl.parentNode.removeChild(dnd.indicatorEl);
      }
    }
  }

  function computeDropIndex(dropzone, clientX, clientY) {
    const tiles = Array.from(dropzone.querySelectorAll(':scope > .bird-tile'));
    if (tiles.length === 0) return 0;

    // Group tiles into visual lines by vertical center
    const rects = tiles.map((el, index) => ({
      index,
      rect: el.getBoundingClientRect()
    }));

    // Find tiles whose row vertically overlaps clientY (with small tolerance)
    let rowItems = rects.filter((item) => clientY >= item.rect.top - 8 && clientY <= item.rect.bottom + 8);

    if (rowItems.length === 0) {
      // Pointer is above first row or below last row or in gap
      if (clientY < rects[0].rect.top) return 0;
      const last = rects[rects.length - 1];
      if (clientY > last.rect.bottom) return tiles.length;

      // Nearest row vertically
      let bestDist = Infinity;
      let nearestCenterY = rects[0].rect.top + rects[0].rect.height / 2;
      for (const item of rects) {
        const cy = item.rect.top + item.rect.height / 2;
        const dist = Math.abs(clientY - cy);
        if (dist < bestDist) {
          bestDist = dist;
          nearestCenterY = cy;
        }
      }
      rowItems = rects.filter((item) => Math.abs((item.rect.top + item.rect.height / 2) - nearestCenterY) < item.rect.height * 0.6);
    }

    for (const item of rowItems) {
      const centerX = item.rect.left + item.rect.width / 2;
      if (clientX < centerX) {
        return item.index;
      }
    }

    return rowItems[rowItems.length - 1].index + 1;
  }

  function placeDropIndicator(dropzone, insertIndex) {
    if (!dnd.indicatorEl) return;
    const tiles = Array.from(dropzone.querySelectorAll(':scope > .bird-tile'));
    const refTile = tiles[insertIndex] || null;
    if (refTile) {
      dropzone.insertBefore(dnd.indicatorEl, refTile);
    } else {
      dropzone.appendChild(dnd.indicatorEl);
    }
  }

  function startAutoScrollLoop() {
    if (dnd.rafScrollId) cancelAnimationFrame(dnd.rafScrollId);
    const step = () => {
      if (!dnd.active) {
        dnd.rafScrollId = null;
        return;
      }
      const edge = 76;
      const y = dnd.active.clientY;
      const vh = window.innerHeight;
      let dy = 0;
      if (y < edge) {
        dy = -Math.ceil(((edge - y) / edge) * 14);
      } else if (y > vh - edge) {
        dy = Math.ceil(((y - (vh - edge)) / edge) * 14);
      }
      if (dy !== 0) {
        window.scrollBy(0, dy);
        updateDragVisuals(dnd.active.clientX, dnd.active.clientY);
      }
      dnd.rafScrollId = requestAnimationFrame(step);
    };
    dnd.rafScrollId = requestAnimationFrame(step);
  }

  function cleanupDrag() {
    if (dnd.pending && dnd.pending.holdTimer) {
      clearTimeout(dnd.pending.holdTimer);
    }
    dnd.pending = null;

    if (dnd.rafScrollId) {
      cancelAnimationFrame(dnd.rafScrollId);
      dnd.rafScrollId = null;
    }

    if (dnd.active) {
      if (dnd.active.ghostEl) dnd.active.ghostEl.remove();
      if (dnd.active.tileEl) dnd.active.tileEl.classList.remove('is-dragging-source');
      dnd.active = null;
    }

    if (dnd.indicatorEl && dnd.indicatorEl.parentNode) {
      dnd.indicatorEl.parentNode.removeChild(dnd.indicatorEl);
    }

    document.querySelectorAll('.tier-row.is-drop-target, .pool-section.is-drop-target').forEach((el) => {
      el.classList.remove('is-drop-target');
    });

    document.body.classList.remove('is-dragging');
  }

  function setupGlobalDragListeners() {
    window.addEventListener('pointermove', (e) => {
      if (dnd.pending && e.pointerId === dnd.pending.pointerId) {
        dnd.pending.lastX = e.clientX;
        dnd.pending.lastY = e.clientY;
        const dist = Math.hypot(e.clientX - dnd.pending.startX, e.clientY - dnd.pending.startY);

        if (dnd.pending.pointerType === 'touch') {
          if (dist > 10) {
            // User is scrolling the page naturally — cancel long-press drag
            clearTimeout(dnd.pending.holdTimer);
            dnd.pending = null;
          }
        } else if (dist > 6) {
          const p = dnd.pending;
          dnd.pending = null;
          startActiveDrag(p);
        }
      } else if (dnd.active && e.pointerId === dnd.active.pointerId) {
        updateDragVisuals(e.clientX, e.clientY);
      }
    });

    // Prevent touch scroll ONLY while actively dragging a bird
    window.addEventListener('touchmove', (e) => {
      if (dnd.active) {
        e.preventDefault();
      }
    }, { passive: false });

    window.addEventListener('pointerup', (e) => {
      if (dnd.pending && e.pointerId === dnd.pending.pointerId) {
        const p = dnd.pending;
        clearTimeout(p.holdTimer);
        dnd.pending = null;

        // Treat as tap/click
        const now = Date.now();
        if (p.pointerType === 'mouse' && dnd.lastClickBirdId === p.birdId && now - dnd.lastClickTime < 340) {
          dnd.lastClickBirdId = null;
          openLightbox(p.birdId, true);
        } else {
          dnd.lastClickBirdId = p.birdId;
          dnd.lastClickTime = now;
          selectBird(p.birdId);
        }
        return;
      }

      if (dnd.active && e.pointerId === dnd.active.pointerId) {
        const { birdId, targetZone, targetIndex } = dnd.active;
        cleanupDrag();
        if (targetZone) {
          state.selectedBirdId = null;
          moveBird(birdId, targetZone, targetIndex);
        }
        updateQuickDock();
      }
    });

    window.addEventListener('pointercancel', () => {
      cleanupDrag();
      updateQuickDock();
    });

    window.addEventListener('blur', () => {
      cleanupDrag();
      updateQuickDock();
    });
  }

  // ==================== Tier Editing Modal ====================

  function openTierEditModal(tierId) {
    const tier = state.tiers.find((t) => t.id === tierId);
    if (!tier) return;
    state.editingTierId = tierId;

    const nameInput = document.getElementById('edit-tier-name');
    const colorInput = document.getElementById('edit-tier-color');
    const swatchesWrap = document.getElementById('tier-color-swatches');

    nameInput.value = tier.name;
    colorInput.value = tier.color;

    swatchesWrap.innerHTML = '';
    TIER_PRESET_COLORS.forEach((hex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch' + (hex.toLowerCase() === tier.color.toLowerCase() ? ' is-selected' : '');
      btn.dataset.hex = hex.toLowerCase();
      btn.style.backgroundColor = hex;
      btn.setAttribute('aria-label', `Renk ${hex}`);
      btn.addEventListener('click', () => {
        colorInput.value = hex;
        swatchesWrap.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
      swatchesWrap.appendChild(btn);
    });

    const idx = state.tiers.findIndex((t) => t.id === tierId);
    document.getElementById('btn-tier-move-up').disabled = idx <= 0;
    document.getElementById('btn-tier-move-down').disabled = idx >= state.tiers.length - 1;
    document.getElementById('btn-tier-delete-row').disabled = state.tiers.length <= 1;

    openModal('modal-tier-edit');
    setTimeout(() => nameInput.focus(), 60);
  }

  function saveTierEdit() {
    const tier = state.tiers.find((t) => t.id === state.editingTierId);
    if (!tier) return;
    const newName = document.getElementById('edit-tier-name').value.trim();
    const newColor = document.getElementById('edit-tier-color').value;

    pushTierUndo();
    tier.name = newName || tier.name;
    tier.color = newColor || tier.color;
    saveTierListState();
    renderTierList();
    updateQuickDock();
    closeModal('modal-tier-edit');
  }

  function addNewTierRow() {
    pushTierUndo();
    const usedColors = new Set(state.tiers.map((t) => t.color.toLowerCase()));
    const nextColor = TIER_PRESET_COLORS.find((c) => !usedColors.has(c.toLowerCase()))
      || TIER_PRESET_COLORS[state.tiers.length % TIER_PRESET_COLORS.length];
    const id = 'tier-' + Date.now().toString(36);
    state.tiers.push({
      id,
      name: 'Yeni',
      color: nextColor,
      items: []
    });
    saveTierListState();
    renderTierList();
    updateQuickDock();
    openTierEditModal(id);
  }

  // ==================== Tournament Engine ====================

  function getRoundLabel(count, isPreliminary) {
    if (isPreliminary) return 'Ön Eleme Turu';
    if (count === 2) return 'FİNAL';
    if (count === 4) return 'Yarı Final';
    if (count === 8) return 'Çeyrek Final';
    if (count === 16) return 'Son 16';
    if (count === 32) return 'Son 32';
    if (count === 64) return 'Son 64';
    return `Son ${count}`;
  }

  function computeBracketPlan(n) {
    if (n < 2) return null;
    const pow2 = Math.pow(2, Math.floor(Math.log2(n)));
    const excess = n - pow2;
    if (excess === 0) {
      return {
        totalBirds: n,
        totalMatches: n - 1,
        hasPreliminary: false,
        prelimMatches: 0,
        byes: 0,
        nextPower: pow2
      };
    }
    return {
      totalBirds: n,
      totalMatches: n - 1,
      hasPreliminary: true,
      prelimMatches: excess,
      byes: n - excess * 2,
      nextPower: pow2
    };
  }

  function createTournament(participantIds) {
    const shuffled = shuffleArray(participantIds);
    const n = shuffled.length;
    const plan = computeBracketPlan(n);

    let matches = [];
    let byes = [];
    let roundName = '';
    let isPreliminary = false;

    if (plan.hasPreliminary) {
      isPreliminary = true;
      roundName = 'Ön Eleme Turu';
      const playingCount = plan.prelimMatches * 2;
      for (let i = 0; i < playingCount; i += 2) {
        matches.push([shuffled[i], shuffled[i + 1]]);
      }
      byes = shuffled.slice(playingCount);
    } else {
      roundName = getRoundLabel(n, false);
      for (let i = 0; i < n; i += 2) {
        matches.push([shuffled[i], shuffled[i + 1]]);
      }
    }

    return {
      allIds: shuffled,
      totalBirds: n,
      totalMatches: n - 1,
      totalCompleted: 0,
      roundStartCount: n,
      roundName,
      isPreliminary,
      matches,
      currentMatchIndex: 0,
      winners: [],
      byes,
      completedMatches: [], // { roundName, roundStartCount, leftId, rightId, winnerId }
      finished: false,
      championId: null,
      runnerUpId: null,
      semifinalistIds: []
    };
  }

  function advanceTournament(side) {
    const t = state.tournament;
    if (!t || t.finished || state.isPickAnimating) return;

    const currentPair = t.matches[t.currentMatchIndex];
    if (!currentPair) return;

    const winnerId = side === 'left' ? currentPair[0] : currentPair[1];
    const loserId = side === 'left' ? currentPair[1] : currentPair[0];

    // Visual feedback animation
    state.isPickAnimating = true;
    const leftCard = document.getElementById('contender-left');
    const rightCard = document.getElementById('contender-right');
    if (side === 'left') {
      leftCard.classList.add('is-picked');
      rightCard.classList.add('is-eliminated');
    } else {
      rightCard.classList.add('is-picked');
      leftCard.classList.add('is-eliminated');
    }

    setTimeout(() => {
      leftCard.classList.remove('is-picked', 'is-eliminated');
      rightCard.classList.remove('is-picked', 'is-eliminated');

      // Snapshot for undo
      state.tournamentUndoStack.push(clone(t));
      if (state.tournamentUndoStack.length > 64) state.tournamentUndoStack.shift();

      t.completedMatches.push({
        roundName: t.roundName,
        roundStartCount: t.roundStartCount,
        leftId: currentPair[0],
        rightId: currentPair[1],
        winnerId
      });

      // Track podium placements
      if (!t.isPreliminary && t.roundStartCount === 4) {
        t.semifinalistIds.push(loserId);
      } else if (!t.isPreliminary && t.roundStartCount === 2) {
        t.runnerUpId = loserId;
      }

      t.winners.push(winnerId);
      t.totalCompleted += 1;
      t.currentMatchIndex += 1;

      // End of current round?
      if (t.currentMatchIndex >= t.matches.length) {
        const nextRoundPool = t.byes.length > 0
          ? shuffleArray(t.winners.concat(t.byes))
          : t.winners.slice();

        if (nextRoundPool.length === 1) {
          t.finished = true;
          t.championId = nextRoundPool[0];
        } else {
          const nextMatches = [];
          for (let i = 0; i < nextRoundPool.length; i += 2) {
            nextMatches.push([nextRoundPool[i], nextRoundPool[i + 1]]);
          }
          t.roundStartCount = nextRoundPool.length;
          t.isPreliminary = false;
          t.roundName = getRoundLabel(nextRoundPool.length, false);
          t.matches = nextMatches;
          t.currentMatchIndex = 0;
          t.winners = [];
          t.byes = [];
        }
      }

      saveTournamentState();
      state.isPickAnimating = false;
      renderTournamentView();
    }, 200);
  }

  function undoTournamentPick() {
    if (state.tournamentUndoStack.length === 0 || state.isPickAnimating) return;
    state.tournament = state.tournamentUndoStack.pop();
    saveTournamentState();
    renderTournamentView();
    showToast('Son seçim geri alındı');
  }

  function saveTournamentState() {
    if (state.tournament) {
      safeWriteJSON(STORAGE_KEYS.tournamentState, state.tournament);
    } else {
      localStorage.removeItem(STORAGE_KEYS.tournamentState);
    }
  }

  function loadTournamentState() {
    const saved = safeReadJSON(STORAGE_KEYS.tournamentState);
    if (saved && Array.isArray(saved.allIds) && saved.allIds.length >= 2) {
      state.tournament = saved;
    }
    const savedFit = localStorage.getItem(STORAGE_KEYS.fitMode);
    state.tournamentCoverMode = savedFit === 'cover';
  }

  function renderTournamentSetup() {
    const pillsWrap = document.getElementById('tournament-size-pills');
    const noteEl = document.getElementById('tournament-bracket-note');
    const startBtn = document.getElementById('btn-start-tournament');
    if (!pillsWrap || !noteEl || !startBtn) return;

    const total = state.birds.length;
    const options = [{ value: 'all', label: `Tümü (${total} Kuş)`, count: total }];
    if (total > 32) options.push({ value: '32', label: 'Son 32 (Rastgele)', count: 32 });
    if (total > 16) options.push({ value: '16', label: 'Son 16 (Rastgele)', count: 16 });

    if (!options.some((o) => o.value === state.selectedTournamentSize)) {
      state.selectedTournamentSize = 'all';
    }

    pillsWrap.innerHTML = '';
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'size-pill' + (state.selectedTournamentSize === opt.value ? ' is-selected' : '');
      btn.textContent = opt.label;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(state.selectedTournamentSize === opt.value));
      btn.addEventListener('click', () => {
        state.selectedTournamentSize = opt.value;
        renderTournamentSetup();
      });
      pillsWrap.appendChild(btn);
    });

    const chosenCount = state.selectedTournamentSize === 'all'
      ? total
      : Math.min(total, parseInt(state.selectedTournamentSize, 10));

    if (chosenCount < 2) {
      noteEl.textContent = 'Turnuva başlatmak için en az 2 kuş fotoğrafı gerekiyor.';
      startBtn.disabled = true;
      return;
    }

    startBtn.disabled = false;
    const plan = computeBracketPlan(chosenCount);
    if (plan.hasPreliminary) {
      const targetRoundText = plan.nextPower === 2
        ? 'Finale'
        : plan.nextPower === 4
          ? 'Yarı Finale'
          : plan.nextPower === 8
            ? 'Çeyrek Finale'
            : plan.nextPower === 16
              ? "Son 16'ya"
              : plan.nextPower === 32
                ? "Son 32'ye"
                : plan.nextPower === 64
                  ? "Son 64'e"
                  : `Son ${plan.nextPower} turuna`;
      noteEl.textContent = `${plan.totalBirds} kuşluk elemede ilk turda ${plan.prelimMatches} ön eleme maçı oynanır, ${plan.byes} kuş kura ile direkt ${targetRoundText} geçer. Toplam ${plan.totalMatches} maç sonunda 1 şampiyon belirlenir.`;
    } else {
      noteEl.textContent = `${plan.totalBirds} kuş rastgele eşleşir. Toplam ${plan.totalMatches} maç sonunda 1 şampiyon belirlenir.`;
    }
  }

  function renderTournamentView() {
    const setupEl = document.getElementById('tournament-setup');
    const arenaEl = document.getElementById('tournament-arena');
    const resultsEl = document.getElementById('tournament-results');
    if (!setupEl || !arenaEl || !resultsEl) return;

    const t = state.tournament;

    if (!t) {
      setupEl.classList.remove('hidden');
      arenaEl.classList.add('hidden');
      resultsEl.classList.add('hidden');
      renderTournamentSetup();
      return;
    }

    if (t.finished) {
      setupEl.classList.add('hidden');
      arenaEl.classList.add('hidden');
      resultsEl.classList.remove('hidden');
      renderTournamentResults();
      return;
    }

    // Active arena
    setupEl.classList.add('hidden');
    resultsEl.classList.add('hidden');
    arenaEl.classList.remove('hidden');
    arenaEl.classList.toggle('is-cover-mode', state.tournamentCoverMode);

    const fitLabel = document.getElementById('fit-toggle-label');
    if (fitLabel) fitLabel.textContent = state.tournamentCoverMode ? 'Tam Göster' : 'Kareye Doldur';

    document.getElementById('arena-round-label').textContent = t.roundName;
    document.getElementById('arena-match-counter').textContent = `Maç ${t.currentMatchIndex + 1} / ${t.matches.length}`;

    const byeEl = document.getElementById('arena-bye-info');
    if (t.isPreliminary && t.byes.length > 0) {
      byeEl.textContent = `${t.byes.length} kuş kura ile direkt üst turda`;
      byeEl.classList.remove('hidden');
    } else {
      byeEl.classList.add('hidden');
    }

    const pct = t.totalMatches > 0 ? Math.round((t.totalCompleted / t.totalMatches) * 100) : 0;
    document.getElementById('arena-progress-fill').style.width = `${pct}%`;
    document.getElementById('arena-progress-bar').setAttribute('aria-valuenow', String(pct));
    document.getElementById('arena-total-progress').textContent = `${t.totalCompleted} / ${t.totalMatches}`;
    document.getElementById('btn-tournament-undo').disabled = state.tournamentUndoStack.length === 0;

    const pair = t.matches[t.currentMatchIndex];
    const leftBird = state.birdMap.get(pair[0]);
    const rightBird = state.birdMap.get(pair[1]);

    if (leftBird && rightBird) {
      const leftImg = document.getElementById('contender-left-img');
      const rightImg = document.getElementById('contender-right-img');
      leftImg.src = leftBird.src;
      leftImg.alt = leftBird.name;
      rightImg.src = rightBird.src;
      rightImg.alt = rightBird.name;

      document.getElementById('contender-left-name').textContent = leftBird.name;
      document.getElementById('contender-right-name').textContent = rightBird.name;

      // Preload next match images silently for instant transitions
      const nextPair = t.matches[t.currentMatchIndex + 1];
      if (nextPair) {
        nextPair.forEach((id) => {
          const b = state.birdMap.get(id);
          if (b) {
            const preload = new Image();
            preload.src = b.src;
          }
        });
      }
    }
  }

  function renderTournamentResults() {
    const t = state.tournament;
    if (!t || !t.finished) return;

    const champion = state.birdMap.get(t.championId);
    if (!champion) return;

    const champImg = document.getElementById('champion-img');
    champImg.src = champion.src;
    champImg.alt = champion.name;
    document.getElementById('champion-name').textContent = champion.name;
    document.getElementById('champion-subtitle').textContent = `${t.totalBirds} kuş arasından 1. seçildi`;

    const podiumSection = document.getElementById('podium-section');
    const podiumGrid = document.getElementById('podium-grid');
    podiumGrid.innerHTML = '';

    const podiumEntries = [];
    if (t.runnerUpId && state.birdMap.has(t.runnerUpId)) {
      podiumEntries.push({ rank: '2. Finalist', bird: state.birdMap.get(t.runnerUpId) });
    }
    (t.semifinalistIds || []).forEach((id) => {
      if (state.birdMap.has(id)) {
        podiumEntries.push({ rank: '3.–4. Yarı Finalist', bird: state.birdMap.get(id) });
      }
    });

    if (podiumEntries.length === 0) {
      podiumSection.classList.add('hidden');
    } else {
      podiumSection.classList.remove('hidden');
      podiumEntries.forEach((entry) => {
        const card = document.createElement('div');
        card.className = 'podium-item';
        card.innerHTML = `
          <div class="podium-item-media"><img src="" alt="" /></div>
          <div class="podium-item-info">
            <span class="podium-rank"></span>
            <span class="podium-bird-name"></span>
          </div>
        `;
        const img = card.querySelector('img');
        img.src = entry.bird.src;
        img.alt = entry.bird.name;
        card.querySelector('.podium-rank').textContent = entry.rank;
        card.querySelector('.podium-bird-name').textContent = entry.bird.name;
        card.addEventListener('click', () => openLightbox(entry.bird.id, false));
        podiumGrid.appendChild(card);
      });
    }

    // Final rounds history (Quarterfinal, Semifinal, Final)
    const historyDetails = document.getElementById('tournament-history-details');
    const historyList = document.getElementById('tournament-history-list');
    historyList.innerHTML = '';

    const notableMatches = (t.completedMatches || []).filter((m) => m.roundStartCount <= 8);
    if (notableMatches.length === 0) {
      historyDetails.classList.add('hidden');
    } else {
      historyDetails.classList.remove('hidden');
      const grouped = new Map();
      notableMatches.forEach((m) => {
        if (!grouped.has(m.roundName)) grouped.set(m.roundName, []);
        grouped.get(m.roundName).push(m);
      });

      Array.from(grouped.entries()).reverse().forEach(([roundTitle, list]) => {
        const heading = document.createElement('div');
        heading.className = 'history-round-title';
        heading.textContent = roundTitle;
        historyList.appendChild(heading);

        list.forEach((m) => {
          const left = state.birdMap.get(m.leftId);
          const right = state.birdMap.get(m.rightId);
          if (!left || !right) return;
          const row = document.createElement('div');
          row.className = 'history-match';

          const leftSide = document.createElement('div');
          leftSide.className = 'history-side' + (m.winnerId !== left.id ? ' is-loser' : '');
          const lImg = document.createElement('img');
          lImg.src = left.src;
          lImg.alt = left.name;
          const lName = document.createElement('span');
          lName.textContent = left.name;
          leftSide.appendChild(lImg);
          leftSide.appendChild(lName);

          const vs = document.createElement('span');
          vs.className = 'history-vs';
          vs.textContent = 'VS';

          const rightSide = document.createElement('div');
          rightSide.className = 'history-side is-right' + (m.winnerId !== right.id ? ' is-loser' : '');
          const rName = document.createElement('span');
          rName.textContent = right.name;
          const rImg = document.createElement('img');
          rImg.src = right.src;
          rImg.alt = right.name;
          rightSide.appendChild(rName);
          rightSide.appendChild(rImg);

          row.appendChild(leftSide);
          row.appendChild(vs);
          row.appendChild(rightSide);
          historyList.appendChild(row);
        });
      });
    }
  }

  // ==================== Canvas PNG Export Engine ====================

  function loadImageForCanvas(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Görsel yüklenemedi'));
      img.src = src;
    });
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h, radius) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();

    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.max(w / iw, h / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = x + (w - drawW) / 2;
    const dy = y + (h - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }

  function drawImageContain(ctx, img, x, y, w, h, radius, bgColor) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);

    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.min(w / iw, h / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = x + (w - drawW) / 2;
    const dy = y + (h - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }

  async function renderTierListCanvas(themeKey, hideEmpty) {
    const palette = EXPORT_PALETTES[themeKey] || EXPORT_PALETTES.dark;
    const activeTiers = hideEmpty
      ? state.tiers.filter((t) => t.items.length > 0)
      : state.tiers.slice();
    const tiersToDraw = activeTiers.length > 0 ? activeTiers : state.tiers;

    const width = 1200;
    const outerPad = 32;
    const headerH = 68;
    const footerH = 44;
    const labelW = 108;
    const rowPad = 12;
    const gap = 8;
    const tileSize = 100;
    const rowGap = 10;
    const contentW = width - outerPad * 2 - labelW - rowPad * 2;
    const colsPerRow = Math.max(1, Math.floor((contentW + gap) / (tileSize + gap)));

    // Compute row heights
    const rowMetrics = tiersToDraw.map((tier) => {
      const count = tier.items.length;
      const lines = Math.max(1, Math.ceil(count / colsPerRow));
      const h = rowPad * 2 + lines * tileSize + (lines - 1) * gap;
      return { tier, height: h };
    });

    const boardH = rowMetrics.reduce((acc, m) => acc + m.height, 0) + Math.max(0, rowMetrics.length - 1) * rowGap;
    const totalHeight = outerPad + headerH + boardH + footerH + outerPad;

    // Safe retina scale
    const dpr = Math.min(2, Math.floor(11000 / Math.max(1, totalHeight)) || 1);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(totalHeight * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, totalHeight);

    // Header Title
    const title = (state.tierListTitle || 'Kuşkito Tier List').trim();
    const totalRanked = state.tiers.reduce((acc, t) => acc + t.items.length, 0);
    ctx.fillStyle = palette.text;
    ctx.font = '800 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(title, outerPad, outerPad + 24);

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${totalRanked} / ${state.birds.length} kuş`, width - outerPad, outerPad + 26);

    // Preload needed images in parallel
    const neededIds = new Set();
    tiersToDraw.forEach((t) => t.items.forEach((id) => neededIds.add(id)));
    const imageMap = new Map();
    await Promise.all(
      Array.from(neededIds).map(async (id) => {
        const b = state.birdMap.get(id);
        if (!b) return;
        try {
          const img = await loadImageForCanvas(b.src);
          imageMap.set(id, img);
        } catch {}
      })
    );

    // Draw rows
    let cursorY = outerPad + headerH;
    const rowWidth = width - outerPad * 2;

    rowMetrics.forEach(({ tier, height }) => {
      const x = outerPad;
      const y = cursorY;

      // Row card background + clip
      ctx.save();
      roundedRectPath(ctx, x, y, rowWidth, height, 14);
      ctx.fillStyle = palette.surface;
      ctx.fill();
      ctx.clip();

      // Left colored label box
      ctx.fillStyle = tier.color;
      ctx.fillRect(x, y, labelW, height);

      // Label text with auto-contrast
      ctx.fillStyle = getContrastTextColor(tier.color);
      const fontSize = tier.name.length <= 2 ? 32 : tier.name.length <= 5 ? 22 : 16;
      ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tier.name, x + labelW / 2, y + height / 2, labelW - 14);

      // Bird thumbnails
      const startX = x + labelW + rowPad;
      const startY = y + rowPad;
      tier.items.forEach((birdId, idx) => {
        const col = idx % colsPerRow;
        const rowIdx = Math.floor(idx / colsPerRow);
        const tx = startX + col * (tileSize + gap);
        const ty = startY + rowIdx * (tileSize + gap);

        const img = imageMap.get(birdId);
        if (img) {
          drawImageCover(ctx, img, tx, ty, tileSize, tileSize, 9);
        } else {
          roundedRectPath(ctx, tx, ty, tileSize, tileSize, 9);
          ctx.fillStyle = palette.surfaceMedia;
          ctx.fill();
        }
        roundedRectPath(ctx, tx, ty, tileSize, tileSize, 9);
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      ctx.restore();

      // Outer row border
      roundedRectPath(ctx, x, y, rowWidth, height, 14);
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      cursorY += height + rowGap;
    });

    // Footer
    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Kuşkito • Tier List', outerPad, totalHeight - outerPad - 10);

    return canvas;
  }

  async function renderTournamentCanvas(themeKey) {
    const t = state.tournament;
    const palette = EXPORT_PALETTES[themeKey] || EXPORT_PALETTES.dark;

    const champion = state.birdMap.get(t.championId);
    const runnerUp = t.runnerUpId ? state.birdMap.get(t.runnerUpId) : null;
    const semis = (t.semifinalistIds || []).map((id) => state.birdMap.get(id)).filter(Boolean);
    const podium = [];
    if (runnerUp) podium.push({ label: '2. Finalist', bird: runnerUp });
    semis.forEach((b) => podium.push({ label: '3.–4. Yarı Finalist', bird: b }));

    const width = 1080;
    const hasPodium = podium.length > 0;
    const height = hasPodium ? 1160 : 840;
    const dpr = 1.5;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Load images
    const imgCache = new Map();
    const toLoad = [champion, ...podium.map((p) => p.bird)].filter(Boolean);
    await Promise.all(
      toLoad.map(async (b) => {
        try {
          imgCache.set(b.id, await loadImageForCanvas(b.src));
        } catch {}
      })
    );

    // Main Card
    const cardX = 48;
    const cardY = 48;
    const cardW = width - 96;
    const cardH = height - 96;
    roundedRectPath(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Badge pill
    const pillW = 290;
    const pillH = 42;
    const pillX = (width - pillW) / 2;
    const pillY = cardY + 38;
    roundedRectPath(ctx, pillX, pillY, pillW, pillH, 21);
    ctx.fillStyle = palette.goldBg;
    ctx.fill();
    ctx.fillStyle = palette.goldText;
    ctx.font = '800 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TURNUVA ŞAMPİYONU', width / 2, pillY + pillH / 2 + 1);

    // Champion Photo
    const photoSize = 440;
    const photoX = (width - photoSize) / 2;
    const photoY = pillY + pillH + 28;
    const champImg = champion ? imgCache.get(champion.id) : null;
    if (champImg) {
      drawImageContain(ctx, champImg, photoX, photoY, photoSize, photoSize, 22, palette.surfaceMedia);
    }
    roundedRectPath(ctx, photoX, photoY, photoSize, photoSize, 22);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Champion Name
    ctx.fillStyle = palette.text;
    ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.fillText(champion ? champion.name : '', width / 2, photoY + photoSize + 46, cardW - 80);

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.fillText(`${t.totalBirds} kuş arasından 1. seçildi`, width / 2, photoY + photoSize + 84);

    // Podium Row
    if (hasPodium) {
      const podTop = photoY + photoSize + 132;
      const count = podium.length;
      const gap = 22;
      const innerW = cardW - 96;
      const itemW = Math.min(280, (innerW - gap * (count - 1)) / count);
      const totalRowW = itemW * count + gap * (count - 1);
      const startX = (width - totalRowW) / 2;

      podium.forEach((entry, i) => {
        const ix = startX + i * (itemW + gap);
        const iy = podTop;
        const ih = 250;

        roundedRectPath(ctx, ix, iy, itemW, ih, 16);
        ctx.fillStyle = palette.bg;
        ctx.fill();
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const pImg = imgCache.get(entry.bird.id);
        if (pImg) {
          drawImageCover(ctx, pImg, ix + 10, iy + 10, itemW - 20, 164, 11);
        }

        ctx.fillStyle = palette.textMuted;
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(entry.label.toUpperCase(), ix + itemW / 2, iy + 198);

        ctx.fillStyle = palette.text;
        ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
        ctx.fillText(entry.bird.name, ix + itemW / 2, iy + 224, itemW - 20);
      });
    }

    // Footer stamp
    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Kuşkito • Turnuva Sonucu', width / 2, cardY + cardH - 26);

    return canvas;
  }

  async function openExportModal(mode) {
    state.exportMode = mode;
    state.exportTheme = state.theme;
    state.exportFilename = mode === 'tournament' ? 'kuskito-turnuva-sampiyonu.png' : 'kuskito-tier-list.png';

    document.getElementById('export-modal-title').textContent =
      mode === 'tournament' ? 'Turnuva Sonucu Çıktısı' : 'Tier List Çıktı Önizleme';

    const hideEmptyWrap = document.getElementById('export-hide-empty-wrap');
    hideEmptyWrap.classList.toggle('hidden', mode !== 'tierlist');

    updateExportThemeButtons();
    openModal('modal-export');
    await regenerateExportPreview();
  }

  function updateExportThemeButtons() {
    document.querySelectorAll('#export-theme-buttons .seg-mini-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.exportTheme === state.exportTheme);
    });
  }

  async function regenerateExportPreview() {
    const loadingEl = document.getElementById('export-loading');
    const previewImg = document.getElementById('export-preview-img');
    const copyBtn = document.getElementById('btn-export-copy');
    const shareBtn = document.getElementById('btn-export-share');
    const downloadBtn = document.getElementById('btn-export-download');

    loadingEl.classList.remove('hidden');
    previewImg.classList.add('hidden');
    downloadBtn.disabled = true;

    try {
      const canvas = state.exportMode === 'tournament'
        ? await renderTournamentCanvas(state.exportTheme)
        : await renderTierListCanvas(state.exportTheme, state.exportHideEmpty);

      const blob = await new Promise((resolve, reject) => {
        try {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG oluşturulamadı'))), 'image/png');
        } catch (err) {
          reject(err);
        }
      });

      const dataUrl = canvas.toDataURL('image/png');
      state.exportBlob = blob;
      state.exportDataUrl = dataUrl;

      previewImg.src = dataUrl;
      previewImg.classList.remove('hidden');
      loadingEl.classList.add('hidden');
      downloadBtn.disabled = false;

      // Show Copy button if browser supports image clipboard write
      const canCopy = Boolean(navigator.clipboard && window.ClipboardItem);
      copyBtn.classList.toggle('hidden', !canCopy);

      // Show Share button if Web Share API supports sharing files
      let canShare = false;
      try {
        if (navigator.canShare) {
          const testFile = new File([blob], state.exportFilename, { type: 'image/png' });
          canShare = navigator.canShare({ files: [testFile] });
        }
      } catch {}
      shareBtn.classList.toggle('hidden', !canShare);
    } catch (err) {
      loadingEl.textContent = 'Görsel dışa aktarılamadı (yerel dosya güvenlik kısıtı). Lütfen siteyi yerel sunucuda veya web adresinde açın.';
      loadingEl.classList.remove('hidden');
      downloadBtn.disabled = true;
    }
  }

  function downloadExportedPng() {
    if (!state.exportBlob && !state.exportDataUrl) return;
    const link = document.createElement('a');
    if (state.exportBlob) {
      const url = URL.createObjectURL(state.exportBlob);
      link.href = url;
      link.download = state.exportFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } else {
      link.href = state.exportDataUrl;
      link.download = state.exportFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    showToast('PNG indirildi');
  }

  async function shareExportedPng() {
    if (!state.exportBlob || !navigator.share) return;
    try {
      const file = new File([state.exportBlob], state.exportFilename, { type: 'image/png' });
      await navigator.share({
        title: state.tierListTitle || 'Kuşkito',
        files: [file]
      });
    } catch {}
  }

  async function copyExportedPng() {
    if (!state.exportBlob || !navigator.clipboard || !window.ClipboardItem) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': state.exportBlob })]);
      showToast('Görsel panoya kopyalandı');
    } catch {
      showToast('Kopyalama başarısız oldu, PNG İndir butonunu deneyin');
    }
  }

  // ==================== Modals & Lightbox & Photo Upload ====================

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    document.body.classList.add('modal-open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    const anyOpen = document.querySelector('.modal-backdrop:not(.hidden)');
    if (!anyOpen) document.body.classList.remove('modal-open');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((el) => el.classList.add('hidden'));
    document.body.classList.remove('modal-open');
    if (confirmResolver) {
      confirmResolver(false);
      confirmResolver = null;
    }
  }

  function openConfirm(title, message, okLabel = 'Onayla') {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-message').textContent = message;
      document.getElementById('btn-confirm-ok').textContent = okLabel;
      openModal('modal-confirm');
    });
  }

  function openLightbox(birdId, showTierActions) {
    const bird = state.birdMap.get(birdId);
    if (!bird) return;

    document.getElementById('lightbox-name').textContent = bird.name;
    const img = document.getElementById('lightbox-img');
    img.src = bird.src;
    img.alt = bird.name;

    const tiersWrap = document.getElementById('lightbox-tiers');
    tiersWrap.innerHTML = '';

    if (showTierActions && state.view === 'tierlist') {
      const loc = findBirdLocation(birdId);
      state.tiers.forEach((tier) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dock-tier-btn' + (loc && loc.zone === tier.id ? ' is-current' : '');
        const dot = document.createElement('span');
        dot.className = 'dock-tier-dot';
        dot.style.backgroundColor = tier.color;
        const label = document.createElement('span');
        label.textContent = tier.name;
        btn.appendChild(dot);
        btn.appendChild(label);
        btn.addEventListener('click', () => {
          moveBird(birdId, tier.id);
          selectBird(null);
          closeModal('modal-lightbox');
        });
        tiersWrap.appendChild(btn);
      });
      if (loc && loc.zone !== 'pool') {
        const poolBtn = document.createElement('button');
        poolBtn.type = 'button';
        poolBtn.className = 'dock-tier-btn';
        poolBtn.textContent = 'Havuza Al';
        poolBtn.addEventListener('click', () => {
          moveBird(birdId, 'pool');
          selectBird(null);
          closeModal('modal-lightbox');
        });
        tiersWrap.appendChild(poolBtn);
      }
      tiersWrap.classList.remove('hidden');
    } else {
      tiersWrap.classList.add('hidden');
    }

    openModal('modal-lightbox');
  }

  function renderPhotosModal() {
    const statusText = document.getElementById('photos-status-text');
    const restoreBtn = document.getElementById('btn-restore-default-photos');
    const miniGrid = document.getElementById('photos-mini-grid');

    statusText.textContent = state.usingCustomUploaded
      ? `${state.birds.length} özel fotoğraf yüklü`
      : window.USING_PLACEHOLDER_BIRDS
        ? `${state.birds.length} örnek kuş yüklü`
        : `${state.birds.length} kuş fotoğrafı yüklü`;

    restoreBtn.classList.toggle('hidden', !state.usingCustomUploaded);

    miniGrid.innerHTML = '';
    state.birds.forEach((b) => {
      const item = document.createElement('div');
      item.className = 'photos-mini-item';
      item.title = b.name;
      const img = document.createElement('img');
      img.src = b.src;
      img.alt = b.name;
      img.loading = 'lazy';
      item.appendChild(img);
      miniGrid.appendChild(item);
    });
  }

  async function handlePhotoFilesSelected(fileList) {
    const imageFiles = Array.from(fileList || [])
      .filter((f) => f.type.startsWith('image/'))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true, sensitivity: 'base' }));

    if (imageFiles.length === 0) {
      showToast('Lütfen geçerli görsel dosyaları seçin');
      return;
    }

    const statusText = document.getElementById('photos-status-text');
    statusText.textContent = `${imageFiles.length} fotoğraf hazırlanıyor...`;

    const newBirds = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const num = String(i + 1).padStart(2, '0');
      const rawBase = file.name.replace(/\.[^.]+$/, '');
      const isGenericName = /^(?:kus|bird)?[-_ ]*\d+$/i.test(rawBase)
        || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawBase)
        || /^[0-9a-f]{16,}$/i.test(rawBase);
      const baseName = rawBase.replace(/[_-]+/g, ' ').trim();
      const displayName = isGenericName || !baseName ? `Kuş #${num}` : baseName;
      try {
        const src = await compressImageFile(file);
        newBirds.push({
          id: `custom-${num}-${Date.now().toString(36)}`,
          name: displayName,
          src
        });
      } catch {}
    }

    if (newBirds.length === 0) {
      showToast('Fotoğraflar yüklenemedi');
      renderPhotosModal();
      return;
    }

    await PhotoDB.save(newBirds);

    // Reset tier placements for fresh photo set
    state.tiers = state.tiers.map((t) => ({ ...t, items: [] }));
    state.pool = newBirds.map((b) => b.id);
    state.undoStack = [];
    state.selectedBirdId = null;
    state.tournament = null;
    state.tournamentUndoStack = [];
    localStorage.removeItem(STORAGE_KEYS.tournamentState);

    setBirds(newBirds, true);
    renderPhotosModal();
    showToast(`${newBirds.length} kuş fotoğrafı yüklendi!`);
  }

  // ==================== View Switching ====================

  function switchView(view) {
    const prevView = state.view;
    state.view = view;
    const isTier = view === 'tierlist';
    const isTournament = view === 'tournament';
    const isCards = view === 'cards';
    const isBattle = view === 'battle';
    const isProfile = view === 'profile';
    document.getElementById('view-tierlist').classList.toggle('hidden', !isTier);
    document.getElementById('view-tournament').classList.toggle('hidden', !isTournament);
    const cardsView = document.getElementById('view-cards');
    if (cardsView) cardsView.classList.toggle('hidden', !isCards);
    const battleView = document.getElementById('view-battle');
    if (battleView) battleView.classList.toggle('hidden', !isBattle);
    const profileView = document.getElementById('view-profile');
    if (profileView) profileView.classList.toggle('hidden', !isProfile);

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.dataset.view === view;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (!isTier) {
      state.selectedBirdId = null;
      updateQuickDock();
    }
    if (prevView === 'battle' && !isBattle && window.KuskitoBattle && typeof window.KuskitoBattle.onLeave === 'function') {
      window.KuskitoBattle.onLeave();
    }
    if (isTier) {
      renderTierList();
    } else if (isTournament) {
      renderTournamentView();
    } else if (isCards && window.KuskitoCards && typeof window.KuskitoCards.refresh === 'function') {
      window.KuskitoCards.refresh();
    } else if (isBattle && window.KuskitoBattle && typeof window.KuskitoBattle.onEnter === 'function') {
      window.KuskitoBattle.onEnter();
    } else if (isProfile && window.KuskitoProfile && typeof window.KuskitoProfile.onEnter === 'function') {
      window.KuskitoProfile.onEnter();
    }
  }

  // Expose lightweight bridge for cards.js & battle.js
  window.KuskitoApp = {
    getBirds: () => state.birds,
    getBirdMap: () => state.birdMap,
    getTiers: () => state.tiers,
    getTheme: () => state.theme,
    getView: () => state.view,
    switchView,
    showToast,
    openModal,
    closeModal,
    openConfirm,
    renameBird(birdId, newName) {
      const bird = state.birdMap.get(birdId);
      if (!bird) return;
      const clean = (newName || '').trim();
      if (!clean) return;
      bird.name = clean;
      const saved = safeReadJSON('kuskito-custom-names-v1') || {};
      saved[birdId] = clean;
      safeWriteJSON('kuskito-custom-names-v1', saved);
      renderTierList();
      renderTournamentView();
    }
  };

  // ==================== Event Wiring ====================

  function wireEvents() {
    // Mode tabs
    document.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });

    // Theme switcher
    document.querySelectorAll('.theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeValue, true));
    });

    // Placeholder banner
    document.getElementById('btn-banner-upload').addEventListener('click', () => {
      renderPhotosModal();
      openModal('modal-photos');
    });
    document.getElementById('btn-banner-dismiss').addEventListener('click', () => {
      try { localStorage.setItem(STORAGE_KEYS.bannerDismissed, '1'); } catch {}
      document.getElementById('placeholder-banner').classList.add('hidden');
    });

    // Photos modal
    document.getElementById('btn-open-photos').addEventListener('click', () => {
      renderPhotosModal();
      openModal('modal-photos');
    });

    const uploadDrop = document.getElementById('photo-upload-dropzone');
    const fileInput = document.getElementById('photo-file-input');

    uploadDrop.addEventListener('click', () => fileInput.click());
    uploadDrop.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    uploadDrop.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadDrop.classList.add('is-dragover');
    });
    uploadDrop.addEventListener('dragleave', () => uploadDrop.classList.remove('is-dragover'));
    uploadDrop.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadDrop.classList.remove('is-dragover');
      handlePhotoFilesSelected(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', (e) => {
      handlePhotoFilesSelected(e.target.files);
      fileInput.value = '';
    });

    document.getElementById('btn-restore-default-photos').addEventListener('click', async () => {
      const ok = await openConfirm(
        'Varsayılanlara Dön',
        'Yüklediğin özel fotoğraflar kaldırılacak ve sitenin varsayılan kuş listesine dönülecek.',
        'Varsayılanlara Dön'
      );
      if (!ok) return;
      await PhotoDB.clear();
      state.tiers = state.tiers.map((t) => ({ ...t, items: [] }));
      state.pool = [];
      state.undoStack = [];
      state.tournament = null;
      state.tournamentUndoStack = [];
      localStorage.removeItem(STORAGE_KEYS.tournamentState);
      setBirds(window.DEFAULT_BIRDS || [], false);
      renderPhotosModal();
      showToast('Varsayılan kuşlara dönüldü');
    });

    // Tier list toolbar
    const titleInput = document.getElementById('tierlist-title');
    titleInput.addEventListener('input', () => {
      state.tierListTitle = titleInput.value;
      saveTierListState();
    });

    document.getElementById('btn-tier-undo').addEventListener('click', undoTierAction);
    document.getElementById('btn-add-tier').addEventListener('click', addNewTierRow);

    document.getElementById('btn-reset-tiers').addEventListener('click', async () => {
      const rankedCount = state.tiers.reduce((acc, t) => acc + t.items.length, 0);
      if (rankedCount === 0) {
        showToast('Sıralar zaten boş');
        return;
      }
      const ok = await openConfirm(
        'Tier Listi Sıfırla',
        'Tüm kuşlar sıralardan çıkarılıp tekrar Kuş Havuzu\'na alınacak.',
        'Sıfırla'
      );
      if (!ok) return;
      pushTierUndo();
      state.tiers.forEach((t) => { t.items = []; });
      state.pool = state.birds.map((b) => b.id);
      state.selectedBirdId = null;
      saveTierListState();
      renderTierList();
      updateQuickDock();
      showToast('Tüm kuşlar havuza döndürüldü');
    });

    document.getElementById('btn-shuffle-pool').addEventListener('click', () => {
      if (state.pool.length < 2) return;
      pushTierUndo();
      state.pool = shuffleArray(state.pool);
      saveTierListState();
      renderTierList();
      showToast('Kuş havuzu karıştırıldı');
    });

    document.getElementById('btn-export-tierlist').addEventListener('click', () => openExportModal('tierlist'));

    // Quick-assign dock
    document.getElementById('btn-dock-close').addEventListener('click', () => selectBird(null));
    document.getElementById('btn-dock-zoom').addEventListener('click', () => {
      if (state.selectedBirdId) openLightbox(state.selectedBirdId, true);
    });

    // Tier Edit modal
    document.getElementById('edit-tier-color').addEventListener('input', (e) => {
      const val = e.target.value.toLowerCase();
      document.querySelectorAll('#tier-color-swatches .color-swatch').forEach((s) => {
        s.classList.toggle('is-selected', s.dataset.hex === val);
      });
    });
    document.getElementById('btn-tier-save').addEventListener('click', saveTierEdit);
    document.getElementById('edit-tier-name').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveTierEdit();
    });

    document.getElementById('btn-tier-move-up').addEventListener('click', () => {
      const idx = state.tiers.findIndex((t) => t.id === state.editingTierId);
      if (idx <= 0) return;
      pushTierUndo();
      const tmp = state.tiers[idx - 1];
      state.tiers[idx - 1] = state.tiers[idx];
      state.tiers[idx] = tmp;
      saveTierListState();
      renderTierList();
      updateQuickDock();
      document.getElementById('btn-tier-move-up').disabled = idx - 1 <= 0;
      document.getElementById('btn-tier-move-down').disabled = false;
    });

    document.getElementById('btn-tier-move-down').addEventListener('click', () => {
      const idx = state.tiers.findIndex((t) => t.id === state.editingTierId);
      if (idx < 0 || idx >= state.tiers.length - 1) return;
      pushTierUndo();
      const tmp = state.tiers[idx + 1];
      state.tiers[idx + 1] = state.tiers[idx];
      state.tiers[idx] = tmp;
      saveTierListState();
      renderTierList();
      updateQuickDock();
      document.getElementById('btn-tier-move-up').disabled = false;
      document.getElementById('btn-tier-move-down').disabled = idx + 1 >= state.tiers.length - 1;
    });

    document.getElementById('btn-tier-clear-row').addEventListener('click', () => {
      const tier = state.tiers.find((t) => t.id === state.editingTierId);
      if (!tier || tier.items.length === 0) return;
      pushTierUndo();
      state.pool.push(...tier.items);
      tier.items = [];
      saveTierListState();
      renderTierList();
      updateQuickDock();
      closeModal('modal-tier-edit');
      showToast(`${tier.name} sırasındaki kuşlar havuza alındı`);
    });

    document.getElementById('btn-tier-delete-row').addEventListener('click', () => {
      if (state.tiers.length <= 1) return;
      const idx = state.tiers.findIndex((t) => t.id === state.editingTierId);
      if (idx === -1) return;
      pushTierUndo();
      const [removed] = state.tiers.splice(idx, 1);
      state.pool.push(...removed.items);
      saveTierListState();
      renderTierList();
      updateQuickDock();
      closeModal('modal-tier-edit');
      showToast(`${removed.name} sırası silindi`);
    });

    // Tournament controls
    document.getElementById('btn-start-tournament').addEventListener('click', () => {
      const total = state.birds.length;
      if (total < 2) return;
      const chosenCount = state.selectedTournamentSize === 'all'
        ? total
        : Math.min(total, parseInt(state.selectedTournamentSize, 10));
      const poolIds = shuffleArray(state.birds.map((b) => b.id)).slice(0, chosenCount);
      state.tournament = createTournament(poolIds);
      state.tournamentUndoStack = [];
      saveTournamentState();
      renderTournamentView();
    });

    const leftCard = document.getElementById('contender-left');
    const rightCard = document.getElementById('contender-right');

    leftCard.addEventListener('click', () => advanceTournament('left'));
    rightCard.addEventListener('click', () => advanceTournament('right'));
    leftCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceTournament('left');
      }
    });
    rightCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceTournament('right');
      }
    });

    document.querySelectorAll('.media-zoom-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const t = state.tournament;
        if (!t || t.finished) return;
        const pair = t.matches[t.currentMatchIndex];
        if (!pair) return;
        const id = btn.dataset.zoomSide === 'left' ? pair[0] : pair[1];
        openLightbox(id, false);
      });
    });

    document.getElementById('btn-fit-toggle').addEventListener('click', () => {
      state.tournamentCoverMode = !state.tournamentCoverMode;
      try {
        localStorage.setItem(STORAGE_KEYS.fitMode, state.tournamentCoverMode ? 'cover' : 'contain');
      } catch {}
      renderTournamentView();
    });

    document.getElementById('btn-tournament-undo').addEventListener('click', undoTournamentPick);

    document.getElementById('btn-tournament-restart').addEventListener('click', async () => {
      const ok = await openConfirm(
        'Turnuvayı Yeniden Başlat',
        'Mevcut turnuva ilerlemesi sıfırlanacak ve kurulum ekranına dönülecek.',
        'Yeniden Başlat'
      );
      if (!ok) return;
      state.tournament = null;
      state.tournamentUndoStack = [];
      saveTournamentState();
      renderTournamentView();
    });

    document.getElementById('champion-photo-wrap').addEventListener('click', () => {
      if (state.tournament && state.tournament.championId) {
        openLightbox(state.tournament.championId, false);
      }
    });

    document.getElementById('btn-export-tournament').addEventListener('click', () => openExportModal('tournament'));

    document.getElementById('btn-new-tournament').addEventListener('click', () => {
      state.tournament = null;
      state.tournamentUndoStack = [];
      saveTournamentState();
      renderTournamentView();
    });

    document.getElementById('btn-results-to-tierlist').addEventListener('click', () => switchView('tierlist'));

    // Export modal controls
    document.querySelectorAll('#export-theme-buttons .seg-mini-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.exportTheme = btn.dataset.exportTheme;
        updateExportThemeButtons();
        regenerateExportPreview();
      });
    });

    document.getElementById('export-hide-empty').addEventListener('change', (e) => {
      state.exportHideEmpty = e.target.checked;
      regenerateExportPreview();
    });

    document.getElementById('btn-export-download').addEventListener('click', downloadExportedPng);
    document.getElementById('btn-export-share').addEventListener('click', shareExportedPng);
    document.getElementById('btn-export-copy').addEventListener('click', copyExportedPng);

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          if (backdrop.id === 'modal-confirm' && confirmResolver) {
            confirmResolver(false);
            confirmResolver = null;
          }
          closeModal(backdrop.id);
        }
      });
    });

    document.getElementById('btn-confirm-cancel').addEventListener('click', () => {
      if (confirmResolver) {
        confirmResolver(false);
        confirmResolver = null;
      }
      closeModal('modal-confirm');
    });

    document.getElementById('btn-confirm-ok').addEventListener('click', () => {
      if (confirmResolver) {
        confirmResolver(true);
        confirmResolver = null;
      }
      closeModal('modal-confirm');
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dnd.active) {
          cleanupDrag();
          return;
        }
        const openModals = document.querySelectorAll('.modal-backdrop:not(.hidden)');
        if (openModals.length > 0) {
          closeAllModals();
          return;
        }
        if (state.selectedBirdId) {
          selectBird(null);
        }
        return;
      }

      // Ignore shortcuts while typing in inputs or when a modal is open
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (document.querySelector('.modal-backdrop:not(.hidden)')) return;

      if (state.view === 'tierlist' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undoTierAction();
        return;
      }

      if (state.view === 'tournament' && state.tournament && !state.tournament.finished) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          advanceTournament('left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          advanceTournament('right');
        } else if (e.key.toLowerCase() === 'z' || e.key === 'Backspace') {
          e.preventDefault();
          undoTournamentPick();
        }
      }
    });
  }

  // ==================== Initialization ====================

  async function init() {
    applyTheme(state.theme, false);
    loadTierListState();
    loadTournamentState();
    wireEvents();
    setupGlobalDragListeners();

    const customBirds = await PhotoDB.load();
    if (Array.isArray(customBirds) && customBirds.length > 0) {
      setBirds(customBirds, true);
    } else {
      setBirds(window.DEFAULT_BIRDS || [], false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
