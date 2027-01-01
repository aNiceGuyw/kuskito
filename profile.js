/* ==========================================================================
   Kuşkito Profil Sayfası — Ömerkuş & Cansukuş 3D Favori 3 Kart Vitrini
   ========================================================================== */

(function () {
  'use strict';

  const BIRD_SVG = `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 7h.01" />
    <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
    <path d="m20 7 2 .5-2 .5" />
    <path d="M10 18v3" />
    <path d="M14 17.75V21" />
    <path d="M7 18a6 6 0 0 0 3.84-10.61" />
  </svg>`;

  const profileState = {
    viewingId: 'omerkus',
    manuallyPicked: false,
    overview: null,
    isLoading: false,
    isDemo: false,

    // Showcase editor modal draft
    draftCards: [],
    draftBio: '',
    pickerFilter: 'all',
    isSaving: false
  };

  function getCards() { return window.KuskitoCards || null; }
  function getApp() { return window.KuskitoApp || null; }
  function toast(msg) {
    const app = getApp();
    if (app && app.showToast) app.showToast(msg);
  }

  async function callProfileRpc(fnName, params = {}) {
    const cards = getCards();
    if (!cards) throw new Error('Kart modülü hazır değil');
    const cfg = cards.getSupabaseConfig();
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: cfg.key },
      body: JSON.stringify(params)
    });
    if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`);
    return res.json();
  }

  async function fetchProfileOverview(silent = true) {
    if (profileState.isDemo) {
      renderAllProfileUI();
      return;
    }
    if (profileState.isLoading) return;
    profileState.isLoading = true;

    try {
      const cards = getCards();
      const token = cards ? cards.getSessionToken() : null;
      const data = await callProfileRpc('get_profile_overview', { p_session_token: token });
      if (profileState.isDemo) return;
      profileState.overview = data;

      if (data.active_profile_id && !profileState.manuallyPicked) {
        profileState.viewingId = data.active_profile_id;
      }

      renderAllProfileUI();
      if (!silent) toast('Profil güncellendi');
    } catch {
      if (!silent) toast('Profil sunucusuna bağlanılamadı');
      renderAllProfileUI();
    } finally {
      profileState.isLoading = false;
    }
  }

  function getCurrentProfileData() {
    const list = (profileState.overview && profileState.overview.profiles) || [];
    const found = list.find((p) => p.id === profileState.viewingId);
    if (found) return found;

    return {
      id: profileState.viewingId,
      display_name: profileState.viewingId === 'cansukus' ? 'Cansukuş' : 'Ömerkuş',
      bio: '',
      showcase_card_ids: [],
      total_packs_opened: 0,
      collection_stats: {
        unique_cards: 0,
        total_cards: 0,
        by_rarity: { legendary: 0, epic: 0, rare: 0, common: 0 },
        recent_cards: []
      },
      battle_stats: { wins: 0, losses: 0, draws: 0, total_live: 0, saved_deck: null }
    };
  }

  function computeRankTitle(prof, totals) {
    const col = prof.collection_stats || {};
    const bat = prof.battle_stats || {};
    const unique = col.unique_cards || 0;
    const legs = (col.by_rarity && col.by_rarity.legendary) || 0;
    const wins = bat.wins || 0;
    const totalCat = (totals && totals.total) || 60;

    if (unique >= totalCat) return { label: '👑 Mutlak Kuşkito Ustası', gold: true };
    if (legs >= 3) return { label: '✦ Efsane Koleksiyoncu', gold: true };
    if (wins >= 5) return { label: '⚔ Arena Şampiyonu', gold: true };
    if (legs >= 1) return { label: '★ Efsane Avcısı', gold: true };
    if (unique >= 25) return { label: '◆ Usta Koleksiyoncu', gold: false };
    if (wins >= 1) return { label: '⚔ Kuşkito Savaşçısı', gold: false };
    if ((prof.total_packs_opened || 0) >= 1) return { label: '● Kuş Kaşifi', gold: false };
    return { label: '● Yeni Koleksiyoncu', gold: false };
  }

  // ==================== Rendering ====================

  function renderAllProfileUI() {
    const cards = getCards();
    const activeId = profileState.isDemo ? 'omerkus' : (cards ? cards.getActiveProfileId() : null);
    const prof = getCurrentProfileData();
    const totals = (profileState.overview && profileState.overview.catalog_totals) || {
      total: 60, legendary: 5, epic: 14, rare: 15, common: 26
    };
    const isOwn = Boolean(activeId && activeId === prof.id);

    // Top switcher tabs
    ['omerkus', 'cansukus'].forEach((pid) => {
      const tab = document.getElementById(`profile-tab-${pid}`);
      const you = document.getElementById(`profile-you-${pid}`);
      if (tab) {
        const active = profileState.viewingId === pid;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      }
      if (you) you.classList.toggle('hidden', activeId !== pid);
    });

    const authBtn = document.getElementById('btn-profile-auth');
    if (authBtn) {
      authBtn.textContent = profileState.isDemo
        ? 'Gerçek Profile Dön'
        : activeId
          ? `${activeId === 'omerkus' ? 'Ömerkuş' : 'Cansukuş'} • Değiştir`
          : 'Giriş Yap';
    }

    renderHero(prof, totals, isOwn, activeId);
    renderShowcasePedestal(prof, isOwn);
    renderStatsAndDeck(prof, totals, isOwn);
    renderBadges(prof, totals);
    renderRecentCards(prof);
  }

  function renderHero(prof, totals, isOwn, activeId) {
    const cards = getCards();
    const heroEl = document.getElementById('profile-hero-card');
    const avatarRing = document.getElementById('profile-avatar-ring');
    const avatarEl = document.getElementById('profile-avatar');
    const nameEl = document.getElementById('profile-display-name');
    const rankEl = document.getElementById('profile-rank-pill');
    const bioEl = document.getElementById('profile-bio-text');
    const kpiEl = document.getElementById('profile-kpi-strip');
    const editBtn = document.getElementById('btn-profile-edit-showcase');

    const showcase = Array.isArray(prof.showcase_card_ids) ? prof.showcase_card_ids : [];
    const leadMeta = showcase[0] && cards ? cards.getCardMetaById(showcase[0]) : null;
    const aura = leadMeta ? leadMeta.rarityKey : 'common';

    if (heroEl) heroEl.dataset.aura = aura;
    if (avatarRing) avatarRing.dataset.rarity = aura;
    if (avatarEl) {
      avatarEl.innerHTML = leadMeta
        ? `<img src="${leadMeta.bird.src}" alt="${prof.display_name}" />`
        : BIRD_SVG;
    }
    if (nameEl) nameEl.textContent = prof.display_name;

    const rank = computeRankTitle(prof, totals);
    if (rankEl) {
      rankEl.textContent = rank.label;
      rankEl.classList.toggle('is-gold', rank.gold);
    }

    if (bioEl) {
      if (prof.bio && prof.bio.trim()) {
        bioEl.textContent = `"${prof.bio.trim()}"`;
        bioEl.classList.remove('is-empty');
      } else {
        bioEl.textContent = isOwn
          ? 'Henüz profil sözün yok — Vitrini Düzenle’den ekleyebilirsin.'
          : `${prof.display_name} henüz bir profil sözü eklemedi.`;
        bioEl.classList.add('is-empty');
      }
    }

    const col = prof.collection_stats || {};
    const bat = prof.battle_stats || {};
    if (kpiEl) {
      kpiEl.innerHTML = `
        <span class="profile-kpi-chip"><strong>${col.unique_cards || 0}/${totals.total}</strong> Kart</span>
        <span class="profile-kpi-chip"><strong>${prof.total_packs_opened || 0}</strong> Paket</span>
        <span class="profile-kpi-chip"><strong>${bat.wins || 0}</strong> Canlı Galibiyet</span>
      `;
    }

    if (editBtn) {
      if (profileState.isDemo) {
        editBtn.classList.add('hidden');
      } else if (isOwn) {
        editBtn.classList.remove('hidden');
        editBtn.textContent = 'Vitrini Düzenle';
      } else if (!activeId) {
        editBtn.classList.remove('hidden');
        editBtn.textContent = `${prof.display_name} ile Giriş Yap`;
      } else {
        editBtn.classList.add('hidden');
      }
    }
  }

  function renderShowcasePedestal(prof, isOwn) {
    const stage = document.getElementById('profile-showcase-stage');
    const titleEl = document.getElementById('profile-showcase-title');
    const editBtn2 = document.getElementById('btn-profile-edit-showcase-2');
    const cards = getCards();
    if (!stage || !cards) return;

    if (titleEl) {
      titleEl.textContent = `${prof.display_name} — En İyi 3'lüm`;
    }
    if (editBtn2) {
      editBtn2.classList.toggle('hidden', !isOwn || profileState.isDemo);
    }

    const ids = Array.isArray(prof.showcase_card_ids) ? prof.showcase_card_ids : [];
    // Podium visual order: Left = #2 (index 1), Center = #1 (index 0, elevated!), Right = #3 (index 2)
    const slotsOrder = [
      { idx: 1, rankText: '2. Favori', isCenter: false },
      { idx: 0, rankText: '👑 1. En İyi', isCenter: true },
      { idx: 2, rankText: '3. Favori', isCenter: false }
    ];

    stage.innerHTML = '';
    slotsOrder.forEach(({ idx, rankText, isCenter }) => {
      const birdId = ids[idx] || null;
      const meta = birdId ? cards.getCardMetaById(birdId) : null;

      const pedestal = document.createElement('div');
      pedestal.className = 'showcase-pedestal' + (isCenter ? ' is-center' : '');
      if (meta) pedestal.dataset.rarity = meta.rarityKey;

      const rankPill = document.createElement('span');
      rankPill.className = 'showcase-pedestal-rank';
      rankPill.textContent = rankText;
      pedestal.appendChild(rankPill);

      const mount = document.createElement('div');
      mount.className = 'showcase-card-mount';

      if (meta) {
        const cardSlot = cards.buildCardElement(meta, { eager: true });
        cardSlot.setAttribute('role', 'button');
        cardSlot.setAttribute('tabindex', '0');
        cardSlot.setAttribute('aria-label', `${meta.bird.name} kartını 3D incele`);
        cards.attachGridTilt(cardSlot);
        cardSlot.addEventListener('click', () => cards.openInspector(meta.bird.id));
        cardSlot.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            cards.openInspector(meta.bird.id);
          }
        });
        mount.appendChild(cardSlot);
      } else {
        const empty = document.createElement(isOwn && !profileState.isDemo ? 'button' : 'div');
        if (empty.tagName === 'BUTTON') empty.type = 'button';
        empty.className = 'showcase-empty-card' + (isOwn && !profileState.isDemo ? ' is-editable' : '');
        empty.innerHTML = `
          <span class="showcase-empty-plus">${isOwn && !profileState.isDemo ? '+' : '✦'}</span>
          <span class="showcase-empty-label">${isOwn && !profileState.isDemo ? `${idx + 1}. Kartı Seç` : 'Henüz seçilmedi'}</span>
        `;
        if (isOwn && !profileState.isDemo) {
          empty.addEventListener('click', openShowcaseEditor);
        }
        mount.appendChild(empty);
      }

      pedestal.appendChild(mount);

      const glow = document.createElement('div');
      glow.className = 'showcase-floor-glow';
      glow.setAttribute('aria-hidden', 'true');
      pedestal.appendChild(glow);

      stage.appendChild(pedestal);
    });
  }

  function renderStatsAndDeck(prof, totals, isOwn) {
    const col = prof.collection_stats || {};
    const byR = col.by_rarity || { legendary: 0, epic: 0, rare: 0, common: 0 };
    const unique = col.unique_cards || 0;
    const totalCat = totals.total || 60;
    const pct = Math.round((unique / Math.max(1, totalCat)) * 100);

    document.getElementById('profile-col-pct').textContent = `%${pct}`;
    document.getElementById('profile-col-bar').style.width = `${pct}%`;
    document.getElementById('profile-col-summary').textContent =
      `${unique} / ${totalCat} benzersiz kart • Toplam ${col.total_cards || 0} kart • ${prof.total_packs_opened || 0} paket`;

    const rowsEl = document.getElementById('profile-rarity-rows');
    const rarityDefs = [
      { key: 'legendary', label: 'Efsanevi', total: totals.legendary || 5 },
      { key: 'epic', label: 'Epik Holo', total: totals.epic || 14 },
      { key: 'rare', label: 'Nadir', total: totals.rare || 15 },
      { key: 'common', label: 'Sıradan', total: totals.common || 26 }
    ];
    rowsEl.innerHTML = rarityDefs.map((r) => {
      const val = byR[r.key] || 0;
      const w = Math.min(100, Math.round((val / Math.max(1, r.total)) * 100));
      return `
        <div class="rarity-stat-row">
          <span class="rarity-stat-name">${r.label}</span>
          <div class="rarity-stat-bar"><div class="rarity-stat-fill is-${r.key}" style="width:${w}%"></div></div>
          <span class="rarity-stat-num">${val}/${r.total}</span>
        </div>
      `;
    }).join('');

    // Battle stats & saved 7★ deck
    const bat = prof.battle_stats || {};
    const wins = bat.wins || 0;
    const losses = bat.losses || 0;
    const totalLive = bat.total_live || 0;
    const wr = totalLive > 0 ? Math.round((wins / totalLive) * 100) : 0;

    document.getElementById('profile-winrate-badge').textContent = totalLive > 0 ? `%${wr} Kazanma` : '0 Canlı Maç';
    document.getElementById('profile-battle-kpis').innerHTML = `
      <div class="battle-kpi-box"><span class="battle-kpi-val">${wins}</span><span class="battle-kpi-lbl">Galibiyet</span></div>
      <div class="battle-kpi-box"><span class="battle-kpi-val">${losses}</span><span class="battle-kpi-lbl">Yenilgi</span></div>
      <div class="battle-kpi-box"><span class="battle-kpi-val">${bat.draws || 0}</span><span class="battle-kpi-lbl">Berabere</span></div>
    `;

    const deckWrap = document.getElementById('profile-deck-preview');
    const cards = getCards();
    const deck = Array.isArray(bat.saved_deck) ? bat.saved_deck : null;
    if (deck && deck.length === 3 && cards) {
      deckWrap.innerHTML = deck.map((bid) => {
        const m = cards.getCardMetaById(bid);
        return m
          ? `<div class="profile-deck-bird"><img src="${m.bird.src}" alt="${m.bird.name}" /><span>${m.bird.name}</span></div>`
          : '';
      }).join('');
    } else {
      deckWrap.innerHTML = `<div class="profile-deck-empty">${isOwn ? 'Henüz 7★ savaş destesi kaydetmedin.' : `${prof.display_name} henüz savaş destesi kaydetmedi.`}</div>`;
    }

    const goBattleBtn = document.getElementById('btn-profile-go-battle');
    if (goBattleBtn) {
      goBattleBtn.textContent = isOwn ? 'Savaş Destesini Düzenle →' : `${prof.display_name} ile Savaş / Antrenman →`;
    }
  }

  function renderBadges(prof, totals) {
    const col = prof.collection_stats || {};
    const byR = col.by_rarity || {};
    const bat = prof.battle_stats || {};
    const showcase = Array.isArray(prof.showcase_card_ids) ? prof.showcase_card_ids : [];

    const badges = [
      { icon: '📦', title: 'İlk Paket', desc: 'İlk Kuşkito paketini açtı', unlocked: (prof.total_packs_opened || 0) >= 1, gold: false },
      { icon: '🖼️', title: 'Vitrin Sahibi', desc: '3 favori kartını vitrine koydu', unlocked: showcase.length === 3, gold: false },
      { icon: '✦', title: 'Efsane Avcısı', desc: 'En az 1 Efsanevi kart açtı', unlocked: (byR.legendary || 0) >= 1, gold: true },
      { icon: '🌟', title: 'Yarı Yol', desc: '30+ benzersiz kuş topladı', unlocked: (col.unique_cards || 0) >= 30, gold: false },
      { icon: '⚔️', title: 'İlk Zafer', desc: 'Canlı 1v1 düello kazandı', unlocked: (bat.wins || 0) >= 1, gold: true },
      { icon: '👑', title: 'Tam Koleksiyon', desc: `${totals.total || 60} kuşun tamamını açtı`, unlocked: (col.unique_cards || 0) >= (totals.total || 60), gold: true }
    ];

    const unlockedCount = badges.filter((b) => b.unlocked).length;
    document.getElementById('profile-badges-count').textContent = `${unlockedCount} / ${badges.length}`;
    document.getElementById('profile-badges-grid').innerHTML = badges.map((b) => `
      <div class="badge-chip${b.unlocked ? ' is-unlocked' : ''}${b.gold ? ' is-gold' : ''}">
        <span class="badge-icon" aria-hidden="true">${b.icon}</span>
        <div class="badge-meta">
          <span class="badge-title">${b.title}</span>
          <span class="badge-desc">${b.desc}</span>
        </div>
      </div>
    `).join('');
  }

  function renderRecentCards(prof) {
    const grid = document.getElementById('profile-recent-grid');
    const cards = getCards();
    if (!grid || !cards) return;

    const recent = (prof.collection_stats && prof.collection_stats.recent_cards) || [];
    if (recent.length === 0) {
      grid.innerHTML = `<div class="profile-deck-empty" style="grid-column:1/-1">Henüz açılmış kart yok. Kartlar sekmesinden paket aç!</div>`;
      return;
    }

    grid.innerHTML = '';
    recent.forEach((row) => {
      const meta = cards.getCardMetaById(row.bird_id);
      if (!meta) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recent-card-tile';
      btn.dataset.rarity = meta.rarityKey;
      btn.innerHTML = `
        <img src="${meta.bird.src}" alt="${meta.bird.name}" loading="lazy" />
        <span class="recent-card-name">${meta.bird.name}</span>
      `;
      btn.addEventListener('click', () => cards.openInspector(meta.bird.id));
      grid.appendChild(btn);
    });
  }

  // ==================== Showcase & Bio Editor Modal ====================

  function openShowcaseEditor() {
    const cards = getCards();
    const app = getApp();
    if (!cards || !app) return;

    const activeId = cards.getActiveProfileId();
    if (!activeId) {
      cards.openLoginModal(profileState.viewingId);
      return;
    }
    if (activeId !== profileState.viewingId) {
      profileState.viewingId = activeId;
      renderAllProfileUI();
    }

    const prof = getCurrentProfileData();
    profileState.draftCards = Array.isArray(prof.showcase_card_ids) ? prof.showcase_card_ids.slice(0, 3) : [];
    profileState.draftBio = prof.bio || '';
    profileState.pickerFilter = 'all';

    const bioInput = document.getElementById('profile-bio-input');
    if (bioInput) bioInput.value = profileState.draftBio;

    renderShowcaseEditor();
    app.openModal('modal-profile-showcase');
  }

  function renderShowcaseEditor() {
    const cards = getCards();
    const slotsEl = document.getElementById('showcase-editor-slots');
    const filtersEl = document.getElementById('showcase-picker-filters');
    const gridEl = document.getElementById('showcase-picker-grid');
    if (!cards || !slotsEl || !filtersEl || !gridEl) return;

    const activeId = cards.getActiveProfileId();
    const ownedMap = activeId ? cards.getOwnedMap(activeId) : new Map();

    // Slots
    const labels = ['👑 1. Merkez', '2. Sol', '3. Sağ'];
    slotsEl.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const bid = profileState.draftCards[i];
      const meta = bid ? cards.getCardMetaById(bid) : null;
      const slot = document.createElement('div');
      slot.className = 'showcase-edit-slot' + (meta ? ' is-filled' : '');
      if (meta) {
        slot.setAttribute('role', 'button');
        slot.setAttribute('tabindex', '0');
        slot.title = 'Çıkarmak için dokun';
        slot.innerHTML = `
          <span class="showcase-edit-slot-rank">${labels[i]} · ×</span>
          <img src="${meta.bird.src}" alt="${meta.bird.name}" />
          <span class="showcase-edit-slot-name">${meta.bird.name}</span>
        `;
        slot.addEventListener('click', () => {
          profileState.draftCards.splice(i, 1);
          renderShowcaseEditor();
        });
      } else {
        slot.innerHTML = `
          <span class="showcase-edit-slot-rank">${labels[i]}</span>
          <span style="font-size:12px;color:var(--text-muted)">Boş</span>
        `;
      }
      slotsEl.appendChild(slot);
    }

    // Filters
    const filterOpts = [
      { key: 'all', label: 'Tümü' },
      { key: 'legendary', label: 'Efsanevi' },
      { key: 'epic', label: 'Epik' },
      { key: 'rare', label: 'Nadir' },
      { key: 'common', label: 'Sıradan' }
    ];
    filtersEl.innerHTML = '';
    filterOpts.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card-filter-pill' + (profileState.pickerFilter === f.key ? ' is-active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        profileState.pickerFilter = f.key;
        renderShowcaseEditor();
      });
      filtersEl.appendChild(btn);
    });

    // Owned cards picker
    const ownedMetas = cards.getAllCardMetas()
      .filter((m) => ownedMap.has(m.bird.id))
      .sort((a, b) => (b.rarity.rank - a.rarity.rank) || (a.index - b.index));

    const filtered = profileState.pickerFilter === 'all'
      ? ownedMetas
      : ownedMetas.filter((m) => m.rarityKey === profileState.pickerFilter);

    gridEl.innerHTML = '';
    if (filtered.length === 0) {
      gridEl.innerHTML = `<div class="battle-picker-empty"><span>Bu filtrede açık kartın yok.</span></div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((meta) => {
      const idx = profileState.draftCards.indexOf(meta.bird.id);
      const isPicked = idx !== -1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-card' + (isPicked ? ' is-picked' : '');
      btn.dataset.rarity = meta.rarityKey;
      btn.innerHTML = `
        <div class="picker-card-media">
          <img src="${meta.bird.src}" alt="${meta.bird.name}" loading="lazy" />
          ${isPicked ? `<span class="picker-card-check">${idx + 1}</span>` : ''}
        </div>
        <span class="picker-card-name">${meta.bird.name}</span>
      `;
      btn.addEventListener('click', () => {
        if (isPicked) {
          profileState.draftCards.splice(idx, 1);
        } else if (profileState.draftCards.length < 3) {
          profileState.draftCards.push(meta.bird.id);
        } else {
          toast('En fazla 3 favori kart seçebilirsin! Üstten birini çıkar.');
          return;
        }
        renderShowcaseEditor();
      });
      frag.appendChild(btn);
    });
    gridEl.appendChild(frag);
  }

  async function saveShowcase() {
    if (profileState.isSaving) return;
    const cards = getCards();
    const app = getApp();
    const token = cards ? cards.getSessionToken() : null;
    if (!token) return;

    const bioInput = document.getElementById('profile-bio-input');
    const bioVal = bioInput ? bioInput.value.trim() : '';

    profileState.isSaving = true;
    const saveBtn = document.getElementById('btn-showcase-save');
    if (saveBtn) saveBtn.disabled = true;

    try {
      const res = await callProfileRpc('update_profile_showcase', {
        p_session_token: token,
        p_card_ids: profileState.draftCards,
        p_bio: bioVal
      });
      if (!res || !res.ok) {
        toast((res && res.error) || 'Vitrin kaydedilemedi');
        return;
      }
      if (app) app.closeModal('modal-profile-showcase');
      toast('3D Favori Vitrini kaydedildi!');
      await fetchProfileOverview(true);
    } catch {
      toast('Kaydedilirken bağlantı hatası oluştu');
    } finally {
      profileState.isSaving = false;
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  // ==================== ?demo=profile Visual Preview ====================

  function startDemoProfile() {
    profileState.isDemo = true;
    profileState.viewingId = 'omerkus';
    profileState.manuallyPicked = false;
    profileState.overview = {
      active_profile_id: 'omerkus',
      catalog_totals: { total: 60, legendary: 5, epic: 14, rare: 15, common: 26 },
      profiles: [
        {
          id: 'omerkus',
          display_name: 'Ömerkuş',
          bio: 'Şpagatçı & Camdaki Yansıma ile yenilmez üçlü!',
          showcase_card_ids: ['bird-02', 'bird-48', 'bird-60'],
          total_packs_opened: 14,
          collection_stats: {
            unique_cards: 34,
            total_cards: 70,
            by_rarity: { legendary: 2, epic: 7, rare: 9, common: 16 },
            recent_cards: [
              { bird_id: 'bird-02', quantity: 1 },
              { bird_id: 'bird-60', quantity: 2 },
              { bird_id: 'bird-48', quantity: 1 },
              { bird_id: 'bird-06', quantity: 3 },
              { bird_id: 'bird-16', quantity: 1 },
              { bird_id: 'bird-04', quantity: 1 }
            ]
          },
          battle_stats: { wins: 4, losses: 2, draws: 1, total_live: 7, saved_deck: ['bird-02', 'bird-06', 'bird-03'] }
        },
        {
          id: 'cansukus',
          display_name: 'Cansukuş',
          bio: 'Pofuduk ordusu göreve hazır!',
          showcase_card_ids: ['bird-56', 'bird-47', 'bird-12'],
          total_packs_opened: 12,
          collection_stats: {
            unique_cards: 29,
            total_cards: 60,
            by_rarity: { legendary: 2, epic: 5, rare: 8, common: 14 },
            recent_cards: [
              { bird_id: 'bird-56', quantity: 1 },
              { bird_id: 'bird-47', quantity: 1 },
              { bird_id: 'bird-12', quantity: 2 },
              { bird_id: 'bird-16', quantity: 2 }
            ]
          },
          battle_stats: { wins: 2, losses: 4, draws: 1, total_live: 7, saved_deck: ['bird-56', 'bird-16', 'bird-05'] }
        }
      ]
    };

    const app = getApp();
    if (app) app.switchView('profile');
    renderAllProfileUI();
  }

  // ==================== Wiring & Init ====================

  function wireProfileEvents() {
    document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        profileState.viewingId = btn.dataset.profileTab;
        profileState.manuallyPicked = true;
        renderAllProfileUI();
      });
    });

    document.getElementById('btn-profile-refresh').addEventListener('click', () => fetchProfileOverview(false));

    document.getElementById('btn-profile-auth').addEventListener('click', () => {
      if (profileState.isDemo) {
        profileState.isDemo = false;
        fetchProfileOverview(true);
        return;
      }
      const cards = getCards();
      if (cards) cards.openLoginModal(profileState.viewingId);
    });

    document.getElementById('btn-profile-edit-showcase').addEventListener('click', openShowcaseEditor);
    document.getElementById('btn-profile-edit-showcase-2').addEventListener('click', openShowcaseEditor);
    document.getElementById('btn-showcase-save').addEventListener('click', saveShowcase);

    document.getElementById('btn-profile-go-battle').addEventListener('click', () => {
      const app = getApp();
      if (app) app.switchView('battle');
    });

    document.getElementById('btn-profile-open-album').addEventListener('click', () => {
      const app = getApp();
      if (app) app.switchView('cards');
    });
  }

  function initProfile() {
    wireProfileEvents();
    renderAllProfileUI();

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('demo') === 'profile') {
        let tries = 0;
        const waitForBirds = () => {
          const app = getApp();
          if (app && app.getBirds && app.getBirds().length > 0) {
            startDemoProfile();
          } else if (tries < 40) {
            tries += 1;
            setTimeout(waitForBirds, 50);
          }
        };
        waitForBirds();
      }
    } catch {}
  }

  window.KuskitoProfile = {
    onEnter() {
      if (profileState.isDemo) {
        renderAllProfileUI();
        return;
      }
      const cards = getCards();
      if (cards) cards.syncCloud(true);
      fetchProfileOverview(true);
    },
    onTcgUpdated() {
      const view = document.getElementById('view-profile');
      if (view && !view.classList.contains('hidden') && !profileState.isDemo) {
        fetchProfileOverview(true);
      } else {
        renderAllProfileUI();
      }
    },
    previewDemo() {
      startDemoProfile();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfile);
  } else {
    initProfile();
  }
})();
