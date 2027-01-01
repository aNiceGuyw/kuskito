/* ==========================================================================
   Kuşkito Kartları — 3D Pokémon Tarzı Kartlar, Nadirlik & Paket Açıcı
   ========================================================================== */

(function () {
  'use strict';

  const RARITY_STORAGE_KEY = 'kuskito-card-rarities-v1';

  const RARITIES = {
    legendary: { key: 'legendary', label: 'Efsanevi', stage: 'EX ★', stars: '★★★★', symbol: '✦', rank: 4, hpBase: 260 },
    epic:      { key: 'epic',      label: 'Epik',     stage: 'HOLO', stars: '★★★',  symbol: '★', rank: 3, hpBase: 170 },
    rare:      { key: 'rare',      label: 'Nadir',    stage: 'NADİR',stars: '★★',   symbol: '◆', rank: 2, hpBase: 110 },
    common:    { key: 'common',    label: 'Sıradan',  stage: 'TEMEL',stars: '★',    symbol: '●', rank: 1, hpBase: 70  }
  };

  const TYPES = [
    {
      key: 'sky',
      label: 'Gök Kuşu',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/></svg>'
    },
    {
      key: 'forest',
      label: 'Orman Kuşu',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'
    },
    {
      key: 'fluffy',
      label: 'Pofuduk',
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.35-9.33-8.55C.76 9.04 2.58 5 6.5 5c2.1 0 3.74 1.08 4.7 2.45a1 1 0 0 0 1.6 0C13.76 6.08 15.4 5 17.5 5c3.92 0 5.74 4.04 3.83 7.45C19 16.65 12 21 12 21Z"/></svg>'
    },
    {
      key: 'sun',
      label: 'Güneş Kuşu',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
    },
    {
      key: 'night',
      label: 'Gece Kuşu',
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>'
    },
    {
      key: 'chaos',
      label: 'Kaotik',
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
    }
  ];

  const LIGHT_MOVES = [
    { name: 'Gaga Darbesi', dmg: '30', desc: 'Hızlı ve beklenmedik bir gaga dokunuşu.' },
    { name: 'Pofuduk Bakış', dmg: '40', desc: 'Rakip kıyamadığı için 1 tur duraksar.' },
    { name: 'Şaşkın Kafa Eğme', dmg: '30+', desc: 'Kafayı 45 derece eğip masum görünür.' },
    { name: 'Tüy Kabartma', dmg: '40', desc: 'Yuvarlak bir topa dönüşüp savunmayı artırır.' },
    { name: 'Minik Cıvıltı', dmg: '30', desc: 'Kalpleri yumuşatan tatlı bir melodi.' },
    { name: 'Çekirdek Avı', dmg: '50', desc: 'Elindeki son çekirdeği ışık hızıyla kapar.' },
    { name: 'Yan Göz Bakışı', dmg: '40', desc: 'Şüpheci bir bakışla rakibin moralini bozar.' },
    { name: 'Kanat Çırpışı', dmg: '40', desc: 'Kısa bir rüzgar estirip dikkat dağıtır.' },
    { name: 'Pencere Tıklatma', dmg: '30+', desc: 'Sabah erkenden cama tıklatıp uyandırır.' },
    { name: 'Zıp Zıp Dansı', dmg: '50', desc: 'Daldan dala zıplayarak şaşırtmacalı saldırır.' }
  ];

  const HEAVY_MOVES = [
    { name: 'Tüy Fırtınası', dmg: '90', desc: 'Etrafa yumuşacık tüyler saçarak görüşü kapatır.' },
    { name: 'Kuşkito Çığlığı', dmg: '110', desc: 'Sabah 06.00’da tüm evi ayağa kaldırır.' },
    { name: 'Yem İsteme Bakışı', dmg: '80+', desc: 'Karşı tarafın elinde yem varsa +40 hasar.' },
    { name: 'Tombik Kalkan', dmg: '100', desc: 'Tüylerini maksimum şişirip hasarı yarıya indirir.' },
    { name: 'Süpersonik Dalış', dmg: '120', desc: 'Gökyüzünden şimşek gibi iniş yapar.' },
    { name: 'Kaotik Kanat', dmg: '70×', desc: 'Yazı tura at; tura gelirse 2 katı hasar verir.' },
    { name: 'Gece Nöbeti', dmg: '110', desc: 'Karanlıkta parlayan gözlerle hipnotize eder.' },
    { name: 'Kraliyet Ötüşü', dmg: '130', desc: 'Bölgedeki bütün kuşlara liderlik eder.' },
    { name: 'Pofuduk Baskın', dmg: '100', desc: 'Aşırı tatlılığıyla rakibi saf dışı bırakır.' },
    { name: 'Gökkuşağı Süzülüşü', dmg: '140', desc: 'Işıltılı kanatlarla kusursuz bir kavis çizer.' }
  ];

  const LEGENDARY_MOVES = [
    { name: 'Üstün Kuşkito Aurası', dmg: '210', desc: 'Sadece en efsanevi kuşların bildiği gizli teknik.' },
    { name: 'Altın Kanat Fırtınası', dmg: '230', desc: 'Göz kamaştıran altın ışıkla sahneyi ele geçirir.' },
    { name: 'Efsanevi Pofudukluk', dmg: '190+', desc: 'Karşı koyulamaz çekicilik; rakip teslim olur.' },
    { name: 'Göklerin Hükümdarı', dmg: '240', desc: '59 kuş arasından seçilen mutlak şampiyon saldırısı.' },
    { name: 'Yıldız Işığı Dalışı', dmg: '220', desc: 'Holografik parıltıyla gökten meteor gibi iner.' }
  ];

  // ==================== State ====================

  const cardState = {
    filter: 'all', // 'all' | 'legendary' | 'epic' | 'rare' | 'common'
    sort: 'rarity', // 'rarity' | 'number'
    rarityOverrides: {},
    visibleCardIds: [],

    // 3D Inspector state
    inspectBirdId: null,
    inspectFlipped: false,
    inspectAuto: false,
    inspectRaf: null,
    tilt: {
      tx: 0, ty: 0, // target rotateX, rotateY
      cx: 0, cy: 0, // current lerped rotateX, rotateY
      mx: 50, my: 50, // pointer %
      o: 0, // glare intensity
      dragging: false
    },

    // Booster pack state
    packCards: [] // { birdId, revealed }
  };

  // ==================== Helpers ====================

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function loadRarityOverrides() {
    try {
      const raw = localStorage.getItem(RARITY_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      cardState.rarityOverrides = parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      cardState.rarityOverrides = {};
    }
  }

  function saveRarityOverrides() {
    try {
      localStorage.setItem(RARITY_STORAGE_KEY, JSON.stringify(cardState.rarityOverrides));
    } catch {}
  }

  function getDefaultRarityKey(bird, index, total) {
    // Balanced, deterministic distribution across all 59 birds:
    // ~5 Legendary, ~10 Epic, ~18 Rare, ~26 Common
    const h = hashString(`${bird.id}-rarity-v1`) % 100;
    if (h < 9) return 'legendary';
    if (h < 27) return 'epic';
    if (h < 58) return 'rare';
    return 'common';
  }

  function getBirdCardMeta(bird, index, total) {
    const override = cardState.rarityOverrides[bird.id];
    const rarityKey = RARITIES[override] ? override : getDefaultRarityKey(bird, index, total);
    const rarity = RARITIES[rarityKey];

    const h = hashString(`${bird.id}-meta-v1`);
    const type = TYPES[(h >>> 0) % TYPES.length];
    const hpStep = ((h >>> 4) % 6) * 10;
    const hp = rarity.hpBase + hpStep;

    const move1 = LIGHT_MOVES[(h >>> 7) % LIGHT_MOVES.length];
    const move2 = rarityKey === 'legendary'
      ? LEGENDARY_MOVES[(h >>> 11) % LEGENDARY_MOVES.length]
      : HEAVY_MOVES[(h >>> 11) % HEAVY_MOVES.length];

    const energyCost2 = rarityKey === 'legendary' ? 3 : rarityKey === 'epic' ? 3 : 2;
    const numStr = String(index + 1).padStart(2, '0');
    const totalStr = String(total).padStart(2, '0');

    return {
      bird,
      index,
      numStr,
      totalStr,
      rarityKey,
      rarity,
      type,
      hp,
      move1,
      move2,
      energyCost2
    };
  }

  // ==================== Card DOM Builder ====================

  function createEnergyDots(count) {
    let html = '<span class="poke-energy-dots">';
    for (let i = 0; i < count; i++) {
      html += `<span class="poke-energy-dot${i === count - 1 && count > 1 ? ' is-neutral' : ''}"></span>`;
    }
    html += '</span>';
    return html;
  }

  function buildCardElement(meta, options = {}) {
    const slot = document.createElement('div');
    slot.className = 'poke-card-slot' + (options.flipped ? ' is-flipped' : '');
    slot.dataset.birdId = meta.bird.id;
    slot.dataset.rarity = meta.rarityKey;
    slot.dataset.type = meta.type.key;

    const backBirdSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 7h.01" />
      <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
      <path d="m20 7 2 .5-2 .5" />
      <path d="M10 18v3" />
      <path d="M14 17.75V21" />
      <path d="M7 18a6 6 0 0 0 3.84-10.61" />
    </svg>`;

    slot.innerHTML = `
      <div class="poke-card-tilter">
        <div class="poke-card-flipper">
          <div class="poke-card-face is-front">
            <div class="poke-card-inner">
              <div class="poke-top">
                <div class="poke-name-col">
                  <span class="poke-stage-tag"></span>
                  <span class="poke-name"></span>
                </div>
                <div class="poke-hp-wrap">
                  <span class="poke-hp"><span class="poke-hp-label">HP</span><span class="poke-hp-val"></span></span>
                  <span class="poke-type-orb" aria-hidden="true">${meta.type.icon}</span>
                </div>
              </div>

              <div class="poke-art-wrap">
                <div class="poke-art-frame">
                  <img src="" alt="" loading="${options.eager ? 'eager' : 'lazy'}" draggable="false" />
                </div>
                <div class="poke-art-meta">
                  <span>NO. ${meta.numStr}/${meta.totalStr} • ${meta.type.label}</span>
                  <span>${meta.rarity.stars}</span>
                </div>
              </div>

              <div class="poke-moves">
                <div class="poke-move">
                  <div class="poke-move-head">
                    <div class="poke-move-left">
                      ${createEnergyDots(1)}
                      <span class="poke-move-name"></span>
                    </div>
                    <span class="poke-move-dmg"></span>
                  </div>
                  <p class="poke-move-desc"></p>
                </div>
                <div class="poke-move">
                  <div class="poke-move-head">
                    <div class="poke-move-left">
                      ${createEnergyDots(meta.energyCost2)}
                      <span class="poke-move-name"></span>
                    </div>
                    <span class="poke-move-dmg"></span>
                  </div>
                  <p class="poke-move-desc"></p>
                </div>
              </div>

              <div class="poke-footer">
                <span class="poke-rarity-label">${meta.rarity.symbol} ${meta.rarity.label}</span>
                <span class="poke-card-num">KUŞKİTO • ${meta.numStr}/${meta.totalStr}</span>
              </div>

              <div class="poke-foil"></div>
              <div class="poke-sparkle"></div>
              <div class="poke-glare"></div>
            </div>
          </div>

          <div class="poke-card-face is-back">
            <div class="poke-back-inner">
              <span class="poke-back-title">KUŞKİTO</span>
              <div class="poke-back-emblem" aria-hidden="true">${backBirdSvg}</div>
              <span class="poke-back-title is-bottom">KUŞKİTO</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Safe text & image bindings
    slot.querySelector('.poke-stage-tag').textContent = meta.rarity.stage;
    slot.querySelector('.poke-name').textContent = meta.bird.name;
    slot.querySelector('.poke-hp-val').textContent = String(meta.hp);

    const img = slot.querySelector('.poke-art-frame img');
    img.src = meta.bird.src;
    img.alt = meta.bird.name;

    const moveEls = slot.querySelectorAll('.poke-move');
    moveEls[0].querySelector('.poke-move-name').textContent = meta.move1.name;
    moveEls[0].querySelector('.poke-move-dmg').textContent = meta.move1.dmg;
    moveEls[0].querySelector('.poke-move-desc').textContent = meta.move1.desc;

    moveEls[1].querySelector('.poke-move-name').textContent = meta.move2.name;
    moveEls[1].querySelector('.poke-move-dmg').textContent = meta.move2.dmg;
    moveEls[1].querySelector('.poke-move-desc').textContent = meta.move2.desc;

    return slot;
  }

  // ==================== Grid Hover 3D Tilt ====================

  function setTiltVars(slot, rx, ry, mx, my, o, scale) {
    slot.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    slot.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    slot.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    slot.style.setProperty('--my', `${my.toFixed(1)}%`);
    slot.style.setProperty('--bg-x', `${(20 + mx * 0.6).toFixed(1)}%`);
    slot.style.setProperty('--bg-y', `${(20 + my * 0.6).toFixed(1)}%`);
    slot.style.setProperty('--o', o.toFixed(2));
    slot.style.setProperty('--sc', String(scale));
  }

  function resetTiltVars(slot) {
    slot.classList.remove('is-tilting');
    setTiltVars(slot, 0, 0, 50, 50, 0, 1);
  }

  function attachGridTilt(slot) {
    slot.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      slot.classList.add('is-tilting');
    });

    slot.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = slot.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const ry = (px - 0.5) * 28; // -14deg .. +14deg
      const rx = (0.5 - py) * 24; // -12deg .. +12deg
      setTiltVars(slot, rx, ry, px * 100, py * 100, 1, 1.035);
    });

    slot.addEventListener('pointerleave', () => resetTiltVars(slot));
    slot.addEventListener('pointercancel', () => resetTiltVars(slot));
  }

  // ==================== Gallery Rendering ====================

  function getAllCardMetas() {
    const app = window.KuskitoApp;
    if (!app) return [];
    const birds = app.getBirds() || [];
    return birds.map((bird, idx) => getBirdCardMeta(bird, idx, birds.length));
  }

  function renderFilterBar(allMetas) {
    const bar = document.getElementById('cards-filter-bar');
    if (!bar) return;

    const counts = { all: allMetas.length, legendary: 0, epic: 0, rare: 0, common: 0 };
    allMetas.forEach((m) => { counts[m.rarityKey] += 1; });

    const items = [
      { key: 'all', label: 'Tümü', dot: null },
      { key: 'legendary', label: 'Efsanevi', dot: 'is-legendary' },
      { key: 'epic', label: 'Epik Holo', dot: 'is-epic' },
      { key: 'rare', label: 'Nadir', dot: 'is-rare' },
      { key: 'common', label: 'Sıradan', dot: 'is-common' }
    ];

    bar.innerHTML = '';
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card-filter-pill' + (cardState.filter === item.key ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(cardState.filter === item.key));
      btn.innerHTML = `
        ${item.dot ? `<span class="card-filter-dot ${item.dot}"></span>` : ''}
        <span>${item.label}</span>
        <span class="card-filter-count">${counts[item.key]}</span>
      `;
      btn.addEventListener('click', () => {
        cardState.filter = item.key;
        renderCardsView();
      });
      bar.appendChild(btn);
    });
  }

  function renderCardsView() {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;

    const allMetas = getAllCardMetas();
    renderFilterBar(allMetas);

    const sortLabel = document.getElementById('cards-sort-label');
    if (sortLabel) {
      sortLabel.textContent = cardState.sort === 'rarity' ? 'Nadirliğe Göre' : 'Numaraya Göre';
    }

    let list = cardState.filter === 'all'
      ? allMetas.slice()
      : allMetas.filter((m) => m.rarityKey === cardState.filter);

    if (cardState.sort === 'rarity') {
      list.sort((a, b) => (b.rarity.rank - a.rarity.rank) || (a.index - b.index));
    } else {
      list.sort((a, b) => a.index - b.index);
    }

    cardState.visibleCardIds = list.map((m) => m.bird.id);
    grid.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cards-empty';
      empty.textContent = 'Bu nadirlikte henüz kuş kartı yok. Herhangi bir karta tıklayıp nadirliğini değiştirebilirsin.';
      grid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((meta) => {
      const slot = buildCardElement(meta);
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-label', `${meta.bird.name} — ${meta.rarity.label} kartını 3D incele`);
      attachGridTilt(slot);
      slot.addEventListener('click', () => openInspector(meta.bird.id));
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openInspector(meta.bird.id);
        }
      });
      frag.appendChild(slot);
    });
    grid.appendChild(frag);
  }

  // ==================== Sync Rarities From Tier List ====================

  function syncRaritiesFromTierList() {
    const app = window.KuskitoApp;
    if (!app) return;
    const tiers = app.getTiers() || [];
    const rankedTotal = tiers.reduce((acc, t) => acc + (t.items ? t.items.length : 0), 0);

    if (rankedTotal === 0) {
      app.showToast('Önce Tier List\'te en az 1 kuş sıralamalısın');
      return;
    }

    tiers.forEach((tier, idx) => {
      let mapped = 'common';
      if (idx === 0) mapped = 'legendary';
      else if (idx === 1) mapped = 'epic';
      else if (idx === 2 || idx === 3) mapped = 'rare';
      else mapped = 'common';

      (tier.items || []).forEach((birdId) => {
        cardState.rarityOverrides[birdId] = mapped;
      });
    });

    saveRarityOverrides();
    renderCardsView();
    app.showToast(`${rankedTotal} kuşun nadirliği Tier List'ten güncellendi!`);
  }

  // ==================== 3D Card Inspector (Spring Lerp Physics) ====================

  function openInspector(birdId) {
    const app = window.KuskitoApp;
    if (!app) return;

    cardState.inspectBirdId = birdId;
    cardState.inspectFlipped = false;
    cardState.tilt = { tx: 0, ty: 0, cx: 0, cy: 0, mx: 50, my: 50, o: 0.45, dragging: false };

    renderInspectorCard();
    app.openModal('modal-card-inspect');
    startInspectorLoop();
  }

  function closeInspectorCleanup() {
    if (cardState.inspectRaf) {
      cancelAnimationFrame(cardState.inspectRaf);
      cardState.inspectRaf = null;
    }
    cardState.inspectBirdId = null;
  }

  function renderInspectorCard() {
    const allMetas = getAllCardMetas();
    const meta = allMetas.find((m) => m.bird.id === cardState.inspectBirdId);
    if (!meta) return;

    const navList = cardState.visibleCardIds.includes(meta.bird.id)
      ? cardState.visibleCardIds
      : allMetas.map((m) => m.bird.id);
    const navPos = navList.indexOf(meta.bird.id);

    document.getElementById('inspect-card-title').textContent = meta.bird.name;
    document.getElementById('inspect-card-index').textContent = `${navPos + 1} / ${navList.length}`;

    const pill = document.getElementById('inspect-rarity-pill');
    pill.textContent = `${meta.rarity.symbol} ${meta.rarity.label}`;
    pill.dataset.rarity = meta.rarityKey;

    const stageRow = document.querySelector('#modal-card-inspect .inspect-stage-row');
    if (stageRow) stageRow.dataset.rarity = meta.rarityKey;

    const nameInput = document.getElementById('inspect-name-input');
    if (document.activeElement !== nameInput) {
      nameInput.value = meta.bird.name;
    }

    document.querySelectorAll('#inspect-rarity-btns .rarity-pick-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.rarity === meta.rarityKey);
    });

    const autoBtn = document.getElementById('btn-inspect-auto');
    if (autoBtn) autoBtn.classList.toggle('is-active', cardState.inspectAuto);

    const mount = document.getElementById('inspect-card-mount');
    mount.innerHTML = '';
    const slot = buildCardElement(meta, { flipped: cardState.inspectFlipped, eager: true });
    slot.addEventListener('dblclick', toggleInspectorFlip);
    mount.appendChild(slot);
  }

  function toggleInspectorFlip() {
    cardState.inspectFlipped = !cardState.inspectFlipped;
    const slot = document.querySelector('#inspect-card-mount .poke-card-slot');
    if (slot) slot.classList.toggle('is-flipped', cardState.inspectFlipped);
  }

  function navigateInspector(delta) {
    if (!cardState.inspectBirdId) return;
    const allMetas = getAllCardMetas();
    const navList = cardState.visibleCardIds.includes(cardState.inspectBirdId)
      ? cardState.visibleCardIds
      : allMetas.map((m) => m.bird.id);
    if (navList.length < 2) return;
    const idx = navList.indexOf(cardState.inspectBirdId);
    const nextIdx = (idx + delta + navList.length) % navList.length;
    cardState.inspectBirdId = navList[nextIdx];
    cardState.inspectFlipped = false;
    cardState.tilt.tx = 0;
    cardState.tilt.ty = 0;
    renderInspectorCard();
  }

  function startInspectorLoop() {
    if (cardState.inspectRaf) cancelAnimationFrame(cardState.inspectRaf);

    const tick = (now) => {
      const modal = document.getElementById('modal-card-inspect');
      if (!modal || modal.classList.contains('hidden')) {
        closeInspectorCleanup();
        return;
      }

      const slot = document.querySelector('#inspect-card-mount .poke-card-slot');
      if (slot) {
        const t = cardState.tilt;
        if (cardState.inspectAuto && !t.dragging) {
          const angle = now * 0.0014;
          t.ty = Math.sin(angle) * 22;
          t.tx = Math.cos(angle * 0.85) * 14;
          t.mx = 50 + Math.sin(angle) * 34;
          t.my = 50 - Math.cos(angle * 0.85) * 30;
          t.o = 0.95;
        }

        // Smooth spring-like lerp
        const ease = 0.14;
        t.cx += (t.tx - t.cx) * ease;
        t.cy += (t.ty - t.cy) * ease;

        setTiltVars(slot, t.cx, t.cy, t.mx, t.my, t.o, 1);
      }

      cardState.inspectRaf = requestAnimationFrame(tick);
    };

    cardState.inspectRaf = requestAnimationFrame(tick);
  }

  function setupInspectorStagePointer() {
    const stage = document.getElementById('inspect-stage');
    if (!stage) return;

    const applyPointerToStage = (clientX, clientY) => {
      const mount = document.getElementById('inspect-card-mount');
      if (!mount) return;
      const rect = mount.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      // Generous range around the card so full tilt feels effortless
      const nx = Math.max(-1, Math.min(1, ((clientX - (rect.left + rect.width / 2)) / (rect.width * 0.65))));
      const ny = Math.max(-1, Math.min(1, ((clientY - (rect.top + rect.height / 2)) / (rect.height * 0.65))));

      cardState.tilt.ty = nx * 24;   // -24deg .. +24deg
      cardState.tilt.tx = -ny * 20;  // -20deg .. +20deg
      cardState.tilt.mx = 50 + nx * 42;
      cardState.tilt.my = 50 + ny * 42;
      cardState.tilt.o = 1;
    };

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input')) return;
      cardState.tilt.dragging = true;
      if (e.pointerType === 'touch') {
        cardState.inspectAuto = false;
        const autoBtn = document.getElementById('btn-inspect-auto');
        if (autoBtn) autoBtn.classList.remove('is-active');
      }
      applyPointerToStage(e.clientX, e.clientY);
    });

    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && !cardState.tilt.dragging) return;
      if (e.pointerType === 'mouse' && cardState.inspectAuto) return;
      applyPointerToStage(e.clientX, e.clientY);
    });

    const releaseTilt = () => {
      cardState.tilt.dragging = false;
      if (!cardState.inspectAuto) {
        cardState.tilt.tx = 0;
        cardState.tilt.ty = 0;
        cardState.tilt.mx = 50;
        cardState.tilt.my = 50;
        cardState.tilt.o = 0.35;
      }
    };

    stage.addEventListener('pointerup', releaseTilt);
    stage.addEventListener('pointerleave', releaseTilt);
    stage.addEventListener('pointercancel', releaseTilt);
  }

  // ==================== Booster Pack Opener (5 Cards) ====================

  function pickRandomPack() {
    const allMetas = getAllCardMetas();
    if (allMetas.length === 0) return [];

    const shuffle = (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    const highPool = shuffle(allMetas.filter((m) => m.rarityKey === 'legendary' || m.rarityKey === 'epic'));
    const restPool = shuffle(allMetas);
    const chosen = [];
    const used = new Set();

    // Guarantee at least 1 Epic or Legendary card (placed in slot #5 for climax!)
    let chaseCard = null;
    if (highPool.length > 0) {
      chaseCard = highPool[0];
      used.add(chaseCard.bird.id);
    }

    const neededBeforeChase = Math.min(allMetas.length, 5) - (chaseCard ? 1 : 0);
    for (const m of restPool) {
      if (chosen.length >= neededBeforeChase) break;
      if (used.has(m.bird.id)) continue;
      used.add(m.bird.id);
      chosen.push(m);
    }

    if (chaseCard) chosen.push(chaseCard);
    return chosen.map((meta) => ({ meta, revealed: false }));
  }

  function openBoosterPack() {
    const app = window.KuskitoApp;
    if (!app) return;
    cardState.packCards = pickRandomPack();
    renderBoosterPack();
    app.openModal('modal-pack-open');
  }

  function renderBoosterPack() {
    const row = document.getElementById('pack-cards-row');
    const sub = document.getElementById('pack-subtitle');
    if (!row) return;

    row.innerHTML = '';
    const revealedCount = cardState.packCards.filter((c) => c.revealed).length;
    if (sub) {
      sub.textContent = revealedCount === cardState.packCards.length
        ? 'Tüm kartlar açıldı! 3D incelemek için istediğin karta dokun.'
        : `Kartlara tek tek dokunup çevir (${revealedCount}/${cardState.packCards.length} açık) — son kart sürprizli!`;
    }

    cardState.packCards.forEach((entry, idx) => {
      const slot = buildCardElement(entry.meta, { flipped: !entry.revealed, eager: true });
      if (entry.revealed) {
        attachGridTilt(slot);
      }
      slot.addEventListener('click', () => {
        if (!entry.revealed) {
          entry.revealed = true;
          slot.classList.remove('is-flipped');
          attachGridTilt(slot);
          const openedNow = cardState.packCards.filter((c) => c.revealed).length;
          if (sub) {
            sub.textContent = openedNow === cardState.packCards.length
              ? 'Tüm kartlar açıldı! 3D incelemek için istediğin karta dokun.'
              : `Kartlara tek tek dokunup çevir (${openedNow}/${cardState.packCards.length} açık) — son kart sürprizli!`;
          }
          if (entry.meta.rarityKey === 'legendary' && window.KuskitoApp) {
            window.KuskitoApp.showToast(`✦ EFSANEVİ ÇIKTI: ${entry.meta.bird.name}!`);
          }
        } else {
          // Already revealed -> inspect in full 3D!
          if (window.KuskitoApp) window.KuskitoApp.closeModal('modal-pack-open');
          openInspector(entry.meta.bird.id);
        }
      });
      row.appendChild(slot);
    });
  }

  function revealAllPackCards() {
    const row = document.getElementById('pack-cards-row');
    const sub = document.getElementById('pack-subtitle');
    const slots = row ? Array.from(row.querySelectorAll('.poke-card-slot')) : [];
    let delay = 0;
    let legendaryName = null;

    cardState.packCards.forEach((entry, idx) => {
      if (entry.revealed) return;
      entry.revealed = true;
      if (entry.meta.rarityKey === 'legendary') legendaryName = entry.meta.bird.name;
      const slot = slots[idx];
      if (slot) {
        const d = delay;
        setTimeout(() => {
          slot.classList.remove('is-flipped');
          attachGridTilt(slot);
        }, d);
        delay += 110;
      }
    });

    if (sub) {
      sub.textContent = 'Tüm kartlar açıldı! 3D incelemek için istediğin karta dokun.';
    }
    if (legendaryName && window.KuskitoApp) {
      setTimeout(() => {
        window.KuskitoApp.showToast(`✦ EFSANEVİ ÇIKTI: ${legendaryName}!`);
      }, Math.max(150, delay));
    }
  }

  // ==================== Event Wiring ====================

  function wireCardEvents() {
    document.getElementById('btn-cards-sort').addEventListener('click', () => {
      cardState.sort = cardState.sort === 'rarity' ? 'number' : 'rarity';
      renderCardsView();
    });

    document.getElementById('btn-cards-sync-tier').addEventListener('click', syncRaritiesFromTierList);
    document.getElementById('btn-open-pack').addEventListener('click', openBoosterPack);

    // Inspector controls
    document.getElementById('btn-inspect-flip').addEventListener('click', toggleInspectorFlip);
    document.getElementById('btn-inspect-auto').addEventListener('click', () => {
      cardState.inspectAuto = !cardState.inspectAuto;
      const btn = document.getElementById('btn-inspect-auto');
      if (btn) btn.classList.toggle('is-active', cardState.inspectAuto);
      if (!cardState.inspectAuto) {
        cardState.tilt.tx = 0;
        cardState.tilt.ty = 0;
        cardState.tilt.mx = 50;
        cardState.tilt.my = 50;
        cardState.tilt.o = 0.35;
      }
    });

    document.getElementById('btn-inspect-prev').addEventListener('click', () => navigateInspector(-1));
    document.getElementById('btn-inspect-next').addEventListener('click', () => navigateInspector(1));

    const nameInput = document.getElementById('inspect-name-input');
    nameInput.addEventListener('input', () => {
      if (!cardState.inspectBirdId || !window.KuskitoApp) return;
      const val = nameInput.value.trim();
      if (!val) return;
      window.KuskitoApp.renameBird(cardState.inspectBirdId, val);
      document.getElementById('inspect-card-title').textContent = val;
      const cardNameEl = document.querySelector('#inspect-card-mount .poke-name');
      if (cardNameEl) cardNameEl.textContent = val;
      renderCardsView();
    });

    document.querySelectorAll('#inspect-rarity-btns .rarity-pick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!cardState.inspectBirdId) return;
        const r = btn.dataset.rarity;
        if (!RARITIES[r]) return;
        cardState.rarityOverrides[cardState.inspectBirdId] = r;
        saveRarityOverrides();
        renderCardsView();
        renderInspectorCard();
        if (window.KuskitoApp) {
          window.KuskitoApp.showToast(`Nadirlik "${RARITIES[r].label}" olarak güncellendi`);
        }
      });
    });

    // Booster Pack controls
    document.getElementById('btn-pack-reveal-all').addEventListener('click', revealAllPackCards);
    document.getElementById('btn-pack-new').addEventListener('click', openBoosterPack);

    setupInspectorStagePointer();

    // Keyboard support while 3D Inspector is open
    document.addEventListener('keydown', (e) => {
      const modal = document.getElementById('modal-card-inspect');
      if (!modal || modal.classList.contains('hidden')) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateInspector(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateInspector(1);
      } else if (e.key === ' ' || e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleInspectorFlip();
      }
    });
  }

  // ==================== Init & Public Hook ====================

  function initCards() {
    loadRarityOverrides();
    wireCardEvents();
    renderCardsView();
  }

  window.KuskitoCards = {
    refresh: renderCardsView
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCards);
  } else {
    initCards();
  }
})();
