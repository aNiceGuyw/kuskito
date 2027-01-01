/* ==========================================================================
   Kuşkito Arena — 3v3 Eşzamanlı Kart Savaşı (Canlı 1v1 + Antrenman + 7★ Deste)
   ========================================================================== */

(function () {
  'use strict';

  const COST_BY_RARITY = { common: 1, rare: 2, epic: 3, legendary: 4 };
  const HP_BY_RARITY = { common: 140, rare: 170, epic: 205, legendary: 245 };
  const ATK1_BY_RARITY = { common: 35, rare: 42, epic: 48, legendary: 52 };
  const ATK2_BY_RARITY = { common: 78, rare: 95, epic: 115, legendary: 150 };

  const LEGENDARY_COMBAT_INFO = {
    'bird-02': {
      atk1: 50, atk1Note: '+%30 Kaçınma kazanır',
      atk2: 155, atk2Note: 'Tüy Kalkanını KIRAR!'
    },
    'bird-47': {
      atk1: 45, atk1Note: 'Sonraki saldırı +%25 Odak',
      atk2: 145, atk2Note: 'Rakip ≤%50 HP ise +35 hasar!'
    },
    'bird-48': {
      atk1: 48, atk1Note: 'Kendine +25 HP iyileştirir',
      atk2: 140, atk2Note: 'Yedek kuşlara +25 HP şifa!'
    },
    'bird-50': {
      atk1: 46, atk1Note: '+%35 Kaçınma kazanır',
      atk2: 130, atk2Note: '%50 şansla +55 KRİTİK!'
    },
    'bird-56': {
      atk1: 50, atk1Note: 'Rakipten 1⚡ enerji çalar',
      atk2: 155, atk2Note: 'Rakibi -%25 zayıflatır!'
    }
  };

  const ELEMENT_ADVANTAGE = {
    sun: 'forest',
    forest: 'sky',
    sky: 'sun',
    fluffy: 'chaos',
    chaos: 'night',
    night: 'fluffy'
  };

  const TYPE_LABELS = {
    sun: 'Güneş',
    forest: 'Orman',
    sky: 'Gök',
    fluffy: 'Pofuduk',
    chaos: 'Kaotik',
    night: 'Gece'
  };

  const TYPE_COLORS = {
    sun: '#f59e0b',
    forest: '#22c55e',
    sky: '#38bdf8',
    fluffy: '#f472b6',
    chaos: '#a855f7',
    night: '#818cf8'
  };

  const SFX_KEY = 'kuskito-battle-sfx-v1';

  const BattleSfx = {
    ctx: null,
    enabled: (() => {
      try { return localStorage.getItem(SFX_KEY) !== '0'; } catch { return true; }
    })(),
    ensureCtx() {
      if (!this.enabled) return null;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch {}
      }
      return this.ctx;
    },
    tone(freqStart, freqEnd, dur, type = 'sine', gainVal = 0.08, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainVal, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },
    play(kind) {
      if (!this.enabled) return;
      try {
        if (kind === 'energySpend') {
          this.tone(540, 260, 0.16, 'triangle', 0.07);
          this.tone(420, 190, 0.18, 'sine', 0.05, 0.05);
        } else if (kind === 'energyGain') {
          this.tone(520, 780, 0.14, 'sine', 0.06);
          this.tone(780, 1040, 0.16, 'triangle', 0.05, 0.07);
        } else if (kind === 'energyDrain') {
          this.tone(620, 180, 0.24, 'sawtooth', 0.05);
        } else if (kind === 'hit') {
          this.tone(190, 55, 0.16, 'triangle', 0.12);
          this.tone(320, 90, 0.1, 'sawtooth', 0.04);
        } else if (kind === 'heavyHit') {
          this.tone(160, 38, 0.26, 'sawtooth', 0.12);
          this.tone(240, 52, 0.22, 'triangle', 0.12, 0.02);
        } else if (kind === 'shield') {
          this.tone(480, 720, 0.18, 'sine', 0.06);
          this.tone(720, 960, 0.2, 'sine', 0.04, 0.05);
        } else if (kind === 'shatter') {
          this.tone(920, 240, 0.18, 'sawtooth', 0.08);
          this.tone(1340, 420, 0.15, 'square', 0.05, 0.03);
        } else if (kind === 'evade') {
          this.tone(340, 680, 0.14, 'sine', 0.06);
        } else if (kind === 'heal') {
          this.tone(440, 554, 0.14, 'sine', 0.06);
          this.tone(554, 659, 0.18, 'sine', 0.06, 0.08);
        } else if (kind === 'victory') {
          this.tone(523, 523, 0.14, 'triangle', 0.07, 0);
          this.tone(659, 659, 0.14, 'triangle', 0.07, 0.11);
          this.tone(784, 1046, 0.28, 'triangle', 0.08, 0.22);
        }
      } catch {}
    }
  };

  const battleState = {
    hub: null,
    draftDeck: [],        // Array of up to 3 bird_ids
    draftDirty: false,
    pickerFilter: 'all',
    currentBattle: null,  // Active / waiting / just-finished battle shown in UI
    myPendingMove: null,
    switchTrayOpen: false,
    logExpanded: false,
    lastAnimatedTurn: 0,
    isAnimating: false,
    animTimers: [],
    isBusy: false,
    isDemo: false,
    pollTimer: null,
    isFetchingHub: false
  };

  // ==================== Helpers ====================

  function getCardsBridge() {
    return window.KuskitoCards || null;
  }

  function getAppBridge() {
    return window.KuskitoApp || null;
  }

  function toast(msg) {
    const app = getAppBridge();
    if (app && typeof app.showToast === 'function') app.showToast(msg);
  }

  async function callBattleRpc(fnName, params = {}) {
    const cards = getCardsBridge();
    if (!cards) throw new Error('Kart modülü hazır değil');
    const cfg = cards.getSupabaseConfig();
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.key
      },
      body: JSON.stringify(params)
    });
    if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`);
    return res.json();
  }

  function cardCost(rarity) {
    return COST_BY_RARITY[rarity] || 1;
  }

  function cardHp(rarity) {
    return HP_BY_RARITY[rarity] || 140;
  }

  function getElementMult(atkType, defType) {
    return ELEMENT_ADVANTAGE[atkType] === defType ? 1.25 : 1.0;
  }

  function getTypeIconHtml(typeKey) {
    const cards = getCardsBridge();
    if (!cards) return '';
    const found = cards.getTypes().find((t) => t.key === typeKey);
    return found ? found.icon : '';
  }

  function getMeta(birdId) {
    const cards = getCardsBridge();
    return cards ? cards.getCardMetaById(birdId) : null;
  }

  function getDeckTotalCost(cardIds) {
    return (cardIds || []).reduce((sum, id) => {
      const m = getMeta(id);
      return sum + cardCost(m ? m.rarityKey : 'common');
    }, 0);
  }

  function getProfileName(pid) {
    if (pid === 'omerkus') return 'Ömerkuş';
    if (pid === 'cansukus') return 'Cansukuş';
    return 'Kuşkito';
  }

  function getMySide(battle) {
    if (!battle) return 'p1';
    if (battleState.isDemo) return 'p1';
    const cards = getCardsBridge();
    const activeId = cards ? cards.getActiveProfileId() : null;
    if (battle.mode === 'practice') return 'p1';
    return activeId === battle.p2_id ? 'p2' : 'p1';
  }

  function getMoveSpec(bird) {
    const meta = getMeta(bird.bird_id);
    const leg = LEGENDARY_COMBAT_INFO[bird.bird_id];
    const rarity = bird.rarity || (meta ? meta.rarityKey : 'common');
    const cost2 = rarity === 'legendary' ? 3 : 2;

    const atk1Dmg = leg ? leg.atk1 : (ATK1_BY_RARITY[rarity] || 35);
    const atk2Dmg = leg ? leg.atk2 : (ATK2_BY_RARITY[rarity] || 78);

    const move1Name = (meta && meta.move1 && meta.move1.name) ? meta.move1.name : 'Hızlı Saldırı';
    const move2Name = (meta && meta.move2 && meta.move2.name) ? meta.move2.name : 'Özel Yetenek';

    return {
      move1Name,
      move1Dmg: atk1Dmg,
      move1Note: leg ? leg.atk1Note : 'Güvenli temel saldırı',
      move2Name,
      move2Dmg: atk2Dmg,
      move2Cost: cost2,
      move2Note: leg ? leg.atk2Note : 'Yüksek hasarlı özel hamle'
    };
  }

  // ==================== Sync & Polling ====================

  async function fetchBattleHub(silent = true) {
    if (battleState.isDemo) {
      renderAllBattleUI();
      return;
    }
    if (battleState.isFetchingHub) return;
    battleState.isFetchingHub = true;

    try {
      const cards = getCardsBridge();
      const token = cards ? cards.getSessionToken() : null;
      const watchedId = battleState.currentBattle ? battleState.currentBattle.id : null;
      const data = await callBattleRpc('get_battle_hub', {
        p_session_token: token,
        p_battle_id: watchedId
      });
      if (battleState.isDemo || battleState.isAnimating) return;

      battleState.hub = data;
      const activeId = data.active_profile_id;

      // Sync draft deck from server if user hasn't unsaved edits
      if (activeId && !battleState.draftDirty) {
        const saved = data.decks && data.decks[activeId];
        if (Array.isArray(saved) && saved.length === 3) {
          battleState.draftDeck = saved.slice();
        }
      }

      // Reconcile currentBattle
      let animatingTurn = false;
      if (battleState.currentBattle) {
        const updated = data.watched_battle;
        if (updated && updated.id === battleState.currentBattle.id) {
          animatingTurn = applyBattleSnapshot(updated, data.my_pending_move);
        }
      } else if (activeId) {
        // Auto-enter only if user is the host waiting OR already inside an active live battle
        const live = data.live_battle;
        if (live && live.status === 'waiting' && live.p1_id === activeId) {
          applyBattleSnapshot(live, null);
        } else if (live && live.status === 'active' && (live.p1_id === activeId || live.p2_id === activeId)) {
          applyBattleSnapshot(live, data.my_pending_move);
        } else if (data.practice_battle && data.practice_battle.status === 'active') {
          applyBattleSnapshot(data.practice_battle, null);
        }
      }

      if (!animatingTurn) renderAllBattleUI();
      schedulePolling();
      if (!silent) toast('Arena güncellendi');
    } catch {
      if (!silent) toast('Arena sunucusuna bağlanılamadı');
      renderAllBattleUI();
    } finally {
      battleState.isFetchingHub = false;
    }
  }

  function clearAnimTimers() {
    battleState.animTimers.forEach((id) => clearTimeout(id));
    battleState.animTimers = [];
    battleState.isAnimating = false;
  }

  function scheduleAnim(fn, ms) {
    const id = setTimeout(fn, ms);
    battleState.animTimers.push(id);
    return id;
  }

  function applyBattleSnapshot(nextBattle, pendingMove) {
    const prev = battleState.currentBattle ? JSON.parse(JSON.stringify(battleState.currentBattle)) : null;
    const isSameBattle = prev && nextBattle && prev.id === nextBattle.id;
    const prevTurn = (prev && prev.state && prev.state.last_turn && prev.state.last_turn.turn) || 0;
    const nextTurn = (nextBattle && nextBattle.state && nextBattle.state.last_turn && nextBattle.state.last_turn.turn) || 0;

    battleState.currentBattle = nextBattle;
    battleState.myPendingMove = pendingMove || null;

    if (!isSameBattle) {
      clearAnimTimers();
      battleState.lastAnimatedTurn = nextTurn;
      battleState.switchTrayOpen = false;
      return false;
    }

    if (nextTurn > Math.max(prevTurn, battleState.lastAnimatedTurn)) {
      battleState.lastAnimatedTurn = nextTurn;
      battleState.switchTrayOpen = false;
      battleState.myPendingMove = null;
      playChoreographedTurn(prev, nextBattle);
      return true;
    }
    return false;
  }

  function stopPolling() {
    if (battleState.pollTimer) {
      clearTimeout(battleState.pollTimer);
      battleState.pollTimer = null;
    }
  }

  function schedulePolling() {
    stopPolling();
    if (battleState.isDemo) return;
    const battleView = document.getElementById('view-battle');
    if (!battleView || battleView.classList.contains('hidden')) return;
    if (document.hidden) return;

    const b = battleState.currentBattle;
    const isFast = b && b.mode === 'live' && (b.status === 'waiting' || b.status === 'active');
    const delay = isFast ? 1800 : 4500;

    battleState.pollTimer = setTimeout(() => {
      fetchBattleHub(true);
    }, delay);
  }

  // ==================== Scoreboard & Banner Rendering ====================

  function renderScoreboardAndAuth() {
    const hub = battleState.hub;
    const sb = (hub && hub.scoreboard) || { omerkus_wins: 0, cansukus_wins: 0, draws: 0 };

    const scoreO = document.getElementById('battle-score-omerkus');
    const scoreC = document.getElementById('battle-score-cansukus');
    const drawsEl = document.getElementById('battle-score-draws');
    if (scoreO) scoreO.textContent = String(sb.omerkus_wins || 0);
    if (scoreC) scoreC.textContent = String(sb.cansukus_wins || 0);
    if (drawsEl) {
      if ((sb.draws || 0) > 0) {
        drawsEl.textContent = `${sb.draws} berabere`;
        drawsEl.classList.remove('hidden');
      } else {
        drawsEl.classList.add('hidden');
      }
    }

    const authBar = document.getElementById('battle-auth-bar');
    if (!authBar) return;

    const cards = getCardsBridge();
    const activeId = battleState.isDemo ? 'omerkus' : (cards ? cards.getActiveProfileId() : null);

    if (battleState.isDemo) {
      authBar.innerHTML = `
        <span class="battle-auth-user"><span class="tcg-online-dot"></span>Önizleme Modu (Ömerkuş vs Cansukuş)</span>
        <button type="button" class="btn btn-secondary btn-xs" id="btn-battle-exit-demo">Gerçek Arenaya Dön</button>
      `;
      const exitBtn = document.getElementById('btn-battle-exit-demo');
      if (exitBtn) {
        exitBtn.addEventListener('click', () => {
          battleState.isDemo = false;
          battleState.currentBattle = null;
          fetchBattleHub(true);
        });
      }
      return;
    }

    if (activeId) {
      const ownedCount = cards ? cards.getOwnedMap(activeId).size : 0;
      authBar.innerHTML = `
        <span class="battle-auth-user"><span class="tcg-online-dot"></span>${getProfileName(activeId)} • ${ownedCount} açık kart</span>
        <button type="button" class="btn btn-ghost btn-xs" id="btn-battle-switch-acc">Hesap Değiştir</button>
      `;
      const swBtn = document.getElementById('btn-battle-switch-acc');
      if (swBtn && cards) swBtn.addEventListener('click', () => cards.openLoginModal(activeId));
    } else {
      authBar.innerHTML = `
        <span class="battle-auth-hint">Savaş destesi kurmak ve düello yapmak için profiline giriş yap:</span>
        <div class="battle-auth-btns">
          <button type="button" class="btn btn-primary btn-xs" data-battle-login="omerkus">Ömerkuş</button>
          <button type="button" class="btn btn-secondary btn-xs" data-battle-login="cansukus">Cansukuş</button>
        </div>
      `;
      authBar.querySelectorAll('[data-battle-login]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (cards) cards.openLoginModal(btn.dataset.battleLogin);
        });
      });
    }
  }

  function renderLiveBanner() {
    const banner = document.getElementById('battle-live-banner');
    const textEl = document.getElementById('battle-live-banner-text');
    const ctaBtn = document.getElementById('btn-battle-live-banner-cta');
    if (!banner || !textEl || !ctaBtn) return;

    if (battleState.isDemo || battleState.currentBattle) {
      banner.classList.add('hidden');
      return;
    }

    const live = battleState.hub && battleState.hub.live_battle;
    const cards = getCardsBridge();
    const activeId = cards ? cards.getActiveProfileId() : null;

    if (!live || !['waiting', 'active'].includes(live.status)) {
      banner.classList.add('hidden');
      return;
    }

    banner.classList.remove('hidden');
    if (live.status === 'waiting') {
      const hostName = getProfileName(live.p1_id);
      if (activeId && activeId === live.p1_id) {
        textEl.textContent = 'Canlı düello odan açık — rakip bekleniyor!';
        ctaBtn.textContent = 'Odaya Dön';
        ctaBtn.onclick = () => {
          applyBattleSnapshot(live, null);
          renderAllBattleUI();
        };
      } else {
        textEl.textContent = `${hostName} canlı 1v1 düello başlattı! Katılmaya hazır mısın?`;
        ctaBtn.textContent = 'Düelloya Katıl';
        ctaBtn.onclick = () => handleStartBattle('live');
      }
    } else {
      textEl.textContent = 'Devam eden canlı bir 1v1 düello var!';
      ctaBtn.textContent = 'Arenaya Gir';
      ctaBtn.onclick = () => {
        applyBattleSnapshot(live, battleState.hub.my_pending_move);
        renderAllBattleUI();
      };
    }
  }

  // ==================== Lobby & 7-Star Deck Builder Rendering ====================

  function renderLobby() {
    const cards = getCardsBridge();
    const activeId = cards ? cards.getActiveProfileId() : null;
    const ownedMap = activeId && cards ? cards.getOwnedMap(activeId) : new Map();
    const savedDeck = activeId && battleState.hub && battleState.hub.decks ? battleState.hub.decks[activeId] : null;

    // Clean any draft cards not owned by active user
    if (activeId) {
      battleState.draftDeck = battleState.draftDeck.filter((id) => ownedMap.has(id));
    } else {
      battleState.draftDeck = [];
    }

    const totalCost = getDeckTotalCost(battleState.draftDeck);
    const isOver = totalCost > 7;
    const isFullValid = battleState.draftDeck.length === 3 && !isOver;
    const hasSavedValid = Array.isArray(savedDeck) && savedDeck.length === 3 && getDeckTotalCost(savedDeck) <= 7;
    const isMatchesSaved = hasSavedValid && battleState.draftDeck.length === 3 &&
      savedDeck.every((id, i) => battleState.draftDeck[i] === id);

    // Star meter
    const meterEl = document.getElementById('battle-star-meter');
    const pipsEl = document.getElementById('battle-star-pips');
    const textEl = document.getElementById('battle-star-meter-text');
    if (meterEl && pipsEl && textEl) {
      meterEl.classList.toggle('is-over', isOver);
      meterEl.classList.toggle('is-ready', isFullValid);
      pipsEl.innerHTML = '';
      for (let i = 1; i <= 7; i++) {
        const sp = document.createElement('span');
        sp.className = 'battle-star-pip' + (i <= totalCost ? ' is-used' : '');
        sp.textContent = '★';
        pipsEl.appendChild(sp);
      }
      textEl.textContent = `${totalCost} / 7 ★`;
    }

    // 3 Deck Slots
    const slotsEl = document.getElementById('battle-deck-slots');
    if (slotsEl) {
      slotsEl.innerHTML = '';
      const slotLabels = ['1. Çıkış (Lider)', '2. Yedek', '3. Yedek'];
      for (let i = 0; i < 3; i++) {
        const birdId = battleState.draftDeck[i];
        const meta = birdId ? getMeta(birdId) : null;
        const slot = document.createElement('div');
        slot.className = 'deck-slot' + (meta ? ' is-filled' : '');

        if (meta) {
          const cost = cardCost(meta.rarityKey);
          const hp = cardHp(meta.rarityKey);
          slot.dataset.rarity = meta.rarityKey;
          slot.setAttribute('role', 'button');
          slot.setAttribute('tabindex', '0');
          slot.title = 'Desteden çıkarmak için dokun';
          slot.innerHTML = `
            <div class="deck-slot-top">
              <span class="deck-slot-order">${slotLabels[i]}</span>
              <span class="deck-slot-remove" aria-hidden="true">×</span>
            </div>
            <div class="deck-slot-main">
              <div class="deck-slot-thumb"><img src="${meta.bird.src}" alt="${meta.bird.name}" /></div>
              <div class="deck-slot-info">
                <span class="deck-slot-name">${meta.bird.name}</span>
                <div class="deck-slot-stats">
                  <span class="battle-cost-pill">${cost}★</span>
                  <span>${hp} HP</span>
                  <span class="battle-type-chip" data-type="${meta.type.key}">${meta.type.icon}<span>${TYPE_LABELS[meta.type.key] || meta.type.label}</span></span>
                </div>
              </div>
            </div>
          `;
          const removeFn = () => toggleDraftBird(birdId);
          slot.addEventListener('click', removeFn);
          slot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); removeFn(); }
          });
        } else {
          slot.innerHTML = `
            <span class="deck-slot-order">${slotLabels[i]}</span>
            <span class="deck-slot-empty-text">Aşağıdan kuş seç</span>
          `;
        }
        slotsEl.appendChild(slot);
      }
    }

    // Buttons
    const saveBtn = document.getElementById('btn-battle-save-deck');
    const liveBtn = document.getElementById('btn-battle-start-live');
    const pracBtn = document.getElementById('btn-battle-start-practice');
    const noteEl = document.getElementById('battle-deck-note');

    if (saveBtn) {
      saveBtn.disabled = !activeId || !isFullValid || battleState.isBusy || isMatchesSaved;
      saveBtn.textContent = isMatchesSaved ? 'Deste Kayıtlı ✓' : 'Desteyi Kaydet';
    }
    if (liveBtn) {
      const liveWaitingFromPartner = battleState.hub && battleState.hub.live_battle &&
        battleState.hub.live_battle.status === 'waiting' && battleState.hub.live_battle.p1_id !== activeId;
      liveBtn.disabled = !activeId || !isFullValid || battleState.isBusy;
      liveBtn.textContent = liveWaitingFromPartner ? 'Canlı Düelloya Katıl!' : 'Canlı 1v1 Düello';
    }
    if (pracBtn) {
      pracBtn.disabled = !activeId || !isFullValid || battleState.isBusy;
    }
    if (noteEl) {
      if (!activeId) {
        noteEl.textContent = 'Desteni kurmak için yukarıdan Ömerkuş veya Cansukuş hesabıyla giriş yap.';
      } else if (ownedMap.size < 3) {
        noteEl.textContent = `Savaşmak için en az 3 farklı kuşa ihtiyacın var (şu an ${ownedMap.size}/3). Kartlar sekmesinden paket açabilirsin!`;
      } else if (isOver) {
        noteEl.textContent = `Deste gücü ${totalCost}★ oldu — 7★ sınırına düşürmek için bir kuş çıkar.`;
      } else if (battleState.draftDeck.length < 3) {
        noteEl.textContent = `${3 - battleState.draftDeck.length} kuş daha seçerek 3'lü desteni tamamla.`;
      } else if (!isMatchesSaved) {
        noteEl.textContent = 'Desten hazır! "Desteyi Kaydet" diyebilir veya doğrudan maça başlayabilirsin (otomatik kaydedilir).';
      } else {
        noteEl.textContent = 'Desten kayıtlı ve savunma takımı olarak da aktif!';
      }
    }

    renderPickerGrid(activeId, ownedMap, totalCost);
    renderRecentMatches();
  }

  function renderPickerGrid(activeId, ownedMap, currentCost) {
    const filtersEl = document.getElementById('battle-picker-filters');
    const gridEl = document.getElementById('battle-picker-grid');
    const cards = getCardsBridge();
    if (!filtersEl || !gridEl || !cards) return;

    const filterOpts = [
      { key: 'all', label: 'Tümü' },
      { key: 'legendary', label: '4★ Efsanevi' },
      { key: 'epic', label: '3★ Epik' },
      { key: 'rare', label: '2★ Nadir' },
      { key: 'common', label: '1★ Sıradan' }
    ];

    filtersEl.innerHTML = '';
    filterOpts.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card-filter-pill' + (battleState.pickerFilter === f.key ? ' is-active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        battleState.pickerFilter = f.key;
        renderLobby();
      });
      filtersEl.appendChild(btn);
    });

    gridEl.innerHTML = '';

    if (!activeId) {
      gridEl.innerHTML = `<div class="battle-picker-empty"><span>Kendi açık kartlarını görmek için yukarıdan profiline giriş yap.</span></div>`;
      return;
    }

    const ownedMetas = cards.getAllCardMetas()
      .filter((m) => ownedMap.has(m.bird.id))
      .sort((a, b) => (b.rarity.rank - a.rarity.rank) || (a.index - b.index));

    if (ownedMetas.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'battle-picker-empty';
      empty.innerHTML = `
        <span>Henüz açılmış kartın yok. Kartlar sekmesinden hoş geldin paketlerini açıp desteni kur!</span>
        <button type="button" class="btn btn-primary btn-sm" id="btn-battle-go-cards">Kartlara Git &amp; Paket Aç</button>
      `;
      gridEl.appendChild(empty);
      const goBtn = document.getElementById('btn-battle-go-cards');
      if (goBtn) {
        goBtn.addEventListener('click', () => {
          const app = getAppBridge();
          if (app) app.switchView('cards');
        });
      }
      return;
    }

    const filtered = battleState.pickerFilter === 'all'
      ? ownedMetas
      : ownedMetas.filter((m) => m.rarityKey === battleState.pickerFilter);

    if (filtered.length === 0) {
      gridEl.innerHTML = `<div class="battle-picker-empty"><span>Bu nadirlikte henüz açık kartın yok.</span></div>`;
      return;
    }

    const slotsLeft = 3 - battleState.draftDeck.length;
    const frag = document.createDocumentFragment();

    filtered.forEach((meta) => {
      const cost = cardCost(meta.rarityKey);
      const hp = cardHp(meta.rarityKey);
      const pickedIdx = battleState.draftDeck.indexOf(meta.bird.id);
      const isPicked = pickedIdx !== -1;
      // Check if adding this bird leaves at least 1★ per remaining empty slot
      const minFutureStars = Math.max(0, slotsLeft - 1);
      const wouldExceed = !isPicked && (battleState.draftDeck.length >= 3 || (currentCost + cost + minFutureStars) > 7);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-card' + (isPicked ? ' is-picked' : '') + (wouldExceed ? ' is-over-budget' : '');
      btn.dataset.rarity = meta.rarityKey;
      btn.innerHTML = `
        <div class="picker-card-media">
          <img src="${meta.bird.src}" alt="${meta.bird.name}" loading="lazy" />
          <span class="picker-card-cost">${cost}★</span>
          ${isPicked ? `<span class="picker-card-check">${pickedIdx + 1}</span>` : ''}
        </div>
        <span class="picker-card-name">${meta.bird.name}</span>
        <div class="picker-card-meta">
          <span>${hp} HP</span>
          <span>${TYPE_LABELS[meta.type.key] || meta.type.label}</span>
        </div>
      `;
      btn.addEventListener('click', () => toggleDraftBird(meta.bird.id));
      frag.appendChild(btn);
    });

    gridEl.appendChild(frag);
  }

  function toggleDraftBird(birdId) {
    const idx = battleState.draftDeck.indexOf(birdId);
    if (idx !== -1) {
      battleState.draftDeck.splice(idx, 1);
      battleState.draftDirty = true;
      renderLobby();
      return;
    }

    if (battleState.draftDeck.length >= 3) {
      toast('Destede en fazla 3 kuş olabilir. Değiştirmek için üstten bir kuşu çıkar.');
      return;
    }

    const meta = getMeta(birdId);
    const addCost = cardCost(meta ? meta.rarityKey : 'common');
    const curCost = getDeckTotalCost(battleState.draftDeck);
    const remainingSlotsAfter = 2 - battleState.draftDeck.length;

    if (curCost + addCost + remainingSlotsAfter > 7) {
      toast(`7★ bütçesi aşılıyor! (Kalan bütçe: ${7 - curCost}★)`);
      return;
    }

    battleState.draftDeck.push(birdId);
    battleState.draftDirty = true;
    renderLobby();
  }

  function renderRecentMatches() {
    const cardEl = document.getElementById('battle-recent-card');
    const listEl = document.getElementById('battle-recent-list');
    if (!cardEl || !listEl) return;

    const list = (battleState.hub && battleState.hub.recent_matches) || [];
    if (list.length === 0) {
      cardEl.classList.add('hidden');
      return;
    }

    cardEl.classList.remove('hidden');
    listEl.innerHTML = '';
    list.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'recent-match-row';
      const winText = m.winner_id ? `🏆 ${getProfileName(m.winner_id)} kazandı` : '🤝 Berabere';
      const winTeam = m.winner_id === m.p2_id ? (m.p2_team || []) : (m.p1_team || []);
      const thumbsHtml = winTeam.map((bid) => {
        const meta = getMeta(bid);
        return meta ? `<img src="${meta.bird.src}" alt="${meta.bird.name}" title="${meta.bird.name}" />` : '';
      }).join('');

      row.innerHTML = `
        <div>
          <div class="recent-match-winner">${winText}</div>
          <div class="recent-match-meta">${m.turn_number} tur • Canlı 1v1</div>
        </div>
        <div class="recent-match-thumbs">${thumbsHtml}</div>
      `;
      listEl.appendChild(row);
    });
  }

  // ==================== Waiting Room Rendering ====================

  function renderWaitingRoom(battle) {
    const titleEl = document.getElementById('battle-waiting-title');
    const descEl = document.getElementById('battle-waiting-desc');
    const teamEl = document.getElementById('battle-waiting-team');
    if (!titleEl || !descEl || !teamEl) return;

    const hostName = getProfileName(battle.p1_id);
    const partnerName = getProfileName(battle.p2_id);
    titleEl.textContent = `${partnerName} Bekleniyor...`;
    descEl.textContent = `${hostName} düello odasını açtı. ${partnerName} kendi telefonundan Savaş sekmesine girip "Düelloya Katıl" dediğinde savaş otomatik başlayacak.`;

    const team = (battle.state && battle.state.p1 && battle.state.p1.team) || [];
    teamEl.innerHTML = '';
    team.forEach((b) => {
      const meta = getMeta(b.bird_id);
      const chip = document.createElement('div');
      chip.className = 'waiting-team-chip';
      chip.innerHTML = `
        ${meta ? `<img src="${meta.bird.src}" alt="${b.name}" />` : ''}
        <span>${b.name}</span>
      `;
      teamEl.appendChild(chip);
    });
  }

  // ==================== Combat Arena Rendering ====================

  function renderEnergyBar(container, energy, fxOpts = {}) {
    if (!container) return;
    const spendStart = fxOpts.spendFrom || 0; // pips > energy && <= spendFrom get spend burst
    const drainFrom = fxOpts.drainFrom || 0;
    const gainFrom = fxOpts.gainFrom;         // pips > gainFrom && <= energy get gain pop
    let html = '';
    for (let i = 1; i <= 4; i++) {
      let cls = 'energy-pip';
      let styleAttr = '';
      if (spendStart > energy && i > energy && i <= spendStart) {
        cls += ' is-spending';
      } else if (drainFrom > energy && i > energy && i <= drainFrom) {
        cls += ' is-drained';
      } else if (i <= energy) {
        cls += ' is-filled';
        if (typeof gainFrom === 'number' && i > gainFrom) {
          cls += ' is-gaining';
          styleAttr = ` style="animation-delay:${(i - gainFrom - 1) * 90}ms"`;
        }
      }
      html += `<span class="${cls}"${styleAttr}></span>`;
    }
    html += `<span class="energy-label">${energy}/4 ⚡</span>`;
    container.innerHTML = html;
  }

  function spawnEnergyDelta(container, text, variant) {
    if (!container || !text) return;
    const pop = document.createElement('span');
    pop.className = `energy-delta-pop ${variant}`;
    pop.textContent = text;
    container.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
  }

  function renderRosterDots(container, team, activeIdx) {
    if (!container) return;
    container.innerHTML = '';
    (team || []).forEach((b, idx) => {
      const meta = getMeta(b.bird_id);
      const dot = document.createElement('span');
      dot.className = 'roster-dot' + (idx === activeIdx ? ' is-active' : '') + (b.hp <= 0 ? ' is-ko' : '');
      dot.title = `${b.name} (${b.hp}/${b.max_hp} HP)`;
      if (meta) {
        dot.innerHTML = `<img src="${meta.bird.src}" alt="${b.name}" />`;
      }
      container.appendChild(dot);
    });
  }

  function renderFighterCard(el, bird, otherBird, isPlayerSide) {
    if (!el || !bird) return;
    const meta = getMeta(bird.bird_id);
    const pct = Math.max(0, Math.min(100, Math.round((bird.hp / Math.max(1, bird.max_hp)) * 100)));
    const hpClass = pct <= 25 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
    const multMe = otherBird ? getElementMult(bird.type, otherBird.type) : 1;
    const multOpp = otherBird ? getElementMult(otherBird.type, bird.type) : 1;

    let matchupHtml = '';
    if (isPlayerSide && otherBird) {
      if (multMe > 1) {
        matchupHtml = `<span class="fighter-matchup-pill is-advantage">↑ +%25 Avantajlı</span>`;
      } else if (multOpp > 1) {
        matchupHtml = `<span class="fighter-matchup-pill is-disadvantage">↓ Rakip +%25</span>`;
      }
    }

    const buffs = [];
    if (bird.focused) buffs.push('<span class="fighter-buff-pill is-focus">✦ Odak +%25</span>');
    if ((bird.evade || 0) > 0) buffs.push(`<span class="fighter-buff-pill is-evade">💨 Kaçınma %${Math.round(bird.evade * 100)}</span>`);
    if (bird.weakened) buffs.push('<span class="fighter-buff-pill is-weak">↓ Zayıf -%25</span>');

    el.dataset.rarity = bird.rarity || 'common';
    el.innerHTML = `
      <div class="fighter-art">
        ${meta ? `<img src="${meta.bird.src}" alt="${bird.name}" />` : ''}
      </div>
      <div class="fighter-body">
        <div class="fighter-top-row">
          <div class="fighter-name-wrap">
            <span class="fighter-name">${bird.name}</span>
            <span class="battle-type-chip" data-type="${bird.type}">${getTypeIconHtml(bird.type)}<span>${TYPE_LABELS[bird.type] || bird.type}</span></span>
          </div>
          ${matchupHtml}
        </div>
        <div class="fighter-hp-row">
          <div class="fighter-hp-track">
            <div class="fighter-hp-trail" style="width: ${pct}%"></div>
            <div class="fighter-hp-fill ${hpClass}" style="width: ${pct}%"></div>
          </div>
          <span class="fighter-hp-num">${bird.hp} / ${bird.max_hp} HP</span>
        </div>
        ${buffs.length > 0 ? `<div class="fighter-buffs">${buffs.join('')}</div>` : ''}
      </div>
    `;
  }

  function renderArena(battle) {
    const mySide = getMySide(battle);
    const oppSide = mySide === 'p1' ? 'p2' : 'p1';
    const me = battle.state[mySide];
    const opp = battle.state[oppSide];
    const myBird = me.team[me.active];
    const oppBird = opp.team[opp.active];

    const myReady = mySide === 'p1' ? battle.p1_ready : battle.p2_ready;
    const oppReady = oppSide === 'p1' ? battle.p1_ready : battle.p2_ready;
    const isFinished = battle.status === 'finished';

    // Top badges
    const modeBadge = document.getElementById('battle-mode-badge');
    const turnBadge = document.getElementById('battle-turn-badge');
    const forfeitBtn = document.getElementById('btn-battle-forfeit');
    if (modeBadge) {
      modeBadge.className = 'battle-mode-badge' + (battleState.isDemo ? ' is-demo' : battle.mode === 'practice' ? ' is-practice' : '');
      modeBadge.textContent = battleState.isDemo ? 'DEMO ÖNİZLEME' : battle.mode === 'live' ? 'CANLI 1V1' : 'ANTRENMAN';
    }
    if (turnBadge) turnBadge.textContent = `Tur ${battle.turn_number}`;
    if (forfeitBtn) {
      forfeitBtn.textContent = isFinished ? 'Lobiye Dön' : (battle.mode === 'live' && !battleState.isDemo ? 'Teslim Ol' : 'Maçtan Çık');
    }

    // Names & Ready states
    document.getElementById('battle-opp-name').textContent = opp.name;
    document.getElementById('battle-me-name').textContent = me.name;

    const oppReadyEl = document.getElementById('battle-opp-ready');
    const meReadyEl = document.getElementById('battle-me-ready');
    if (oppReadyEl) {
      oppReadyEl.className = 'battle-ready-pill' + (oppReady ? ' is-locked' : '');
      oppReadyEl.textContent = isFinished ? 'Maç bitti' : (battle.mode === 'practice' ? 'Hazır ✓' : (oppReady ? 'Hamle kilitli ✓' : 'Düşünüyor...'));
    }
    if (meReadyEl) {
      meReadyEl.className = 'battle-ready-pill' + (myReady ? ' is-locked' : '');
      meReadyEl.textContent = isFinished ? 'Maç bitti' : (myReady ? 'Kilitlendi ✓' : 'Hamleni seç');
    }

    renderRosterDots(document.getElementById('battle-opp-roster'), opp.team, opp.active);
    renderRosterDots(document.getElementById('battle-me-roster'), me.team, me.active);
    renderEnergyBar(document.getElementById('battle-opp-energy'), opp.energy);
    renderEnergyBar(document.getElementById('battle-me-energy'), me.energy);

    renderFighterCard(document.getElementById('battle-opp-card'), oppBird, myBird, false);
    renderFighterCard(document.getElementById('battle-me-card'), myBird, oppBird, true);

    // Clash status & Combat log
    const statusEl = document.getElementById('battle-clash-status');
    const latestEl = document.getElementById('battle-log-latest');
    const histEl = document.getElementById('battle-log-history');
    const toggleBtn = document.getElementById('btn-battle-log-toggle');

    if (statusEl) {
      if (isFinished) {
        statusEl.textContent = battle.winner_id ? `🏆 ${getProfileName(battle.winner_id)} düelloyu kazandı!` : '🤝 Maç berabere bitti!';
      } else if (myReady) {
        statusEl.textContent = `Hamlen gizli kilitlendi! ${opp.name} hamlesini seçince tur açılacak...`;
      } else if (oppReady) {
        statusEl.textContent = `${opp.name} hamlesini kilitledi! Sıra sende — hamleni seç!`;
      } else {
        statusEl.textContent = 'Hamleni gizli seç — iki taraf aynı anda açılır!';
      }
    }

    const lastEvents = (battle.state.last_turn && battle.state.last_turn.events) || [];
    const history = battle.state.history || [];
    const revealEl = document.getElementById('battle-clash-reveal');
    if (revealEl && !battle.state.last_turn) {
      revealEl.classList.add('hidden');
      revealEl.innerHTML = '';
    }
    if (latestEl) {
      latestEl.textContent = lastEvents.length > 0
        ? lastEvents.slice(0, 2).join(' • ')
        : (history[0] || 'İlk tur başlıyor!');
    }
    if (histEl) {
      histEl.classList.toggle('hidden', !battleState.logExpanded);
      histEl.innerHTML = history.map((line) => `<div class="battle-log-line">• ${line}</div>`).join('');
    }
    if (toggleBtn) {
      toggleBtn.textContent = battleState.logExpanded ? 'Gizle' : 'Geçmiş';
    }

    // Action Pad vs Result Card
    const padEl = document.getElementById('battle-action-pad');
    const resEl = document.getElementById('battle-result-card');
    if (padEl) padEl.classList.toggle('hidden', isFinished);
    if (resEl) resEl.classList.toggle('hidden', !isFinished);

    if (isFinished) {
      renderMatchResult(battle);
    } else {
      renderActionPad(me, opp, myBird, oppBird, myReady);
    }
  }

  function renderActionPad(me, opp, myBird, oppBird, myReady) {
    const spec = getMoveSpec(myBird);
    const mult = getElementMult(myBird.type, oppBird.type);
    const focusMult = myBird.focused ? 1.25 : 1;
    const weakMult = myBird.weakened ? 0.75 : 1;
    const est1 = Math.round(spec.move1Dmg * mult * focusMult * weakMult);
    const est2 = Math.round(spec.move2Dmg * mult * focusMult * weakMult);
    const canAtk2 = me.energy >= spec.move2Cost;
    const livingBench = me.team
      .map((b, i) => ({ bird: b, index: i }))
      .filter((x) => x.index !== me.active && x.bird.hp > 0);
    const disabledAll = myReady || battleState.isBusy || battleState.isAnimating;
    const pendingType = battleState.myPendingMove && battleState.myPendingMove.type;

    const btn1 = document.getElementById('btn-act-attack1');
    const btn2 = document.getElementById('btn-act-attack2');
    const btnG = document.getElementById('btn-act-guard');
    const btnS = document.getElementById('btn-act-switch');

    if (btn1) {
      btn1.disabled = disabledAll;
      btn1.classList.toggle('is-picked-move', myReady && pendingType === 'attack1');
      btn1.innerHTML = `
        <div class="act-head">
          <span class="act-title">⚔ ${spec.move1Name}</span>
          <span class="act-cost">0⚡ · ${est1} Hsr</span>
        </div>
        <span class="act-sub">${spec.move1Note}${mult > 1 ? ' · +%25 Element!' : ''}</span>
      `;
    }

    if (btn2) {
      btn2.disabled = disabledAll || !canAtk2;
      btn2.classList.toggle('is-picked-move', myReady && pendingType === 'attack2');
      btn2.innerHTML = `
        <div class="act-head">
          <span class="act-title">✦ ${spec.move2Name}</span>
          <span class="act-cost is-energy">${spec.move2Cost}⚡ · ${est2} Hsr</span>
        </div>
        <span class="act-sub">${canAtk2 ? spec.move2Note : `${spec.move2Cost}⚡ enerji biriktir (şu an ${me.energy}⚡)`}</span>
      `;
    }

    if (btnG) {
      btnG.disabled = disabledAll;
      btnG.classList.toggle('is-picked-move', myReady && pendingType === 'guard');
      btnG.innerHTML = `
        <div class="act-head">
          <span class="act-title">🛡 Tüy Kalkanı</span>
          <span class="act-cost">+2⚡</span>
        </div>
        <span class="act-sub">Bu tur hasarı yarıya indirir ve ekstra enerji toplar.</span>
      `;
    }

    if (btnS) {
      btnS.disabled = disabledAll || livingBench.length === 0;
      btnS.classList.toggle('is-picked-move', myReady && pendingType === 'switch');
      btnS.innerHTML = `
        <div class="act-head">
          <span class="act-title">🔄 Kuş Değiştir</span>
          <span class="act-cost">${livingBench.length} yedek</span>
        </div>
        <span class="act-sub">${livingBench.length > 0 ? 'Öncelikli geçiş yap — element avantajı yakala!' : 'Yedekte canlı kuş kalmadı.'}</span>
      `;
    }

    // Inline bench switcher tray
    const tray = document.getElementById('battle-switch-tray');
    if (tray) {
      const showTray = battleState.switchTrayOpen && !disabledAll && livingBench.length > 0;
      tray.classList.toggle('hidden', !showTray);
      tray.innerHTML = '';
      if (showTray) {
        livingBench.forEach(({ bird, index }) => {
          const meta = getMeta(bird.bird_id);
          const hasAdv = getElementMult(bird.type, oppBird.type) > 1;
          const bBtn = document.createElement('button');
          bBtn.type = 'button';
          bBtn.className = 'switch-bird-btn';
          bBtn.innerHTML = `
            ${meta ? `<img src="${meta.bird.src}" alt="${bird.name}" />` : ''}
            <div class="switch-bird-info">
              <span class="switch-bird-name">${bird.name}${hasAdv ? ' · ↑+%25' : ''}</span>
              <span class="switch-bird-hp">${bird.hp}/${bird.max_hp} HP • ${TYPE_LABELS[bird.type] || bird.type}</span>
            </div>
          `;
          bBtn.addEventListener('click', () => handleSubmitMove({ type: 'switch', index }));
          tray.appendChild(bBtn);
        });
      }
    }
  }

  function renderMatchResult(battle) {
    const mySide = getMySide(battle);
    const myId = battle.state[mySide].id;
    const isWin = battle.winner_id === myId;
    const isDraw = !battle.winner_id;

    const badge = document.getElementById('battle-result-badge');
    const title = document.getElementById('battle-result-title');
    const desc = document.getElementById('battle-result-desc');
    const rematchBtn = document.getElementById('btn-battle-rematch');

    if (badge) {
      badge.className = 'battle-result-badge' + (isDraw ? ' is-draw' : isWin ? '' : ' is-loss');
      badge.textContent = isDraw ? 'BERABERE' : isWin ? 'ZAFER!' : 'YENİLGİ';
    }
    if (title) {
      title.textContent = isDraw
        ? 'İki Taraf Aynı Anda Düştü!'
        : `${getProfileName(battle.winner_id)} Kazandı!`;
    }
    if (desc) {
      desc.textContent = battleState.isDemo
        ? `Önizleme maçı ${battle.turn_number} turda tamamlandı!`
        : battle.mode === 'live'
          ? `Canlı 1v1 düello ${battle.turn_number} turda bitti ve skor tablosuna işlendi.`
          : `Antrenman maçı ${battle.turn_number} turda tamamlandı (skor tablosunu etkilemez).`;
    }
    if (rematchBtn) {
      rematchBtn.textContent = battleState.isDemo ? 'Demo Yeniden Başlat' : (battle.mode === 'live' ? 'Yeni Canlı Düello' : 'Tekrar Antrenman');
    }
  }

  // ==================== Choreographed Turn Clash Animations ====================

  function spawnFxPopup(layerEl, text, variant) {
    if (!layerEl || !text) return;
    const el = document.createElement('span');
    el.className = `battle-fx-pop ${variant}`;
    el.textContent = text;
    layerEl.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  function spawnImpactFX(layerEl, color, isHeavy) {
    if (!layerEl) return;
    const slash = document.createElement('span');
    slash.className = 'battle-impact-slash';
    slash.style.setProperty('--slash-col', color || '#facc15');
    layerEl.appendChild(slash);

    const ring = document.createElement('span');
    ring.className = 'battle-impact-ring';
    ring.style.setProperty('--slash-col', color || '#facc15');
    layerEl.appendChild(ring);

    if (isHeavy) {
      const slash2 = document.createElement('span');
      slash2.className = 'battle-impact-slash';
      slash2.style.setProperty('--slash-col', '#ffffff');
      slash2.style.transform = 'rotate(28deg)';
      layerEl.appendChild(slash2);
      setTimeout(() => slash2.remove(), 420);
    }

    setTimeout(() => { slash.remove(); ring.remove(); }, 480);
  }

  function spawnHealSparkles(layerEl) {
    if (!layerEl) return;
    for (let i = 0; i < 6; i++) {
      const sp = document.createElement('span');
      sp.className = 'battle-heal-spark';
      sp.textContent = '+';
      sp.style.setProperty('--hx', `${Math.round((Math.random() - 0.5) * 140)}px`);
      sp.style.animationDelay = `${i * 55}ms`;
      layerEl.appendChild(sp);
      setTimeout(() => sp.remove(), 950);
    }
  }

  function mountShieldDome(cardEl, shattered = false) {
    if (!cardEl) return null;
    const dome = document.createElement('div');
    dome.className = 'fighter-shield-dome' + (shattered ? ' is-shattering' : '');
    cardEl.appendChild(dome);
    setTimeout(() => dome.remove(), shattered ? 600 : 950);
    return dome;
  }

  function triggerCardAnim(cardEl, className, ms = 520, strikeColor = null) {
    if (!cardEl) return;
    if (strikeColor) cardEl.style.setProperty('--strike-col', strikeColor);
    cardEl.classList.remove(className);
    void cardEl.offsetWidth;
    cardEl.classList.add(className);
    setTimeout(() => cardEl.classList.remove(className), ms);
  }

  function animateHpTransition(cardEl, fromHp, toHp, maxHp) {
    if (!cardEl) return;
    const fill = cardEl.querySelector('.fighter-hp-fill');
    const trail = cardEl.querySelector('.fighter-hp-trail');
    const numEl = cardEl.querySelector('.fighter-hp-num');
    const fromPct = Math.max(0, Math.min(100, Math.round((fromHp / Math.max(1, maxHp)) * 100)));
    const toPct = Math.max(0, Math.min(100, Math.round((toHp / Math.max(1, maxHp)) * 100)));

    if (trail) {
      trail.style.transition = 'none';
      trail.style.width = `${fromPct}%`;
      void trail.offsetWidth;
      trail.style.transition = '';
      trail.style.width = `${toPct}%`;
    }
    if (fill) {
      fill.style.width = `${toPct}%`;
      fill.classList.toggle('is-low', toPct <= 25);
      fill.classList.toggle('is-mid', toPct > 25 && toPct <= 50);
    }
    if (numEl && fromHp !== toHp) {
      const start = performance.now();
      const dur = 360;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = Math.round(fromHp + (toHp - fromHp) * eased);
        numEl.textContent = `${cur} / ${maxHp} HP`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  function describeRevealedAction(action, bird) {
    const spec = getMoveSpec(bird);
    if (action === 'attack1') return `⚔ ${spec.move1Name}`;
    if (action === 'attack2') return `✦ ${spec.move2Name} (-${spec.move2Cost}⚡)`;
    if (action === 'guard') return '🛡 Tüy Kalkanı (+2⚡)';
    if (action === 'switch') return '🔄 Kuş Değiştirdi';
    return '⚔ Saldırı';
  }

  function playChoreographedTurn(prevBattle, nextBattle) {
    const lt = nextBattle && nextBattle.state && nextBattle.state.last_turn;
    if (!lt || !prevBattle || !prevBattle.state) {
      renderAllBattleUI();
      return;
    }

    clearAnimTimers();
    battleState.isAnimating = true;

    const mySide = getMySide(nextBattle);
    const oppSide = mySide === 'p1' ? 'p2' : 'p1';

    const prevMe = prevBattle.state[mySide];
    const prevOpp = prevBattle.state[oppSide];
    const nextMe = nextBattle.state[mySide];
    const nextOpp = nextBattle.state[oppSide];

    const myAct = mySide === 'p1' ? lt.p1_action : lt.p2_action;
    const oppAct = mySide === 'p1' ? lt.p2_action : lt.p1_action;
    const myDmgTaken = mySide === 'p1' ? lt.p1_dmg_taken : lt.p2_dmg_taken;
    const oppDmgTaken = mySide === 'p1' ? lt.p2_dmg_taken : lt.p1_dmg_taken;
    const myHeal = mySide === 'p1' ? lt.p1_heal : lt.p2_heal;
    const oppHeal = mySide === 'p1' ? lt.p2_heal : lt.p1_heal;
    const myTag = mySide === 'p1' ? lt.p1_tag : lt.p2_tag;
    const oppTag = mySide === 'p1' ? lt.p2_tag : lt.p1_tag;
    const myKo = mySide === 'p1' ? lt.p1_ko : lt.p2_ko;
    const oppKo = mySide === 'p1' ? lt.p2_ko : lt.p1_ko;

    // Identify acting birds (after switch if any)
    const myActingIdx = myAct === 'switch' ? nextMe.active : prevMe.active;
    const oppActingIdx = oppAct === 'switch' ? nextOpp.active : prevOpp.active;
    const myPrevBird = prevMe.team[myActingIdx] || prevMe.team[prevMe.active];
    const oppPrevBird = prevOpp.team[oppActingIdx] || prevOpp.team[prevOpp.active];
    const myPostBird = nextMe.team[myActingIdx] || nextMe.team[nextMe.active];
    const oppPostBird = nextOpp.team[oppActingIdx] || nextOpp.team[nextOpp.active];

    const mySpendCost = myAct === 'attack2' ? (myPrevBird.rarity === 'legendary' ? 3 : 2) : 0;
    const oppSpendCost = oppAct === 'attack2' ? (oppPrevBird.rarity === 'legendary' ? 3 : 2) : 0;
    const myEnergyAfterSpend = Math.max(0, prevMe.energy - mySpendCost);
    const oppEnergyAfterSpend = Math.max(0, prevOpp.energy - oppSpendCost);
    const oppDrainedMe = oppAct === 'attack1' && oppPrevBird.bird_id === 'bird-56';
    const meDrainedOpp = myAct === 'attack1' && myPrevBird.bird_id === 'bird-56';

    // Lock UI controls immediately while keeping pre-turn visuals mounted
    renderScoreboardAndAuth();
    const padEl = document.getElementById('battle-action-pad');
    if (padEl) padEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });

    const stageEl = document.querySelector('#battle-arena .battle-stage');
    const myCard = document.getElementById('battle-me-card');
    const oppCard = document.getElementById('battle-opp-card');
    const myFx = document.getElementById('battle-me-fx');
    const oppFx = document.getElementById('battle-opp-fx');
    const myEnergyEl = document.getElementById('battle-me-energy');
    const oppEnergyEl = document.getElementById('battle-opp-energy');
    const revealEl = document.getElementById('battle-clash-reveal');
    const latestEl = document.getElementById('battle-log-latest');

    // BEAT 0 (0ms): Reveal both secret moves side by side!
    if (revealEl) {
      revealEl.classList.remove('hidden');
      revealEl.innerHTML = `
        <span class="clash-move-pill is-me">${nextMe.name}: ${describeRevealedAction(myAct, myPrevBird)}</span>
        <span class="clash-move-vs">VS</span>
        <span class="clash-move-pill">${nextOpp.name}: ${describeRevealedAction(oppAct, oppPrevBird)}</span>
      `;
    }
    if (latestEl && Array.isArray(lt.events) && lt.events.length > 0) {
      latestEl.textContent = lt.events.slice(0, 2).join(' • ');
    }

    // BEAT 1 (60ms): Energy Spend Burst + Switches + Guard Shield Dome
    scheduleAnim(() => {
      if (mySpendCost > 0) {
        renderEnergyBar(myEnergyEl, myEnergyAfterSpend, { spendFrom: prevMe.energy });
        triggerCardAnim(myEnergyEl, 'is-spending-bar', 560);
        spawnEnergyDelta(myEnergyEl, `-${mySpendCost}⚡`, 'is-spend');
        BattleSfx.play('energySpend');
      }
      if (oppSpendCost > 0) {
        renderEnergyBar(oppEnergyEl, oppEnergyAfterSpend, { spendFrom: prevOpp.energy });
        triggerCardAnim(oppEnergyEl, 'is-spending-bar', 560);
        spawnEnergyDelta(oppEnergyEl, `-${oppSpendCost}⚡`, 'is-spend');
        if (mySpendCost === 0) BattleSfx.play('energySpend');
      }

      if (myAct === 'switch') {
        triggerCardAnim(myCard, 'is-switch-out', 220);
        scheduleAnim(() => {
          renderFighterCard(myCard, myPrevBird, oppPrevBird, true);
          triggerCardAnim(myCard, 'is-switch-in', 360);
          spawnFxPopup(myFx, '🔄 DEĞİŞTİ', 'is-shield');
        }, 180);
      }
      if (oppAct === 'switch') {
        triggerCardAnim(oppCard, 'is-switch-out', 220);
        scheduleAnim(() => {
          renderFighterCard(oppCard, oppPrevBird, myPrevBird, false);
          triggerCardAnim(oppCard, 'is-switch-in', 360);
          spawnFxPopup(oppFx, '🔄 DEĞİŞTİ', 'is-shield');
        }, 180);
      }

      if (myAct === 'guard') {
        triggerCardAnim(myCard, 'is-shield', 880);
        mountShieldDome(myCard, false);
        spawnFxPopup(myFx, '🛡 KALKAN', 'is-shield');
        BattleSfx.play('shield');
      }
      if (oppAct === 'guard') {
        triggerCardAnim(oppCard, 'is-shield', 880);
        mountShieldDome(oppCard, false);
        spawnFxPopup(oppFx, '🛡 KALKAN', 'is-shield');
        if (myAct !== 'guard') BattleSfx.play('shield');
      }
    }, 60);

    // BEAT 2 (300ms): Attack Lunges -> Impact Slash, Guard Shatter, Evade, Trail HP Drop & Arena Shake
    scheduleAnim(() => {
      const myColor = TYPE_COLORS[myPrevBird.type] || '#60a5fa';
      const oppColor = TYPE_COLORS[oppPrevBird.type] || '#a855f7';

      if (myAct === 'attack1' || myAct === 'attack2') {
        triggerCardAnim(myCard, 'is-strike-up', 460, myColor);
      }
      if (oppAct === 'attack1' || oppAct === 'attack2') {
        triggerCardAnim(oppCard, 'is-strike-down', 460, oppColor);
      }

      // Impact moment (+150ms into lunge)
      scheduleAnim(() => {
        let anyHeavy = false;
        let anyHit = false;

        // Player hitting Opponent
        if (myAct === 'attack1' || myAct === 'attack2') {
          if (oppTag === 'KAÇINDI!') {
            triggerCardAnim(oppCard, 'is-evade-dodge', 480);
            spawnFxPopup(oppFx, '💨 KAÇINDI!', 'is-shield');
            BattleSfx.play('evade');
          } else if (oppDmgTaken > 0) {
            const isHeavy = oppDmgTaken >= 100 || oppTag === 'KALKAN KIRILDI!' || oppTag === 'KRİTİK!';
            if (isHeavy) anyHeavy = true;
            else anyHit = true;

            if (oppTag === 'KALKAN KIRILDI!') {
              mountShieldDome(oppCard, true);
              BattleSfx.play('shatter');
            }

            spawnImpactFX(oppFx, myColor, isHeavy);
            triggerCardAnim(oppCard, isHeavy ? 'is-hit-heavy' : 'is-hit', isHeavy ? 560 : 460);
            animateHpTransition(oppCard, oppPrevBird.hp, Math.max(0, oppPrevBird.hp - oppDmgTaken), oppPrevBird.max_hp);
            spawnFxPopup(oppFx, `-${oppDmgTaken}`, isHeavy ? 'is-dmg is-heavy' : 'is-dmg');
            if (oppTag && oppTag !== 'KALKAN') spawnFxPopup(oppFx, oppTag, 'is-tag');
          }
          if (meDrainedOpp) {
            triggerCardAnim(oppEnergyEl, 'is-drained-bar', 540);
            renderEnergyBar(oppEnergyEl, Math.max(0, oppEnergyAfterSpend - 1), { drainFrom: oppEnergyAfterSpend });
            spawnEnergyDelta(oppEnergyEl, '-1⚡ ÇALINDI!', 'is-drain');
            BattleSfx.play('energyDrain');
          }
        }

        // Opponent hitting Player
        if (oppAct === 'attack1' || oppAct === 'attack2') {
          if (myTag === 'KAÇINDI!') {
            triggerCardAnim(myCard, 'is-evade-dodge', 480);
            spawnFxPopup(myFx, '💨 KAÇINDI!', 'is-shield');
            BattleSfx.play('evade');
          } else if (myDmgTaken > 0) {
            const isHeavy = myDmgTaken >= 100 || myTag === 'KALKAN KIRILDI!' || myTag === 'KRİTİK!';
            if (isHeavy) anyHeavy = true;
            else anyHit = true;

            if (myTag === 'KALKAN KIRILDI!') {
              mountShieldDome(myCard, true);
              BattleSfx.play('shatter');
            }

            spawnImpactFX(myFx, oppColor, isHeavy);
            triggerCardAnim(myCard, isHeavy ? 'is-hit-heavy' : 'is-hit', isHeavy ? 560 : 460);
            animateHpTransition(myCard, myPrevBird.hp, Math.max(0, myPrevBird.hp - myDmgTaken), myPrevBird.max_hp);
            spawnFxPopup(myFx, `-${myDmgTaken}`, isHeavy ? 'is-dmg is-heavy' : 'is-dmg');
            if (myTag && myTag !== 'KALKAN') spawnFxPopup(myFx, myTag, 'is-tag');
          }
          if (oppDrainedMe) {
            triggerCardAnim(myEnergyEl, 'is-drained-bar', 540);
            renderEnergyBar(myEnergyEl, Math.max(0, myEnergyAfterSpend - 1), { drainFrom: myEnergyAfterSpend });
            spawnEnergyDelta(myEnergyEl, '-1⚡ ÇALINDI!', 'is-drain');
            BattleSfx.play('energyDrain');
          }
        }

        if (anyHeavy) {
          triggerCardAnim(stageEl, 'is-heavy-shake', 460);
          BattleSfx.play('heavyHit');
        } else if (anyHit) {
          triggerCardAnim(stageEl, 'is-light-shake', 300);
          BattleSfx.play('hit');
        }
      }, 150);
    }, 300);

    // BEAT 3 (760ms): Healing Sparkles & Knockout Falls
    scheduleAnim(() => {
      if (myHeal > 0) {
        triggerCardAnim(myCard, 'is-heal', 750);
        spawnHealSparkles(myFx);
        spawnFxPopup(myFx, `+${myHeal} HP`, 'is-heal');
        animateHpTransition(myCard, Math.max(0, myPrevBird.hp - myDmgTaken), myPostBird.hp, myPrevBird.max_hp);
        BattleSfx.play('heal');
      }
      if (oppHeal > 0) {
        triggerCardAnim(oppCard, 'is-heal', 750);
        spawnHealSparkles(oppFx);
        spawnFxPopup(oppFx, `+${oppHeal} HP`, 'is-heal');
        animateHpTransition(oppCard, Math.max(0, oppPrevBird.hp - oppDmgTaken), oppPostBird.hp, oppPrevBird.max_hp);
        if (myHeal === 0) BattleSfx.play('heal');
      }

      if (myKo) {
        triggerCardAnim(myCard, 'is-ko-fall', 480);
        spawnFxPopup(myFx, '💥 NAKAVT!', 'is-ko');
      }
      if (oppKo) {
        triggerCardAnim(oppCard, 'is-ko-fall', 480);
        spawnFxPopup(oppFx, '💥 NAKAVT!', 'is-ko');
      }
    }, 760);

    // BEAT 4 (1040ms): End-of-Turn Energy Recharge Pop (+1⚡ / +2⚡)!
    scheduleAnim(() => {
      const myBeforeGain = Math.max(0, myEnergyAfterSpend - (oppDrainedMe ? 1 : 0));
      const oppBeforeGain = Math.max(0, oppEnergyAfterSpend - (meDrainedOpp ? 1 : 0));
      const myGain = nextMe.energy - myBeforeGain;
      const oppGain = nextOpp.energy - oppBeforeGain;

      if (myGain > 0) {
        renderEnergyBar(myEnergyEl, nextMe.energy, { gainFrom: myBeforeGain });
        triggerCardAnim(myEnergyEl, 'is-gaining-bar', 560);
        spawnEnergyDelta(myEnergyEl, `+${myGain}⚡`, 'is-gain');
        BattleSfx.play('energyGain');
      }
      if (oppGain > 0) {
        renderEnergyBar(oppEnergyEl, nextOpp.energy, { gainFrom: oppBeforeGain });
        triggerCardAnim(oppEnergyEl, 'is-gaining-bar', 560);
        spawnEnergyDelta(oppEnergyEl, `+${oppGain}⚡`, 'is-gain');
      }
    }, 1040);

    // BEAT 5 (1340ms): Finalize exact post-turn state & unlock action pad
    scheduleAnim(() => {
      battleState.isAnimating = false;
      renderAllBattleUI();
      if (myKo && nextBattle.status === 'active') triggerCardAnim(document.getElementById('battle-me-card'), 'is-switch-in', 360);
      if (oppKo && nextBattle.status === 'active') triggerCardAnim(document.getElementById('battle-opp-card'), 'is-switch-in', 360);
      if (nextBattle.status === 'finished') {
        const myId = nextMe.id;
        if (nextBattle.winner_id === myId) BattleSfx.play('victory');
      }
    }, 1340);
  }

  // ==================== Master Render ====================

  function renderAllBattleUI() {
    renderScoreboardAndAuth();
    renderLiveBanner();

    const lobbyEl = document.getElementById('battle-lobby');
    const waitEl = document.getElementById('battle-waiting');
    const arenaEl = document.getElementById('battle-arena');
    const heroEl = document.getElementById('battle-scoreboard-card');
    if (!lobbyEl || !waitEl || !arenaEl) return;

    const b = battleState.currentBattle;
    const inActiveArena = Boolean(b && b.status !== 'cancelled' && b.status !== 'waiting');
    if (heroEl) heroEl.classList.toggle('is-compact', inActiveArena);
    if (!b || b.status === 'cancelled') {
      battleState.currentBattle = null;
      lobbyEl.classList.remove('hidden');
      waitEl.classList.add('hidden');
      arenaEl.classList.add('hidden');
      renderLobby();
    } else if (b.status === 'waiting') {
      lobbyEl.classList.add('hidden');
      waitEl.classList.remove('hidden');
      arenaEl.classList.add('hidden');
      renderWaitingRoom(b);
    } else {
      lobbyEl.classList.add('hidden');
      waitEl.classList.add('hidden');
      arenaEl.classList.remove('hidden');
      renderArena(b);
    }
  }

  // ==================== User Actions (Supabase RPCs) ====================

  async function saveDeckIfNeeded() {
    const cards = getCardsBridge();
    const token = cards ? cards.getSessionToken() : null;
    if (!token) {
      if (cards) cards.openLoginModal();
      return false;
    }

    const res = await callBattleRpc('save_battle_deck', {
      p_session_token: token,
      p_card_ids: battleState.draftDeck
    });
    if (!res || !res.ok) {
      toast((res && res.error) || 'Deste kaydedilemedi');
      return false;
    }
    battleState.draftDirty = false;
    if (battleState.hub && battleState.hub.decks) {
      battleState.hub.decks[res.profile_id] = battleState.draftDeck.slice();
    }
    return true;
  }

  async function handleSaveDeck() {
    if (battleState.isBusy) return;
    battleState.isBusy = true;
    renderLobby();
    try {
      const ok = await saveDeckIfNeeded();
      if (ok) toast('7★ Savaş desten kaydedildi!');
    } catch {
      toast('Deste kaydedilirken hata oluştu');
    } finally {
      battleState.isBusy = false;
      renderAllBattleUI();
    }
  }

  async function handleStartBattle(mode) {
    if (battleState.isBusy) return;
    const cards = getCardsBridge();
    const token = cards ? cards.getSessionToken() : null;
    if (!token) {
      if (cards) cards.openLoginModal();
      return;
    }

    battleState.isBusy = true;
    renderAllBattleUI();
    try {
      // Auto-save valid draft deck first if edited
      if (battleState.draftDeck.length === 3 && getDeckTotalCost(battleState.draftDeck) <= 7) {
        const savedOk = await saveDeckIfNeeded();
        if (!savedOk) return;
      }

      const res = await callBattleRpc('start_battle', {
        p_session_token: token,
        p_mode: mode
      });
      if (!res || !res.ok) {
        toast((res && res.error) || 'Savaş başlatılamadı');
        return;
      }

      applyBattleSnapshot(res.battle, null);
      if (mode === 'live') {
        toast(res.joined ? 'Canlı düelloya katıldın! Tur 1 başlıyor!' : 'Canlı düello odası açıldı!');
      } else {
        toast('Antrenman maçı başladı!');
      }
      renderAllBattleUI();
      schedulePolling();
    } catch {
      toast('Savaş başlatılamadı, tekrar dene');
    } finally {
      battleState.isBusy = false;
      renderAllBattleUI();
    }
  }

  async function handleSubmitMove(move) {
    if (battleState.isBusy || !battleState.currentBattle) return;

    if (battleState.isDemo) {
      resolveLocalDemoTurn(move);
      return;
    }

    const cards = getCardsBridge();
    const token = cards ? cards.getSessionToken() : null;
    if (!token) return;

    battleState.isBusy = true;
    battleState.switchTrayOpen = false;
    renderAllBattleUI();

    try {
      const res = await callBattleRpc('submit_battle_move', {
        p_session_token: token,
        p_battle_id: battleState.currentBattle.id,
        p_move: move
      });

      if (!res || !res.ok) {
        toast((res && res.error) || 'Hamle gönderilemedi');
        if (res && res.battle) applyBattleSnapshot(res.battle, null);
        return;
      }

      const animating = applyBattleSnapshot(res.battle, res.resolved ? null : (res.my_pending_move || move));
      if (!res.resolved) {
        toast('Hamlen gizli kilitlendi!');
      } else if (res.battle && res.battle.status === 'finished') {
        setTimeout(() => fetchBattleHub(true), 1450);
      }
      if (!animating) renderAllBattleUI();
      schedulePolling();
    } catch {
      toast('Hamle gönderilirken bağlantı hatası oluştu');
      renderAllBattleUI();
    } finally {
      battleState.isBusy = false;
      if (!battleState.isAnimating) renderAllBattleUI();
    }
  }

  async function handleCancelOrForfeit() {
    const b = battleState.currentBattle;
    if (!b || battleState.isBusy) return;

    if (battleState.isDemo) {
      battleState.isDemo = false;
      battleState.currentBattle = null;
      fetchBattleHub(true);
      return;
    }

    if (b.status === 'finished') {
      battleState.currentBattle = null;
      battleState.myPendingMove = null;
      fetchBattleHub(true);
      return;
    }

    if (b.mode === 'live' && b.status === 'active') {
      const app = getAppBridge();
      if (app && typeof app.openConfirm === 'function') {
        const ok = await app.openConfirm(
          'Düellodan Çekil',
          'Canlı 1v1 düellodan çekilirsen rakibin hükmen kazanır ve skor tablosuna işlenir.',
          'Teslim Ol'
        );
        if (!ok) return;
      }
    }

    const cards = getCardsBridge();
    const token = cards ? cards.getSessionToken() : null;
    if (!token) return;

    battleState.isBusy = true;
    try {
      const res = await callBattleRpc('cancel_or_forfeit_battle', {
        p_session_token: token,
        p_battle_id: b.id
      });
      if (res && res.ok && res.battle && res.battle.status === 'finished') {
        applyBattleSnapshot(res.battle, null);
        fetchBattleHub(true);
      } else {
        battleState.currentBattle = null;
        battleState.myPendingMove = null;
        toast('Maç iptal edildi');
        fetchBattleHub(true);
      }
    } catch {
      toast('İşlem yapılamadı');
    } finally {
      battleState.isBusy = false;
      renderAllBattleUI();
    }
  }

  // ==================== Interactive ?demo=battle Local Sandbox ====================

  function buildDemoBird(birdId) {
    const meta = getMeta(birdId);
    const rarity = meta ? meta.rarityKey : 'common';
    const hp = cardHp(rarity);
    return {
      bird_id: birdId,
      name: meta ? meta.bird.name : birdId,
      rarity,
      type: meta ? meta.type.key : 'sky',
      cost: cardCost(rarity),
      max_hp: hp,
      hp,
      evade: 0,
      focused: false,
      weakened: false
    };
  }

  function startDemoBattle() {
    clearAnimTimers();
    stopPolling();
    battleState.isDemo = true;
    battleState.switchTrayOpen = false;
    battleState.logExpanded = false;
    battleState.lastAnimatedTurn = 0;

    // 7★ legal teams featuring exclusive Legendaries (bird-02 Şpagatçı vs bird-56 Camdaki Yansıma!)
    const demoBattle = {
      id: 'demo-battle-local',
      mode: 'practice',
      p1_id: 'omerkus',
      p2_id: 'cansukus',
      status: 'active',
      turn_number: 1,
      p1_ready: false,
      p2_ready: false,
      winner_id: null,
      state: {
        p1: {
          id: 'omerkus',
          name: 'Ömerkuş',
          active: 0,
          energy: 3, // Start demo at 3⚡ so Legendary Ulti is immediately testable!
          team: [buildDemoBird('bird-02'), buildDemoBird('bird-06'), buildDemoBird('bird-03')]
        },
        p2: {
          id: 'cansukus',
          name: 'Cansukuş',
          active: 0,
          energy: 2,
          team: [buildDemoBird('bird-56'), buildDemoBird('bird-16'), buildDemoBird('bird-05')]
        },
        last_turn: null,
        history: ['Demo arena hazır! Kuş #02 (Şpagatçı) vs Kuş #56 (Camdaki Yansıma) — bir hamle seç!']
      }
    };

    battleState.currentBattle = demoBattle;
    const app = getAppBridge();
    if (app) app.switchView('battle');
    renderAllBattleUI();
  }

  function resolveLocalDemoTurn(m1) {
    const b = battleState.currentBattle;
    if (!b || b.status !== 'active') return;

    const p1 = JSON.parse(JSON.stringify(b.state.p1));
    const p2 = JSON.parse(JSON.stringify(b.state.p2));

    // Simple AI pick for demo
    const oppActive = p2.team[p2.active];
    const oppCost2 = oppActive.rarity === 'legendary' ? 3 : 2;
    let m2 = { type: 'attack1' };
    if (p2.energy >= oppCost2 && Math.random() < 0.7) m2 = { type: 'attack2' };
    else if (Math.random() < 0.25) m2 = { type: 'guard' };

    const events = [];
    let g1 = false, g2 = false;
    let tag1 = '', tag2 = '';
    let dmg1to2 = 0, dmg2to1 = 0, heal1 = 0, heal2 = 0;

    if (m1.type === 'switch' && p1.team[m1.index] && p1.team[m1.index].hp > 0) {
      p1.active = m1.index;
      tag1 = 'DEĞİŞTİ';
      events.push(`${p1.name}, ${p1.team[p1.active].name} kuşunu sahaya sürdü!`);
    }
    if (m1.type === 'guard') { g1 = true; tag1 = 'KALKAN'; events.push(`${p1.name} Tüy Kalkanı açtı!`); }
    if (m2.type === 'guard') { g2 = true; tag2 = 'KALKAN'; events.push(`${p2.name} Tüy Kalkanı açtı!`); }

    const b1 = p1.team[p1.active];
    const b2 = p2.team[p2.active];

    const runAtk = (act, atkSide, atkBird, defBird, defGuarded) => {
      const spec = getMoveSpec(atkBird);
      const isHeavy = act === 'attack2' && atkSide.energy >= spec.move2Cost;
      if (isHeavy) atkSide.energy -= spec.move2Cost;
      const base = isHeavy ? spec.move2Dmg : spec.move1Dmg;
      const breaksGuard = isHeavy && atkBird.bird_id === 'bird-02';
      let mult = getElementMult(atkBird.type, defBird.type);
      if (defGuarded && !breaksGuard) mult *= 0.5;
      const dmg = Math.max(1, Math.round(base * mult));
      let tag = '';
      if (defGuarded && breaksGuard) tag = 'KALKAN KIRILDI!';
      else if (getElementMult(atkBird.type, defBird.type) > 1) tag = 'SÜPER ETKİLİ!';
      events.push(`${atkSide.name} (${atkBird.name}) ${dmg} hasar vurdu!`);
      return { dmg, tag };
    };

    if (m1.type === 'attack1' || m1.type === 'attack2') {
      const r = runAtk(m1.type, p1, b1, b2, g2);
      dmg1to2 = r.dmg;
      if (r.tag) tag2 = r.tag;
    }
    if (m2.type === 'attack1' || m2.type === 'attack2') {
      const r = runAtk(m2.type, p2, b2, b1, g1);
      dmg2to1 = r.dmg;
      if (r.tag) tag1 = r.tag;
    }

    b1.hp = Math.max(0, b1.hp - dmg2to1 + heal1);
    b2.hp = Math.max(0, b2.hp - dmg1to2 + heal2);

    let ko1 = false, ko2 = false;
    if (b1.hp <= 0) {
      ko1 = true;
      const nxt = p1.team.findIndex((x) => x.hp > 0);
      if (nxt !== -1) p1.active = nxt;
      events.push(`${b1.name} nakavt oldu!`);
    }
    if (b2.hp <= 0) {
      ko2 = true;
      const nxt = p2.team.findIndex((x) => x.hp > 0);
      if (nxt !== -1) p2.active = nxt;
      events.push(`${b2.name} nakavt oldu!`);
    }

    const drainFrom1 = m2.type === 'attack1' && b2.bird_id === 'bird-56' ? 1 : 0;
    const drainFrom2 = m1.type === 'attack1' && b1.bird_id === 'bird-56' ? 1 : 0;
    p1.energy = Math.max(0, Math.min(4, p1.energy + (g1 ? 2 : 1) - drainFrom1));
    p2.energy = Math.max(0, Math.min(4, p2.energy + (g2 ? 2 : 1) - drainFrom2));

    const alive1 = p1.team.filter((x) => x.hp > 0).length;
    const alive2 = p2.team.filter((x) => x.hp > 0).length;
    let status = 'active', winner = null;
    if (alive1 === 0 && alive2 === 0) { status = 'finished'; winner = null; }
    else if (alive1 === 0) { status = 'finished'; winner = p2.id; }
    else if (alive2 === 0) { status = 'finished'; winner = p1.id; }

    const prevTurn = b.turn_number;
    const nextBattle = {
      ...b,
      status,
      winner_id: winner,
      turn_number: status === 'active' ? prevTurn + 1 : prevTurn,
      state: {
        p1,
        p2,
        last_turn: {
          turn: prevTurn,
          p1_action: m1.type,
          p2_action: m2.type,
          p1_dmg_taken: dmg2to1,
          p2_dmg_taken: dmg1to2,
          p1_heal: heal1,
          p2_heal: heal2,
          p1_tag: tag1,
          p2_tag: tag2,
          p1_ko: ko1,
          p2_ko: ko2,
          events
        },
        history: [...events, ...(b.state.history || [])].slice(0, 10)
      }
    };

    const animating = applyBattleSnapshot(nextBattle, null);
    if (!animating) renderAllBattleUI();
  }

  // ==================== Event Wiring & Init ====================

  function updateSfxButtonUI() {
    const btn = document.getElementById('btn-battle-sfx');
    if (!btn) return;
    btn.textContent = BattleSfx.enabled ? '🔊 Ses Açık' : '🔇 Sessiz';
    btn.setAttribute('aria-pressed', String(BattleSfx.enabled));
  }

  function wireBattleEvents() {
    updateSfxButtonUI();
    const sfxBtn = document.getElementById('btn-battle-sfx');
    if (sfxBtn) {
      sfxBtn.addEventListener('click', () => {
        BattleSfx.enabled = !BattleSfx.enabled;
        try { localStorage.setItem(SFX_KEY, BattleSfx.enabled ? '1' : '0'); } catch {}
        updateSfxButtonUI();
        if (BattleSfx.enabled) BattleSfx.play('energyGain');
      });
    }

    document.getElementById('btn-battle-rules').addEventListener('click', () => {
      const app = getAppBridge();
      if (app) app.openModal('modal-battle-rules');
    });

    document.getElementById('btn-battle-refresh').addEventListener('click', () => fetchBattleHub(false));
    document.getElementById('btn-battle-save-deck').addEventListener('click', handleSaveDeck);
    document.getElementById('btn-battle-start-live').addEventListener('click', () => handleStartBattle('live'));
    document.getElementById('btn-battle-start-practice').addEventListener('click', () => handleStartBattle('practice'));
    document.getElementById('btn-battle-cancel-wait').addEventListener('click', handleCancelOrForfeit);
    document.getElementById('btn-battle-forfeit').addEventListener('click', handleCancelOrForfeit);

    document.getElementById('btn-act-attack1').addEventListener('click', () => handleSubmitMove({ type: 'attack1' }));
    document.getElementById('btn-act-attack2').addEventListener('click', () => handleSubmitMove({ type: 'attack2' }));
    document.getElementById('btn-act-guard').addEventListener('click', () => handleSubmitMove({ type: 'guard' }));
    document.getElementById('btn-act-switch').addEventListener('click', () => {
      battleState.switchTrayOpen = !battleState.switchTrayOpen;
      renderAllBattleUI();
    });

    document.getElementById('btn-battle-log-toggle').addEventListener('click', () => {
      battleState.logExpanded = !battleState.logExpanded;
      renderAllBattleUI();
    });

    document.getElementById('btn-battle-rematch').addEventListener('click', () => {
      if (battleState.isDemo) {
        startDemoBattle();
        return;
      }
      const prevMode = (battleState.currentBattle && battleState.currentBattle.mode) || 'live';
      battleState.currentBattle = null;
      handleStartBattle(prevMode);
    });

    document.getElementById('btn-battle-back-lobby').addEventListener('click', () => {
      battleState.isDemo = false;
      battleState.currentBattle = null;
      battleState.myPendingMove = null;
      fetchBattleHub(true);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopPolling();
      } else {
        const battleView = document.getElementById('view-battle');
        if (battleView && !battleView.classList.contains('hidden')) {
          fetchBattleHub(true);
        }
      }
    });
  }

  function initBattle() {
    wireBattleEvents();
    renderAllBattleUI();

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('demo') === 'battle') {
        let tries = 0;
        const waitForBirds = () => {
          const app = getAppBridge();
          if (app && app.getBirds && app.getBirds().length > 0) {
            startDemoBattle();
          } else if (tries < 40) {
            tries += 1;
            setTimeout(waitForBirds, 50);
          }
        };
        waitForBirds();
      }
    } catch {}
  }

  window.KuskitoBattle = {
    onEnter() {
      if (battleState.isDemo) {
        renderAllBattleUI();
        return;
      }
      const cards = getCardsBridge();
      if (cards) cards.syncCloud(true);
      fetchBattleHub(true);
    },
    onLeave() {
      stopPolling();
    },
    onTcgUpdated() {
      const battleView = document.getElementById('view-battle');
      if (battleView && !battleView.classList.contains('hidden') && !battleState.isDemo) {
        fetchBattleHub(true);
      } else {
        renderAllBattleUI();
      }
    },
    previewDemo() {
      startDemoBattle();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBattle);
  } else {
    initBattle();
  }
})();
