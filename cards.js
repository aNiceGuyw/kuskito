/* ==========================================================================
   Kuşkito TCG — Sabit Nadirlikler, Ömerkuş & Cansukuş Bulut Hesapları,
   4 Saatlik Paket Sistemi & 3D Holografik Kart İnceleyici
   ========================================================================== */

(function () {
  'use strict';

  const SUPABASE_URL = 'https://wtwxemkutyfduzdrgqiu.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_mm25V0-fKLIHsqV4oB0NbQ_uRi5adTD';
  const SESSION_STORAGE_KEY = 'kuskito-tcg-session-v1';

  const RARITIES = {
    legendary: { key: 'legendary', label: 'Efsanevi', stage: 'EX ★', stars: '★★★★', symbol: '✦', rank: 4, hpBase: 260 },
    epic:      { key: 'epic',      label: 'Epik',     stage: 'HOLO', stars: '★★★',  symbol: '★', rank: 3, hpBase: 170 },
    rare:      { key: 'rare',      label: 'Nadir',    stage: 'NADİR',stars: '★★',   symbol: '◆', rank: 2, hpBase: 110 },
    common:    { key: 'common',    label: 'Sıradan',  stage: 'TEMEL',stars: '★',    symbol: '●', rank: 1, hpBase: 70  }
  };

  // Fallback rarities come dynamically from birds-data.js (generated from birds-catalog.json)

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
    { name: 'Göklerin Hükümdarı', dmg: '240', desc: 'Tüm kuşlar arasından seçilen mutlak şampiyon saldırısı.' },
    { name: 'Yıldız Işığı Dalışı', dmg: '220', desc: 'Holografik parıltıyla gökten meteor gibi iner.' }
  ];

  // ==================== State ====================

  const cardState = {
    filter: 'all',
    sort: 'rarity',
    ownedOnly: false,
    viewingAlbum: 'omerkus',

    // Cloud TCG state from Supabase
    sessionToken: null,
    activeProfileId: null,
    profilesById: {
      omerkus: { id: 'omerkus', display_name: 'Ömerkuş', has_pin: false, packs_available: 3, pack_queue: ['standard', 'standard', 'standard'], lucky_golden_count: 0, max_packs: 5, seconds_until_next_pack: 14400, total_packs_opened: 0, next_is_golden: false, unique_cards: 0, total_cards: 0 },
      cansukus: { id: 'cansukus', display_name: 'Cansukuş', has_pin: false, packs_available: 3, pack_queue: ['standard', 'standard', 'standard'], lucky_golden_count: 0, max_packs: 5, seconds_until_next_pack: 14400, total_packs_opened: 0, next_is_golden: false, unique_cards: 0, total_cards: 0 }
    },
    catalogMap: new Map(), // bird_id -> { bird_id, bird_number, display_name, rarity }
    collections: {
      omerkus: new Map(), // bird_id -> { quantity, first_obtained_at }
      cansukus: new Map()
    },
    syncedAtMs: Date.now(),
    isLoadingCloud: false,
    isOpeningPack: false,
    loginSelectedProfile: 'omerkus',
    timerInterval: null,

    // Currently browsable owned cards for 3D Inspector prev/next
    visibleOwnedIds: [],

    // 3D Inspector state
    inspectBirdId: null,
    inspectFlipped: false,
    inspectAuto: false,
    inspectRaf: null,
    tilt: {
      tx: 0, ty: 0,
      cx: 0, cy: 0,
      mx: 50, my: 50,
      o: 0,
      dragging: false
    },

    // Pack modal (3 phases: 'sealed' -> 'stack' -> 'summary')
    packType: 'standard',
    packPhase: 'sealed',
    packStackIndex: 0,
    packTopFlipped: false,
    packAnimLock: false,
    packIsDemo: false,
    packCards: [], // { meta, isNew, quantity, revealed }

    // Legendary cinematic reveal state
    legendaryBirdId: null,
    legendaryRaf: null,
    legendaryTilt: { tx: 0, ty: 0, cx: 0, cy: 0, mx: 50, my: 50, o: 0.75, dragging: false }
  };

  // ==================== Supabase REST RPC Client ====================

  async function callRpc(fnName, params = {}) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY
      },
      body: JSON.stringify(params)
    });
    if (!res.ok) {
      throw new Error(`Sunucu hatası (${res.status})`);
    }
    return res.json();
  }

  function loadStoredSession() {
    try {
      cardState.sessionToken = localStorage.getItem(SESSION_STORAGE_KEY) || null;
    } catch {
      cardState.sessionToken = null;
    }
  }

  function saveStoredSession(token) {
    cardState.sessionToken = token || null;
    try {
      if (token) localStorage.setItem(SESSION_STORAGE_KEY, token);
      else localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
  }

  async function syncCloudState(silent = true) {
    if (cardState.isLoadingCloud) return;
    cardState.isLoadingCloud = true;
    const syncEl = document.getElementById('tcg-sync-status');
    if (syncEl) syncEl.textContent = 'Senkronize ediliyor...';

    try {
      const data = await callRpc('get_tcg_state', {
        p_session_token: cardState.sessionToken
      });

      cardState.syncedAtMs = Date.now();
      cardState.activeProfileId = data.active_profile_id || null;

      // Clear stale token if server rejected it
      if (cardState.sessionToken && !cardState.activeProfileId) {
        saveStoredSession(null);
      }

      if (Array.isArray(data.profiles)) {
        data.profiles.forEach((p) => {
          cardState.profilesById[p.id] = p;
        });
      }

      if (Array.isArray(data.catalog)) {
        cardState.catalogMap = new Map(data.catalog.map((c) => [c.bird_id, c]));
      }

      const nextCols = { omerkus: new Map(), cansukus: new Map() };
      ['omerkus', 'cansukus'].forEach((pid) => {
        const list = (data.collections && data.collections[pid]) || [];
        list.forEach((row) => {
          nextCols[pid].set(row.bird_id, {
            quantity: row.quantity,
            first_obtained_at: row.first_obtained_at
          });
        });
      });
      cardState.collections = nextCols;

      if (cardState.activeProfileId && !cardState._albumManuallyPicked) {
        cardState.viewingAlbum = cardState.activeProfileId;
      }

      if (syncEl) syncEl.textContent = 'Bulut aktif';
      renderAllTcgUI();
      if (!silent && window.KuskitoApp) {
        window.KuskitoApp.showToast('Albümler güncellendi');
      }
    } catch {
      if (syncEl) syncEl.textContent = 'Bağlantı yok';
      renderAllTcgUI();
      if (!silent && window.KuskitoApp) {
        window.KuskitoApp.showToast('Sunucuya bağlanılamadı, tekrar dene');
      }
    } finally {
      cardState.isLoadingCloud = false;
    }
  }

  // ==================== Helpers & Fixed Catalog Metadata ====================

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function formatCountdown(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function getBirdCardMeta(bird, index, total) {
    const cat = cardState.catalogMap.get(bird.id);
    const fallbackRarity = (bird && RARITIES[bird.rarity]) ? bird.rarity : 'common';
    const rarityKey = (cat && RARITIES[cat.rarity]) ? cat.rarity : fallbackRarity;
    const rarity = RARITIES[rarityKey];

    const custom = (bird && bird.customCard && typeof bird.customCard === 'object') ? bird.customCard : null;
    const h = hashString(`${bird.id}-meta-v1`);

    const customType = custom && custom.type ? TYPES.find((t) => t.key === custom.type) : null;
    const type = customType || TYPES[(h >>> 0) % TYPES.length];

    const hpStep = ((h >>> 4) % 6) * 10;
    const hp = (custom && typeof custom.hp === 'number') ? custom.hp : (rarity.hpBase + hpStep);

    const move1 = (custom && custom.move1) ? custom.move1 : LIGHT_MOVES[(h >>> 7) % LIGHT_MOVES.length];
    const move2 = (custom && custom.move2)
      ? custom.move2
      : (rarityKey === 'legendary'
        ? LEGENDARY_MOVES[(h >>> 11) % LEGENDARY_MOVES.length]
        : HEAVY_MOVES[(h >>> 11) % HEAVY_MOVES.length]);

    const energyCost2 = rarityKey === 'legendary' ? 3 : rarityKey === 'epic' ? 3 : 2;
    const numStr = String(index + 1).padStart(2, '0');
    const totalStr = String(total).padStart(2, '0');
    const displayName = (cat && cat.display_name) ? cat.display_name : bird.name;

    return {
      bird: { ...bird, name: displayName },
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

  function getAllCardMetas() {
    const app = window.KuskitoApp;
    if (!app) return [];
    const birds = app.getBirds() || [];
    return birds.map((bird, idx) => getBirdCardMeta(bird, idx, birds.length));
  }

  function getLiveProfilePackStatus(profile) {
    if (!profile) {
      return {
        available: 0,
        maxPacks: 5,
        secondsLeft: 0,
        nextIsGolden: false,
        packQueue: [],
        luckyGoldenCount: 0
      };
    }
    const maxPacks = profile.max_packs || 5;
    const interval = profile.refill_interval_seconds || 14400;
    let available = profile.packs_available || 0;
    let secondsLeft = profile.seconds_until_next_pack || 0;
    const baseQueue = Array.isArray(profile.pack_queue)
      ? profile.pack_queue.slice()
      : Array.from({ length: available }, () => 'standard');

    if (available < maxPacks && secondsLeft > 0) {
      const elapsedSinceSync = Math.max(0, Math.floor((Date.now() - cardState.syncedAtMs) / 1000));
      if (elapsedSinceSync >= secondsLeft) {
        const extra = 1 + Math.floor((elapsedSinceSync - secondsLeft) / interval);
        available = Math.min(maxPacks, available + extra);
        if (available >= maxPacks) {
          secondsLeft = 0;
        } else {
          secondsLeft = interval - ((elapsedSinceSync - secondsLeft) % interval);
        }
      } else {
        secondsLeft -= elapsedSinceSync;
      }
    }

    const luckyGoldenCount = baseQueue.filter((t) => t === 'golden').length;
    const nextIsGolden = baseQueue[0] === 'golden' || Boolean(profile.next_is_golden);

    return {
      available,
      maxPacks,
      secondsLeft,
      nextIsGolden,
      packQueue: baseQueue,
      luckyGoldenCount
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

  const BIRD_OUTLINE_SVG = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 7h.01" />
    <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
    <path d="m20 7 2 .5-2 .5" />
    <path d="M10 18v3" />
    <path d="M14 17.75V21" />
    <path d="M7 18a6 6 0 0 0 3.84-10.61" />
  </svg>`;

  function buildCardElement(meta, options = {}) {
    const slot = document.createElement('div');
    slot.className = 'poke-card-slot' + (options.flipped ? ' is-flipped' : '');
    slot.dataset.birdId = meta.bird.id;
    slot.dataset.rarity = meta.rarityKey;
    slot.dataset.type = meta.type.key;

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
              <div class="poke-back-emblem" aria-hidden="true">${BIRD_OUTLINE_SVG}</div>
              <span class="poke-back-title is-bottom">KUŞKİTO</span>
            </div>
          </div>
        </div>
      </div>
    `;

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

  function buildLockedCardElement(meta, ownerDisplayName) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'poke-card-locked';
    el.dataset.rarity = meta.rarityKey;
    el.setAttribute('aria-label', `Kilitli kart #${meta.numStr} (${meta.rarity.label})`);
    el.innerHTML = `
      <div class="locked-top">
        <span>#${meta.numStr}</span>
        <span class="locked-rarity-tag">${meta.rarity.symbol} ${meta.rarity.label}</span>
      </div>
      <div class="locked-center">
        <div class="locked-silhouette" aria-hidden="true">${BIRD_OUTLINE_SVG}</div>
        <span class="locked-qmark">???</span>
      </div>
      <div class="locked-bottom">Paket açarak kilidi aç</div>
    `;
    el.addEventListener('click', () => {
      if (window.KuskitoApp) {
        window.KuskitoApp.showToast(`#${meta.numStr} (${meta.rarity.label}) henüz ${ownerDisplayName} albümünde yok!`);
      }
    });
    return el;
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
      const ry = (px - 0.5) * 28;
      const rx = (0.5 - py) * 24;
      setTiltVars(slot, rx, ry, px * 100, py * 100, 1, 1.035);
    });

    slot.addEventListener('pointerleave', () => resetTiltVars(slot));
    slot.addEventListener('pointercancel', () => resetTiltVars(slot));
  }

  // ==================== Hero, Pack Hub & Album Rendering ====================

  function renderHeroAndPacks() {
    const loggedOutBox = document.getElementById('tcg-logged-out-box');
    const loggedInBox = document.getElementById('tcg-logged-in-box');
    const packSide = document.getElementById('tcg-pack-side');
    const pipsWrap = document.getElementById('tcg-pack-pips');
    const timerText = document.getElementById('tcg-timer-text');
    const goldenPill = document.getElementById('tcg-golden-pill');
    const openBtn = document.getElementById('btn-open-pack');
    const openBtnLabel = document.getElementById('btn-open-pack-label');
    if (!loggedOutBox || !loggedInBox || !pipsWrap) return;

    const totalCatalog = getAllCardMetas().length || 60;
    const catalogCountEl = document.getElementById('tcg-catalog-count');
    if (catalogCountEl) catalogCountEl.textContent = String(totalCatalog);
    const activeId = cardState.activeProfileId;
    const activeProfile = activeId ? cardState.profilesById[activeId] : null;
    const displayProfile = activeProfile || cardState.profilesById[cardState.viewingAlbum];
    const packStatus = getLiveProfilePackStatus(displayProfile);

    loggedOutBox.classList.toggle('hidden', Boolean(activeProfile));
    loggedInBox.classList.toggle('hidden', !activeProfile);

    if (activeProfile) {
      const ownedCount = cardState.collections[activeId] ? cardState.collections[activeId].size : 0;
      const pct = Math.round((ownedCount / totalCatalog) * 100);
      document.getElementById('tcg-active-name').textContent = activeProfile.display_name;
      document.getElementById('tcg-active-summary').textContent =
        `${ownedCount} / ${totalCatalog} benzersiz kart (%${pct}) • ${activeProfile.total_packs_opened} paket açıldı`;
    }

    // Album tabs
    ['omerkus', 'cansukus'].forEach((pid) => {
      const tab = document.getElementById(`album-tab-${pid}`);
      const countEl = document.getElementById(`album-count-${pid}`);
      const youEl = document.getElementById(`album-you-${pid}`);
      const owned = cardState.collections[pid] ? cardState.collections[pid].size : 0;
      if (tab) {
        const isActive = cardState.viewingAlbum === pid;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
      }
      if (countEl) countEl.textContent = `${owned}/${totalCatalog}`;
      if (youEl) youEl.classList.toggle('hidden', activeId !== pid);
    });

    // Pack pips (5 slots, showing per-profile lucky 5% golden packs individually!)
    pipsWrap.innerHTML = '';
    for (let i = 0; i < packStatus.maxPacks; i++) {
      const pip = document.createElement('span');
      const isFull = i < packStatus.available;
      const slotType = packStatus.packQueue[i];
      const isGoldenPip = isFull && slotType === 'golden';
      pip.className = 'tcg-pack-pip' + (isFull ? ' is-full' : '') + (isGoldenPip ? ' is-golden' : '');
      pip.textContent = isGoldenPip ? '✦' : isFull ? '★' : '';
      if (slotType === 'golden') {
        pip.title = 'Şanslı %5 Altın Paket!';
      }
      pipsWrap.appendChild(pip);
    }

    packSide.classList.toggle('is-golden-next', Boolean(activeProfile && packStatus.nextIsGolden));

    if (!activeProfile) {
      timerText.textContent = 'Her 4 saatte 1 paket (%5 Altın şansı)';
      goldenPill.textContent = '';
      goldenPill.classList.add('hidden');
      goldenPill.classList.remove('is-ready');
      openBtn.disabled = false;
      openBtn.classList.remove('is-golden-btn');
      openBtnLabel.textContent = 'Paket Açmak İçin Giriş Yap';
    } else {
      if (packStatus.available >= packStatus.maxPacks) {
        timerText.textContent = `Paketler dolu (${packStatus.available}/${packStatus.maxPacks})`;
      } else {
        timerText.textContent = `Sonraki paket: ${formatCountdown(packStatus.secondsLeft)}`;
      }

      if (packStatus.nextIsGolden) {
        goldenPill.textContent = '✦ Şanslı %5 Altın Paket!';
        goldenPill.classList.remove('hidden');
        goldenPill.classList.add('is-ready');
      } else if (packStatus.luckyGoldenCount > 0) {
        goldenPill.textContent = `✦ Sırada ${packStatus.luckyGoldenCount} Şanslı Altın!`;
        goldenPill.classList.remove('hidden');
        goldenPill.classList.add('is-ready');
      } else {
        goldenPill.textContent = '';
        goldenPill.classList.add('hidden');
        goldenPill.classList.remove('is-ready');
      }

      if (cardState.isOpeningPack) {
        openBtn.disabled = true;
        openBtnLabel.textContent = 'Paket Açılıyor...';
      } else if (packStatus.available >= 1) {
        openBtn.disabled = false;
        openBtn.classList.toggle('is-golden-btn', packStatus.nextIsGolden);
        openBtnLabel.textContent = packStatus.nextIsGolden
          ? `✦ Altın Paket Aç (${packStatus.available})`
          : `Paket Aç (${packStatus.available}/${packStatus.maxPacks})`;
      } else {
        openBtn.disabled = true;
        openBtn.classList.remove('is-golden-btn');
        openBtnLabel.textContent = `Sonraki Paket: ${formatCountdown(packStatus.secondsLeft)}`;
      }
    }
  }

  function renderFilterBar(allMetas, ownedMap) {
    const bar = document.getElementById('cards-filter-bar');
    if (!bar) return;

    const totals = { all: allMetas.length, legendary: 0, epic: 0, rare: 0, common: 0 };
    const owned = { all: 0, legendary: 0, epic: 0, rare: 0, common: 0 };

    allMetas.forEach((m) => {
      totals[m.rarityKey] += 1;
      if (ownedMap.has(m.bird.id)) {
        owned.all += 1;
        owned[m.rarityKey] += 1;
      }
    });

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
        <span class="card-filter-count">${owned[item.key]}/${totals[item.key]}</span>
      `;
      btn.addEventListener('click', () => {
        cardState.filter = item.key;
        renderCardsGrid();
      });
      bar.appendChild(btn);
    });
  }

  function renderCardsGrid() {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;

    const allMetas = getAllCardMetas();
    const albumId = cardState.viewingAlbum;
    const ownedMap = cardState.collections[albumId] || new Map();
    const ownerName = (cardState.profilesById[albumId] && cardState.profilesById[albumId].display_name) || 'Kuşkito';

    renderFilterBar(allMetas, ownedMap);

    const sortLabel = document.getElementById('cards-sort-label');
    if (sortLabel) {
      sortLabel.textContent = cardState.sort === 'rarity' ? 'Nadirliğe Göre' : 'Numaraya Göre';
    }

    let list = cardState.filter === 'all'
      ? allMetas.slice()
      : allMetas.filter((m) => m.rarityKey === cardState.filter);

    if (cardState.ownedOnly) {
      list = list.filter((m) => ownedMap.has(m.bird.id));
    }

    if (cardState.sort === 'rarity') {
      list.sort((a, b) => {
        const aOwned = ownedMap.has(a.bird.id) ? 1 : 0;
        const bOwned = ownedMap.has(b.bird.id) ? 1 : 0;
        if (b.rarity.rank !== a.rarity.rank) return b.rarity.rank - a.rarity.rank;
        if (bOwned !== aOwned) return bOwned - aOwned;
        return a.index - b.index;
      });
    } else {
      list.sort((a, b) => a.index - b.index);
    }

    cardState.visibleOwnedIds = list.filter((m) => ownedMap.has(m.bird.id)).map((m) => m.bird.id);
    grid.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cards-empty';
      empty.textContent = cardState.ownedOnly
        ? `${ownerName} albümünde bu filtrede henüz açılmış kart yok. Paket açarak toplamaya başla!`
        : 'Gösterilecek kart bulunamadı.';
      grid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((meta) => {
      const ownedInfo = ownedMap.get(meta.bird.id);
      if (ownedInfo) {
        const cell = document.createElement('div');
        cell.className = 'poke-card-cell';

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
        cell.appendChild(slot);

        if (ownedInfo.quantity > 1) {
          const badge = document.createElement('span');
          badge.className = 'poke-card-qty-badge';
          badge.textContent = `×${ownedInfo.quantity}`;
          cell.appendChild(badge);
        }

        frag.appendChild(cell);
      } else {
        frag.appendChild(buildLockedCardElement(meta, ownerName));
      }
    });
    grid.appendChild(frag);
  }

  function renderAllTcgUI() {
    renderHeroAndPacks();
    renderCardsGrid();
    if (cardState.inspectBirdId) {
      renderInspectorOwnership();
    }
    if (window.KuskitoBattle && typeof window.KuskitoBattle.onTcgUpdated === 'function') {
      window.KuskitoBattle.onTcgUpdated();
    }
    if (window.KuskitoProfile && typeof window.KuskitoProfile.onTcgUpdated === 'function') {
      window.KuskitoProfile.onTcgUpdated();
    }
  }

  // ==================== Live Countdown Timer ====================

  function startPackCountdownTimer() {
    if (cardState.timerInterval) clearInterval(cardState.timerInterval);
    cardState.timerInterval = setInterval(() => {
      const cardsView = document.getElementById('view-cards');
      if (!cardsView || cardsView.classList.contains('hidden')) return;
      renderHeroAndPacks();

      // If active user's timer just rolled over, gently sync with server
      if (cardState.activeProfileId) {
        const p = cardState.profilesById[cardState.activeProfileId];
        if (p && p.packs_available < (p.max_packs || 5)) {
          const status = getLiveProfilePackStatus(p);
          if (status.available > p.packs_available && !cardState.isLoadingCloud) {
            syncCloudState(true);
          }
        }
      }
    }, 1000);
  }

  // ==================== PIN Login Modal ====================

  function openLoginModal(preselectProfileId) {
    const app = window.KuskitoApp;
    if (!app) return;

    cardState.loginSelectedProfile = preselectProfileId || cardState.activeProfileId || 'omerkus';
    updateLoginModalUI();

    const pinInput = document.getElementById('tcg-pin-input');
    const errEl = document.getElementById('tcg-pin-error');
    if (pinInput) pinInput.value = '';
    if (errEl) errEl.classList.add('hidden');

    app.openModal('modal-tcg-login');
    setTimeout(() => { if (pinInput) pinInput.focus(); }, 60);
  }

  function updateLoginModalUI() {
    ['omerkus', 'cansukus'].forEach((pid) => {
      const p = cardState.profilesById[pid];
      const btn = document.getElementById(`pick-profile-${pid}`);
      const st = document.getElementById(`login-state-${pid}`);
      if (btn) btn.classList.toggle('is-selected', cardState.loginSelectedProfile === pid);
      if (st) st.textContent = p && p.has_pin ? 'PIN ile gir' : 'İlk giriş • PIN seç';
    });

    const chosen = cardState.profilesById[cardState.loginSelectedProfile];
    const hasPin = Boolean(chosen && chosen.has_pin);
    document.getElementById('tcg-pin-label').textContent = hasPin
      ? `${chosen.display_name} — 4 Haneli PIN`
      : `${chosen.display_name} — Yeni 4 Haneli PIN Belirle`;
    document.getElementById('tcg-pin-help').textContent = hasPin
      ? 'Hesabına girmek için 4 haneli PIN kodunu yaz.'
      : 'İlk girişin! 4 rakamlı bir PIN belirle, sonraki girişlerde bunu kullanacaksın.';
    document.getElementById('btn-tcg-login-submit').textContent = hasPin ? 'Giriş Yap' : 'PIN Belirle ve Gir';

    const logoutBtn = document.getElementById('btn-tcg-logout');
    if (logoutBtn) logoutBtn.classList.toggle('hidden', !cardState.activeProfileId);
  }

  async function submitLoginForm(e) {
    e.preventDefault();
    const pinInput = document.getElementById('tcg-pin-input');
    const errEl = document.getElementById('tcg-pin-error');
    const submitBtn = document.getElementById('btn-tcg-login-submit');
    const pin = (pinInput.value || '').trim();

    if (!/^\d{4}$/.test(pin)) {
      errEl.textContent = 'Lütfen tam 4 rakam gir (örn. 1905).';
      errEl.classList.remove('hidden');
      return;
    }

    errEl.classList.add('hidden');
    submitBtn.disabled = true;

    try {
      const res = await callRpc('authenticate_profile', {
        p_profile_id: cardState.loginSelectedProfile,
        p_pin: pin
      });

      if (!res || !res.ok) {
        errEl.textContent = (res && res.error) || 'Giriş başarısız.';
        errEl.classList.remove('hidden');
        pinInput.select();
        return;
      }

      saveStoredSession(res.session_token);
      cardState.activeProfileId = res.profile_id;
      cardState.viewingAlbum = res.profile_id;
      cardState._albumManuallyPicked = false;

      if (window.KuskitoApp) {
        window.KuskitoApp.closeModal('modal-tcg-login');
        window.KuskitoApp.showToast(
          res.mode === 'created'
            ? `Hoş geldin ${res.display_name}! 3 hediye paketin hazır.`
            : `Tekrar hoş geldin ${res.display_name}!`
        );
      }

      await syncCloudState(true);
    } catch {
      errEl.textContent = 'Sunucuya bağlanılamadı. İnternetini kontrol edip tekrar dene.';
      errEl.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
    }
  }

  async function handleLogout() {
    const token = cardState.sessionToken;
    saveStoredSession(null);
    cardState.activeProfileId = null;
    if (window.KuskitoApp) {
      window.KuskitoApp.closeModal('modal-tcg-login');
      window.KuskitoApp.showToast('Çıkış yapıldı');
    }
    renderAllTcgUI();
    if (token) {
      try { await callRpc('logout_session', { p_session_token: token }); } catch {}
    }
  }

  // ==================== Server-Authoritative Booster Pack Opening ====================

  async function triggerOpenPack() {
    const app = window.KuskitoApp;
    if (!app) return;

    if (!cardState.activeProfileId || !cardState.sessionToken) {
      openLoginModal(cardState.viewingAlbum);
      return;
    }

    if (cardState.isOpeningPack) return;
    cardState.isOpeningPack = true;
    renderHeroAndPacks();

    try {
      const res = await callRpc('open_pack', {
        p_session_token: cardState.sessionToken
      });

      if (!res || !res.ok) {
        app.showToast((res && res.error) || 'Paket açılamadı');
        await syncCloudState(true);
        return;
      }

      const allMetas = getAllCardMetas();
      const metaMap = new Map(allMetas.map((m) => [m.bird.id, m]));

      cardState.packType = res.pack_type || 'standard';
      cardState.packCards = (res.cards || [])
        .map((c) => ({
          meta: metaMap.get(c.bird_id),
          isNew: Boolean(c.is_new),
          quantity: c.quantity || 1,
          revealed: false
        }))
        .filter((entry) => Boolean(entry.meta));

      // Update local profile + collection state immediately before full sync
      const p = cardState.profilesById[cardState.activeProfileId];
      if (p) {
        p.packs_available = res.packs_available;
        p.pack_queue = Array.isArray(res.pack_queue) ? res.pack_queue : [];
        p.lucky_golden_count = p.pack_queue.filter((t) => t === 'golden').length;
        p.seconds_until_next_pack = res.seconds_until_next_pack;
        p.total_packs_opened = res.total_packs_opened;
        p.next_is_golden = res.next_is_golden;
      }
      cardState.syncedAtMs = Date.now();

      const colMap = cardState.collections[cardState.activeProfileId];
      if (colMap) {
        (res.cards || []).forEach((c) => {
          const prev = colMap.get(c.bird_id);
          const qty = Math.max(prev ? prev.quantity : 0, c.quantity || 1);
          colMap.set(c.bird_id, {
            quantity: qty,
            first_obtained_at: (prev && prev.first_obtained_at) || new Date().toISOString()
          });
        });
      }

      cardState.viewingAlbum = cardState.activeProfileId;
      cardState.packIsDemo = false;
      renderAllTcgUI();
      startBoosterPackFlow();
      app.openModal('modal-pack-open');
    } catch {
      app.showToast('Paket açılırken bağlantı hatası oluştu');
    } finally {
      cardState.isOpeningPack = false;
      renderHeroAndPacks();
    }
  }

  function startBoosterPackFlow() {
    cardState.packPhase = 'sealed';
    cardState.packStackIndex = 0;
    cardState.packTopFlipped = false;
    cardState.packAnimLock = false;

    const modalCard = document.getElementById('pack-modal-card');
    const titleEl = document.getElementById('pack-modal-title');
    const subEl = document.getElementById('pack-subtitle');
    const seriesTag = document.getElementById('booster-series-tag');
    const packNameEl = document.getElementById('booster-pack-name');
    const pouch = document.getElementById('booster-pouch');
    const pouchSparks = document.getElementById('booster-sparks');

    const isGolden = cardState.packType === 'golden';
    if (modalCard) modalCard.classList.toggle('is-golden-pack', isGolden);
    if (titleEl) {
      titleEl.textContent = isGolden
        ? '✦ Şanslı %5 Altın Kuşkito Paketi!'
        : 'Kuşkito Paketi (5 Kart)';
    }
    if (subEl) subEl.textContent = 'Paketi yırtıp 5 kartı üst üste desteden tek tek aç!';
    if (seriesTag) seriesTag.textContent = isGolden ? '✦ ALTIN SERİ ✦' : 'KUŞKİTO TCG';
    if (packNameEl) packNameEl.textContent = isGolden ? 'ALTIN PAKET' : 'STANDART PAKET';
    if (pouch) pouch.classList.remove('is-tearing');
    if (pouchSparks) pouchSparks.innerHTML = '';

    updatePackFooter();
    showPackPhase('sealed');
  }

  function updatePackFooter() {
    const remainingNote = document.getElementById('pack-remaining-note');
    const newPackBtn = document.getElementById('btn-pack-new');
    const skipBtn = document.getElementById('btn-pack-reveal-all');

    if (skipBtn) {
      skipBtn.classList.toggle('hidden', cardState.packPhase === 'summary');
      skipBtn.textContent = cardState.packPhase === 'sealed' ? 'Hemen Aç' : 'Tümünü Geç';
    }

    if (cardState.packIsDemo) {
      if (remainingNote) remainingNote.textContent = 'Önizleme paketi (hesaba işlenmez)';
      if (newPackBtn) {
        newPackBtn.disabled = false;
        newPackBtn.textContent = 'Tekrar Dene';
      }
      return;
    }

    const activeProfile = cardState.activeProfileId ? cardState.profilesById[cardState.activeProfileId] : null;
    const packStatus = getLiveProfilePackStatus(activeProfile);
    if (remainingNote) {
      remainingNote.textContent = packStatus.available >= 1
        ? `Kalan paket hakkı: ${packStatus.available}/${packStatus.maxPacks}`
        : `Sonraki pakete: ${formatCountdown(packStatus.secondsLeft)}`;
    }
    if (newPackBtn) {
      newPackBtn.disabled = packStatus.available < 1;
      newPackBtn.textContent = packStatus.available >= 1
        ? (packStatus.nextIsGolden ? '✦ Altın Paket Aç' : `Bir Paket Daha Aç (${packStatus.available})`)
        : 'Paket Hakkı Bitti';
    }
  }

  function showPackPhase(phase) {
    cardState.packPhase = phase;
    document.getElementById('pack-sealed-stage').classList.toggle('hidden', phase !== 'sealed');
    document.getElementById('pack-stack-stage').classList.toggle('hidden', phase !== 'stack');
    document.getElementById('pack-summary-stage').classList.toggle('hidden', phase !== 'summary');
    const bodyEl = document.querySelector('#modal-pack-open .pack-body');
    if (bodyEl) {
      bodyEl.classList.toggle('is-summary-phase', phase === 'summary');
      bodyEl.scrollTop = 0;
    }
    updatePackFooter();
  }

  function spawnPouchTearSparks() {
    const wrap = document.getElementById('booster-sparks');
    if (!wrap) return;
    wrap.innerHTML = '';
    const isGolden = cardState.packType === 'golden';
    const colors = isGolden ? ['#fef08a', '#facc15', '#ffffff'] : ['#93c5fd', '#60a5fa', '#ffffff'];
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement('span');
      sp.className = 'epic-spark';
      const dx = (Math.random() - 0.5) * 210;
      const dy = -40 - Math.random() * 110;
      sp.style.setProperty('--dx', `${dx.toFixed(0)}px`);
      sp.style.setProperty('--dy', `${dy.toFixed(0)}px`);
      sp.style.setProperty('--sz', `${(6 + Math.random() * 6).toFixed(1)}px`);
      sp.style.setProperty('--dur', `${(0.45 + Math.random() * 0.35).toFixed(2)}s`);
      sp.style.setProperty('--delay', `${(Math.random() * 0.08).toFixed(2)}s`);
      sp.style.setProperty('--col', colors[i % colors.length]);
      wrap.appendChild(sp);
    }
  }

  function tearOpenBoosterPouch() {
    if (cardState.packPhase !== 'sealed' || cardState.packAnimLock) return;
    const pouch = document.getElementById('booster-pouch');
    if (!pouch) return;

    cardState.packAnimLock = true;
    spawnPouchTearSparks();
    pouch.classList.add('is-tearing');

    setTimeout(() => {
      cardState.packAnimLock = false;
      enterPackStackStage();
    }, 560);
  }

  function enterPackStackStage() {
    cardState.packStackIndex = 0;
    cardState.packTopFlipped = false;
    cardState.packAnimLock = true;
    showPackPhase('stack');
    buildPackStackDeck();
    renderPackOpenedTray();
    updateStackStatusUI();
    // Brief guard so mobile ghost-tap after ripping the pouch can never accidentally flip Card 1
    setTimeout(() => { cardState.packAnimLock = false; }, 240);
  }

  function buildPackStackDeck() {
    const deck = document.getElementById('pack-stack-deck');
    if (!deck) return;
    deck.innerHTML = '';

    // Build all 5 stacked cards face-down + explicitly unrevealed so front NEVER bleeds through on iOS Safari!
    cardState.packCards.forEach((entry, idx) => {
      const item = document.createElement('div');
      item.className = 'pack-stack-item';
      item.dataset.stackIdx = String(idx);
      item.dataset.depth = String(idx - cardState.packStackIndex);

      const slot = buildCardElement(entry.meta, { flipped: true, eager: true });
      slot.classList.add('is-unrevealed');
      item.appendChild(slot);
      deck.appendChild(item);
    });
  }

  function renderPackOpenedTray() {
    const tray = document.getElementById('pack-opened-tray');
    if (!tray) return;
    tray.innerHTML = '';

    cardState.packCards.forEach((entry, idx) => {
      const cell = document.createElement('div');
      cell.className = 'pack-tray-slot';
      if (idx < cardState.packStackIndex) {
        cell.classList.add('is-filled');
        cell.dataset.rarity = entry.meta.rarityKey;
        const img = document.createElement('img');
        img.src = entry.meta.bird.src;
        img.alt = entry.meta.bird.name;
        cell.appendChild(img);
      } else if (idx === cardState.packStackIndex) {
        cell.classList.add('is-current');
        cell.textContent = String(idx + 1);
      } else {
        cell.textContent = String(idx + 1);
      }
      tray.appendChild(cell);
    });
  }

  function updateStackStatusUI() {
    const counter = document.getElementById('pack-stack-counter');
    const tag = document.getElementById('pack-stack-tag');
    const epicCallout = document.getElementById('pack-epic-callout');
    const hint = document.getElementById('pack-stack-hint');
    const subEl = document.getElementById('pack-subtitle');

    const total = cardState.packCards.length;
    const idx = cardState.packStackIndex;
    const entry = cardState.packCards[idx];
    const isFinal = idx === total - 1;

    if (counter) {
      counter.textContent = isFinal ? `Kart ${idx + 1} / ${total} • Son Kart!` : `Kart ${idx + 1} / ${total}`;
      counter.classList.toggle('is-final-card', isFinal);
    }

    if (tag) {
      if (cardState.packTopFlipped && entry) {
        tag.className = 'pack-reveal-tag is-shown ' + (entry.isNew ? 'is-new' : 'is-dupe');
        tag.textContent = entry.isNew ? 'YENİ!' : `×${entry.quantity}`;
      } else {
        tag.className = 'pack-reveal-tag';
      }
    }

    if (epicCallout) {
      const showEpic = cardState.packTopFlipped && entry && entry.meta.rarityKey === 'epic';
      epicCallout.classList.toggle('hidden', !showEpic);
    }

    if (hint) {
      if (!cardState.packTopFlipped) {
        hint.textContent = isFinal ? 'Son kartı açmak için dokun!' : 'Kartı açmak için dokun';
      } else {
        hint.textContent = isFinal ? 'Özeti görmek için dokun veya kaydır →' : 'Sonraki kart için dokun veya kaydır →';
      }
    }

    if (subEl) {
      subEl.textContent = !cardState.packTopFlipped
        ? 'Destenin en üstündeki karta dokunup çevir!'
        : 'Kartı beğendin mi? Dokun veya kaydır, sıradaki kart gelsin!';
    }
  }

  function triggerEpicMiniEffect(itemEl) {
    const ring = document.getElementById('epic-burst-ring');
    const sparksWrap = document.getElementById('epic-sparks');

    if (itemEl) {
      itemEl.classList.remove('is-epic-pop');
      void itemEl.offsetWidth;
      itemEl.classList.add('is-epic-pop');
    }

    if (ring) {
      ring.classList.remove('is-firing');
      void ring.offsetWidth;
      ring.classList.add('is-firing');
    }

    if (sparksWrap) {
      sparksWrap.innerHTML = '';
      const colors = ['#c084fc', '#38bdf8', '#f472b6', '#a78bfa', '#ffffff'];
      const count = 18;
      for (let i = 0; i < count; i++) {
        const sp = document.createElement('span');
        sp.className = 'epic-spark';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const dist = 95 + Math.random() * 95;
        sp.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        sp.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
        sp.style.setProperty('--sz', `${(7 + Math.random() * 7).toFixed(1)}px`);
        sp.style.setProperty('--dur', `${(0.58 + Math.random() * 0.34).toFixed(2)}s`);
        sp.style.setProperty('--delay', `${(Math.random() * 0.08).toFixed(2)}s`);
        sp.style.setProperty('--col', colors[i % colors.length]);
        sparksWrap.appendChild(sp);
      }
    }
  }

  function flipTopStackCard() {
    if (cardState.packPhase !== 'stack' || cardState.packTopFlipped || cardState.packAnimLock) return;
    const idx = cardState.packStackIndex;
    const entry = cardState.packCards[idx];
    if (!entry) return;

    const topItem = document.querySelector(`.pack-stack-item[data-stack-idx="${idx}"]`);
    const topSlot = topItem && topItem.querySelector('.poke-card-slot');
    if (!topItem || !topSlot) return;

    cardState.packTopFlipped = true;
    entry.revealed = true;
    topSlot.classList.remove('is-unrevealed');
    void topSlot.offsetWidth;
    topSlot.classList.remove('is-flipped');
    attachGridTilt(topSlot);
    updateStackStatusUI();

    if (entry.meta.rarityKey === 'legendary') {
      // Exact click on the Legendary card triggers the grand full-screen 3-spin ceremony!
      triggerLegendaryReveal(entry);
    } else if (entry.meta.rarityKey === 'epic') {
      // Crisp, punchy Epik Holo mini-animation right on top of the stack!
      triggerEpicMiniEffect(topItem);
    }
  }

  function flickTopStackCard(direction = 'right') {
    if (cardState.packPhase !== 'stack' || !cardState.packTopFlipped || cardState.packAnimLock) return;
    const idx = cardState.packStackIndex;
    const topItem = document.querySelector(`.pack-stack-item[data-stack-idx="${idx}"]`);
    if (!topItem) return;

    cardState.packAnimLock = true;
    topItem.classList.add(direction === 'left' ? 'is-flicking-left' : 'is-flicking-right');

    const epicCallout = document.getElementById('pack-epic-callout');
    if (epicCallout) epicCallout.classList.add('hidden');
    const tag = document.getElementById('pack-stack-tag');
    if (tag) tag.className = 'pack-reveal-tag';

    setTimeout(() => {
      topItem.remove();
      cardState.packStackIndex += 1;
      cardState.packTopFlipped = false;
      cardState.packAnimLock = false;

      if (cardState.packStackIndex >= cardState.packCards.length) {
        enterPackSummaryStage();
        return;
      }

      // Smoothly glide remaining stacked cards up by 1 depth level!
      document.querySelectorAll('#pack-stack-deck .pack-stack-item').forEach((el) => {
        const i = Number(el.dataset.stackIdx);
        el.dataset.depth = String(i - cardState.packStackIndex);
      });

      renderPackOpenedTray();
      updateStackStatusUI();
    }, 310);
  }

  function enterPackSummaryStage() {
    cardState.packCards.forEach((c) => { c.revealed = true; });
    showPackPhase('summary');

    const subEl = document.getElementById('pack-subtitle');
    if (subEl) subEl.textContent = 'Paketten çıkan 5 kartın özeti — 3D incelemek için bir karta tıkla!';

    const row = document.getElementById('pack-cards-row');
    if (!row) return;
    row.innerHTML = '';

    cardState.packCards.forEach((entry) => {
      const wrap = document.createElement('div');
      wrap.className = 'pack-card-wrap';

      const tag = document.createElement('span');
      tag.className = 'pack-reveal-tag is-shown ' + (entry.isNew ? 'is-new' : 'is-dupe');
      tag.textContent = entry.isNew ? 'YENİ!' : `×${entry.quantity}`;

      const slot = buildCardElement(entry.meta, { flipped: false, eager: true });
      attachGridTilt(slot);
      slot.addEventListener('click', () => {
        if (window.KuskitoApp) window.KuskitoApp.closeModal('modal-pack-open');
        openInspector(entry.meta.bird.id);
      });

      wrap.appendChild(tag);
      wrap.appendChild(slot);
      row.appendChild(wrap);
    });
  }

  function revealAllPackCards() {
    if (cardState.packPhase === 'summary') return;
    cardState.packAnimLock = false;
    enterPackSummaryStage();
  }

  function setupPackGestures() {
    const pouch = document.getElementById('booster-pouch');
    if (pouch) {
      let startX = null;
      pouch.addEventListener('pointerdown', (e) => { startX = e.clientX; });
      pouch.addEventListener('pointermove', (e) => {
        if (startX === null) return;
        if (Math.abs(e.clientX - startX) > 36) {
          startX = null;
          tearOpenBoosterPouch();
        }
      });
      pouch.addEventListener('pointerup', () => {
        if (startX !== null) {
          startX = null;
          tearOpenBoosterPouch();
        }
      });
      pouch.addEventListener('pointercancel', () => { startX = null; });
      pouch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tearOpenBoosterPouch();
        }
      });
    }

    const arena = document.getElementById('pack-stack-arena');
    if (arena) {
      let downX = null;
      let downY = null;
      arena.addEventListener('pointerdown', (e) => {
        downX = e.clientX;
        downY = e.clientY;
      });
      arena.addEventListener('pointerup', (e) => {
        if (downX === null) return;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        downX = null;
        downY = null;

        if (!cardState.packTopFlipped) {
          if (Math.hypot(dx, dy) < 60) {
            flipTopStackCard();
          }
        } else {
          if (Math.abs(dx) >= 42) {
            flickTopStackCard(dx < 0 ? 'left' : 'right');
          } else if (Math.hypot(dx, dy) < 30) {
            flickTopStackCard('right');
          }
        }
      });
      arena.addEventListener('pointercancel', () => { downX = null; downY = null; });
    }
  }

  // ==================== Cinematic Legendary Spin-In Reveal ====================

  function spawnLegendaryParticles() {
    const container = document.getElementById('legendary-particles');
    if (!container) return;
    container.innerHTML = '';

    const count = 34;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      const isStar = i % 3 === 0;
      spark.className = 'legendary-spark' + (isStar ? ' is-star' : '');
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const dist = 115 + Math.random() * 225;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const size = isStar ? (10 + Math.random() * 10) : (5 + Math.random() * 7);
      const dur = 1.05 + Math.random() * 0.85;
      const delay = (i % 2 === 0 ? 0.05 : 0.95) + Math.random() * 0.25;

      spark.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      spark.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      spark.style.setProperty('--sz', `${size.toFixed(1)}px`);
      spark.style.setProperty('--dur', `${dur.toFixed(2)}s`);
      spark.style.setProperty('--delay', `${delay.toFixed(2)}s`);
      frag.appendChild(spark);
    }
    container.appendChild(frag);
  }

  function triggerLegendaryReveal(entry) {
    const overlay = document.getElementById('legendary-reveal-overlay');
    const actor = document.getElementById('legendary-spin-actor');
    const nameEl = document.getElementById('legendary-bird-name');
    const badgeEl = document.getElementById('legendary-reveal-badge');
    if (!overlay || !actor || !entry || !entry.meta) return;

    cardState.legendaryBirdId = entry.meta.bird.id;
    cardState.legendaryTilt = { tx: 0, ty: 0, cx: 0, cy: 0, mx: 50, my: 50, o: 0.85, dragging: false };

    if (nameEl) nameEl.textContent = entry.meta.bird.name;
    if (badgeEl) {
      if (entry.isNew) {
        badgeEl.textContent = 'YENİ!';
        badgeEl.classList.remove('hidden');
      } else {
        badgeEl.textContent = `×${entry.quantity || 1}`;
        badgeEl.classList.remove('hidden');
      }
    }

    actor.innerHTML = '';
    const cardSlot = buildCardElement(entry.meta, { flipped: false, eager: true });
    actor.appendChild(cardSlot);

    spawnLegendaryParticles();

    // Restart CSS keyframe choreography cleanly
    overlay.classList.remove('hidden', 'is-animating');
    void overlay.offsetWidth;
    overlay.classList.add('is-animating');
    document.body.classList.add('modal-open');

    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
      try { navigator.vibrate([24, 40, 60]); } catch {}
    }

    startLegendaryTiltLoop();
  }

  function closeLegendaryReveal() {
    const overlay = document.getElementById('legendary-reveal-overlay');
    if (overlay) {
      overlay.classList.add('hidden');
      overlay.classList.remove('is-animating');
    }
    if (cardState.legendaryRaf) {
      cancelAnimationFrame(cardState.legendaryRaf);
      cardState.legendaryRaf = null;
    }
    const anyModalOpen = document.querySelector('.modal-backdrop:not(.hidden)');
    if (!anyModalOpen) document.body.classList.remove('modal-open');
  }

  function startLegendaryTiltLoop() {
    if (cardState.legendaryRaf) cancelAnimationFrame(cardState.legendaryRaf);

    const tick = (now) => {
      const overlay = document.getElementById('legendary-reveal-overlay');
      if (!overlay || overlay.classList.contains('hidden')) {
        cardState.legendaryRaf = null;
        return;
      }

      const slot = document.querySelector('#legendary-spin-actor .poke-card-slot');
      if (slot) {
        const t = cardState.legendaryTilt;
        // Subtle living holo shimmer when idle after landing
        if (!t.dragging && t.tx === 0 && t.ty === 0) {
          const wave = now * 0.0022;
          t.mx = 50 + Math.sin(wave) * 28;
          t.my = 50 + Math.cos(wave * 0.8) * 22;
          t.o = 0.85;
        }
        const ease = 0.14;
        t.cx += (t.tx - t.cx) * ease;
        t.cy += (t.ty - t.cy) * ease;
        setTiltVars(slot, t.cx, t.cy, t.mx, t.my, t.o, 1);
      }

      cardState.legendaryRaf = requestAnimationFrame(tick);
    };

    cardState.legendaryRaf = requestAnimationFrame(tick);
  }

  function setupLegendaryRevealPointer() {
    const stage = document.getElementById('legendary-spin-stage');
    if (!stage) return;

    const applyPointer = (clientX, clientY) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, (clientX - (rect.left + rect.width / 2)) / (rect.width * 0.6)));
      const ny = Math.max(-1, Math.min(1, (clientY - (rect.top + rect.height / 2)) / (rect.height * 0.6)));
      cardState.legendaryTilt.ty = nx * 22;
      cardState.legendaryTilt.tx = -ny * 18;
      cardState.legendaryTilt.mx = 50 + nx * 42;
      cardState.legendaryTilt.my = 50 + ny * 42;
      cardState.legendaryTilt.o = 1;
    };

    stage.addEventListener('pointerdown', (e) => {
      cardState.legendaryTilt.dragging = true;
      applyPointer(e.clientX, e.clientY);
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && !cardState.legendaryTilt.dragging) return;
      applyPointer(e.clientX, e.clientY);
    });
    const reset = () => {
      cardState.legendaryTilt.dragging = false;
      cardState.legendaryTilt.tx = 0;
      cardState.legendaryTilt.ty = 0;
    };
    stage.addEventListener('pointerup', reset);
    stage.addEventListener('pointerleave', reset);
    stage.addEventListener('pointercancel', reset);
  }

  // ==================== 3D Card Inspector (Read-Only Fixed Rarity) ====================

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

  function renderInspectorOwnership() {
    if (!cardState.inspectBirdId) return;
    ['omerkus', 'cansukus'].forEach((pid) => {
      const chip = document.getElementById(`inspect-owner-${pid}`);
      const qtyEl = document.getElementById(`inspect-qty-${pid}`);
      const info = cardState.collections[pid] && cardState.collections[pid].get(cardState.inspectBirdId);
      if (chip) chip.classList.toggle('is-owned', Boolean(info));
      if (qtyEl) qtyEl.textContent = info ? `×${info.quantity}` : 'Yok';
    });
  }

  function renderInspectorCard() {
    const allMetas = getAllCardMetas();
    const meta = allMetas.find((m) => m.bird.id === cardState.inspectBirdId);
    if (!meta) return;

    const navList = cardState.visibleOwnedIds.includes(meta.bird.id)
      ? cardState.visibleOwnedIds
      : [meta.bird.id];
    const navPos = navList.indexOf(meta.bird.id);

    document.getElementById('inspect-card-title').textContent = meta.bird.name;
    document.getElementById('inspect-card-index').textContent = `${navPos + 1} / ${navList.length}`;

    const pill = document.getElementById('inspect-rarity-pill');
    pill.textContent = `${meta.rarity.symbol} ${meta.rarity.label}`;
    pill.dataset.rarity = meta.rarityKey;

    const stageRow = document.querySelector('#modal-card-inspect .inspect-stage-row');
    if (stageRow) stageRow.dataset.rarity = meta.rarityKey;

    const autoBtn = document.getElementById('btn-inspect-auto');
    if (autoBtn) autoBtn.classList.toggle('is-active', cardState.inspectAuto);

    renderInspectorOwnership();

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
    const navList = cardState.visibleOwnedIds;
    if (!navList || navList.length < 2) return;
    const idx = navList.indexOf(cardState.inspectBirdId);
    if (idx === -1) return;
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

      const nx = Math.max(-1, Math.min(1, (clientX - (rect.left + rect.width / 2)) / (rect.width * 0.65)));
      const ny = Math.max(-1, Math.min(1, (clientY - (rect.top + rect.height / 2)) / (rect.height * 0.65)));

      cardState.tilt.ty = nx * 24;
      cardState.tilt.tx = -ny * 20;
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

  // ==================== Event Wiring ====================

  function wireCardEvents() {
    // Quick login buttons on hero
    document.querySelectorAll('[data-login-profile]').forEach((btn) => {
      btn.addEventListener('click', () => openLoginModal(btn.dataset.loginProfile));
    });

    document.getElementById('btn-tcg-switch-account').addEventListener('click', () => {
      openLoginModal(cardState.activeProfileId || 'omerkus');
    });

    document.getElementById('btn-tcg-odds').addEventListener('click', () => {
      if (window.KuskitoApp) window.KuskitoApp.openModal('modal-tcg-odds');
    });

    document.getElementById('btn-open-pack').addEventListener('click', triggerOpenPack);

    // Album tabs (Ömerkuş vs Cansukuş)
    document.querySelectorAll('.album-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        cardState.viewingAlbum = tab.dataset.album;
        cardState._albumManuallyPicked = true;
        renderAllTcgUI();
        syncCloudState(true);
      });
    });

    document.getElementById('chk-cards-owned-only').addEventListener('change', (e) => {
      cardState.ownedOnly = e.target.checked;
      renderCardsGrid();
    });

    document.getElementById('btn-cards-sort').addEventListener('click', () => {
      cardState.sort = cardState.sort === 'rarity' ? 'number' : 'rarity';
      renderCardsGrid();
    });

    document.getElementById('btn-tcg-refresh').addEventListener('click', () => syncCloudState(false));

    // Login modal profile picker & form
    document.querySelectorAll('[data-pick-profile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cardState.loginSelectedProfile = btn.dataset.pickProfile;
        updateLoginModalUI();
        const errEl = document.getElementById('tcg-pin-error');
        if (errEl) errEl.classList.add('hidden');
        const pinInput = document.getElementById('tcg-pin-input');
        if (pinInput) {
          pinInput.value = '';
          pinInput.focus();
        }
      });
    });

    document.getElementById('tcg-login-form').addEventListener('submit', submitLoginForm);
    document.getElementById('btn-tcg-logout').addEventListener('click', handleLogout);

    // Numeric-only PIN cleanup
    const pinInput = document.getElementById('tcg-pin-input');
    pinInput.addEventListener('input', () => {
      pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 4);
    });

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

    // Booster Pack modal buttons
    document.getElementById('btn-pack-reveal-all').addEventListener('click', revealAllPackCards);
    document.getElementById('btn-pack-new').addEventListener('click', () => {
      if (cardState.packIsDemo) {
        window.KuskitoCards.previewPack();
      } else {
        triggerOpenPack();
      }
    });
    setupPackGestures();

    // Legendary Reveal overlay buttons
    document.getElementById('btn-legendary-back').addEventListener('click', closeLegendaryReveal);
    document.getElementById('btn-legendary-inspect').addEventListener('click', () => {
      const birdId = cardState.legendaryBirdId;
      closeLegendaryReveal();
      if (window.KuskitoApp) window.KuskitoApp.closeModal('modal-pack-open');
      if (birdId) openInspector(birdId);
    });
    document.getElementById('legendary-reveal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'legendary-reveal-overlay') closeLegendaryReveal();
    });

    setupInspectorStagePointer();
    setupLegendaryRevealPointer();

    // Keyboard support while Legendary overlay or 3D Inspector is open
    document.addEventListener('keydown', (e) => {
      const legOverlay = document.getElementById('legendary-reveal-overlay');
      if (legOverlay && !legOverlay.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeLegendaryReveal();
        }
        return;
      }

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
    loadStoredSession();
    wireCardEvents();
    renderAllTcgUI();
    startPackCountdownTimer();
    syncCloudState(true).then(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const demo = params.get('demo');
        if (demo === 'legendary') {
          window.KuskitoCards.previewLegendaryReveal();
        } else if (demo === 'pack' || demo === 'golden') {
          window.KuskitoCards.previewPack(demo === 'golden' ? 'golden' : 'standard');
        }
      } catch {}
    });
  }

  window.KuskitoCards = {
    refresh() {
      renderAllTcgUI();
      if (window.KuskitoApp && window.KuskitoApp.getView() === 'cards') {
        syncCloudState(true);
      }
    },
    getSupabaseConfig() {
      return { url: SUPABASE_URL, key: SUPABASE_PUBLISHABLE_KEY };
    },
    getSessionToken() {
      return cardState.sessionToken;
    },
    getActiveProfileId() {
      return cardState.activeProfileId;
    },
    getProfiles() {
      return { ...cardState.profilesById };
    },
    getOwnedMap(profileId) {
      return cardState.collections[profileId] || new Map();
    },
    getAllCardMetas() {
      return getAllCardMetas();
    },
    getCardMetaById(birdId) {
      const all = getAllCardMetas();
      return all.find((m) => m.bird.id === birdId) || null;
    },
    getTypes() {
      return TYPES.slice();
    },
    buildCardElement(meta, options) {
      return buildCardElement(meta, options);
    },
    attachGridTilt(slot) {
      return attachGridTilt(slot);
    },
    openInspector(birdId) {
      return openInspector(birdId);
    },
    openLoginModal(profileId) {
      openLoginModal(profileId);
    },
    syncCloud(silent = true) {
      return syncCloudState(silent);
    },
    previewLegendaryReveal(birdId) {
      const allMetas = getAllCardMetas();
      const meta = (birdId && allMetas.find((m) => m.bird.id === birdId))
        || allMetas.find((m) => m.rarityKey === 'legendary')
        || allMetas[0];
      if (meta) {
        triggerLegendaryReveal({ meta, isNew: true, quantity: 1, revealed: true });
      }
    },
    previewPack(packType = 'standard') {
      const app = window.KuskitoApp;
      if (!app) return;
      const allMetas = getAllCardMetas();
      const pick = (r, skip = 0) => allMetas.filter((m) => m.rarityKey === r)[skip] || allMetas[0];
      cardState.packType = packType;
      cardState.packIsDemo = true;
      cardState.packCards = [
        { meta: pick('common', 0), isNew: true, quantity: 1, revealed: false },
        { meta: pick('rare', 0), isNew: true, quantity: 1, revealed: false },
        { meta: pick('epic', 13), isNew: true, quantity: 1, revealed: false }, // Kuş #60 Epik Holo!
        { meta: pick('common', 1), isNew: false, quantity: 2, revealed: false },
        { meta: pick('legendary', 0), isNew: true, quantity: 1, revealed: false }
      ];
      startBoosterPackFlow();
      app.openModal('modal-pack-open');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCards);
  } else {
    initCards();
  }
})();
