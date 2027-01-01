/* ==========================================================================
   Kuşkito Arena — Competitive 3v3 v2
   5 Actions (Fast/Tactic/Ulti/2-Shields/Switch), Speed Priority, Resistance,
   Free Switch-In After KO, Zero-Emoji Custom SVG Combat Choreography
   ========================================================================== */

(function () {
  'use strict';

  const COST_BY_RARITY = { common: 1, rare: 2, epic: 3, legendary: 4 };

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

  const ROLE_LABELS = {
    sweeper: 'Hızlı Saldırgan',
    tank: 'Tank',
    pivot: 'Pivot',
    breaker: 'Bitirici'
  };

  const ELEMENT_TACTIC_INFO = {
    sun:    { name: 'Güneş Parıltısı', note: 'Sonraki saldırı +%20 Odak' },
    forest: { name: 'Orman Özü',       note: 'Kendine +18 HP şifa' },
    sky:    { name: 'Rüzgar İvmesi',   note: '2 tur +20 Hız (SPD)' },
    fluffy: { name: 'Pofuduk Zırh',    note: '1 tur gelen hasar -%20' },
    chaos:  { name: 'Kıvılcım Şoku',   note: 'Rakibi -%20 zayıflatır' },
    night:  { name: 'Gölge Sızması',   note: 'Kalkanın %50 içinden geçer' }
  };

  const LEGENDARY_NOTES = {
    'bird-02': { atk1Note: '+%25 Kaçınma kazanır · +2 Enerji', ultiNote: 'Tüy Kalkanını KIRAR!' },
    'bird-47': { atk1Note: '+%20 Odak kazanır · +2 Enerji',    ultiNote: 'Rakip ≤%50 HP ise +30 infaz!' },
    'bird-48': { atk1Note: 'Kendine +20 HP şifa · +2 Enerji',  ultiNote: 'Yedek kuşlara +25 HP şifa!' },
    'bird-50': { atk1Note: '+%30 Kaçınma kazanır · +2 Enerji', ultiNote: '%50 şansla +40 KRİTİK!' },
    'bird-56': { atk1Note: 'Rakipten 1 enerji çalar · +2E',    ultiNote: 'Rakibi -%25 zayıflatır!' }
  };

  // ==================== Bespoke Zero-Emoji SVG Icons ====================

  const SVG = {
    bolt: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    shieldSolid: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L4 5v6.2c0 5.3 3.4 10.1 8 11.8 4.6-1.7 8-6.5 8-11.8V5l-8-3z"/></svg>`,
    fast: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17L19 5"/><path d="M10 19l9-8"/><path d="M5 11l6-5"/></svg>`,
    tactic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 22 12 12 22 2 12 12 2"/><circle cx="12" cy="12" r="3"/></svg>`,
    ulti: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1l2.8 7.2L22 11l-7.2 2.8L12 21l-2.8-7.2L2 11l7.2-2.8L12 1z"/></svg>`,
    sw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3l4 4-4 4"/><path d="M20 7H6a3 3 0 0 0-3 3"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h14a3 3 0 0 0 3-3"/></svg>`,
    speed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`
  };

  // ==================== Synthesized Web Audio SFX ====================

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
    tone(f0, f1, dur, type = 'sine', gainVal = 0.08, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainVal, t0 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },
    play(kind) {
      if (!this.enabled) return;
      try {
        if (kind === 'energySpend') {
          this.tone(560, 240, 0.16, 'triangle', 0.07);
          this.tone(420, 180, 0.18, 'sine', 0.05, 0.05);
        } else if (kind === 'energyGain') {
          this.tone(520, 780, 0.13, 'sine', 0.06);
          this.tone(780, 1080, 0.15, 'triangle', 0.05, 0.07);
        } else if (kind === 'energyDrain') {
          this.tone(640, 170, 0.25, 'sawtooth', 0.05);
        } else if (kind === 'hit') {
          this.tone(200, 58, 0.16, 'triangle', 0.12);
          this.tone(340, 95, 0.09, 'sawtooth', 0.04);
        } else if (kind === 'heavyHit') {
          this.tone(160, 38, 0.26, 'sawtooth', 0.12);
          this.tone(250, 50, 0.22, 'triangle', 0.12, 0.02);
        } else if (kind === 'shield') {
          this.tone(480, 740, 0.18, 'sine', 0.06);
          this.tone(740, 980, 0.2, 'sine', 0.04, 0.05);
        } else if (kind === 'shatter') {
          this.tone(940, 230, 0.19, 'sawtooth', 0.08);
          this.tone(1360, 410, 0.16, 'square', 0.05, 0.03);
        } else if (kind === 'evade') {
          this.tone(340, 700, 0.14, 'sine', 0.06);
        } else if (kind === 'heal') {
          this.tone(440, 554, 0.14, 'sine', 0.06);
          this.tone(554, 659, 0.18, 'sine', 0.06, 0.08);
        } else if (kind === 'ko') {
          // Deep sub-bass drop + resonant metallic KO gong!
          this.tone(150, 28, 0.48, 'sawtooth', 0.15, 0);
          this.tone(110, 32, 0.55, 'triangle', 0.16, 0.02);
          this.tone(520, 210, 0.36, 'square', 0.06, 0.06);
          this.tone(310, 145, 0.52, 'sine', 0.09, 0.12);
        } else if (kind === 'victory') {
          this.tone(523, 523, 0.14, 'triangle', 0.07, 0);
          this.tone(659, 659, 0.14, 'triangle', 0.07, 0.11);
          this.tone(784, 1046, 0.28, 'triangle', 0.08, 0.22);
        }
      } catch {}
    }
  };

  // ==================== State ====================

  const battleState = {
    hub: null,
    draftDeck: [],
    draftDirty: false,
    pickerFilter: 'all',
    currentBattle: null,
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

  function getCardsBridge() { return window.KuskitoCards || null; }
  function getAppBridge() { return window.KuskitoApp || null; }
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
      headers: { 'Content-Type': 'application/json', apikey: cfg.key },
      body: JSON.stringify(params)
    });
    if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`);
    return res.json();
  }

  // Mirror of private.battle_bird_profile for deck builder preview & demo sandbox
  function computeBirdProfile(meta) {
    if (!meta) return { role: 'pivot', max_hp: 150, spd: 75, fast_dmg: 34, tactic_dmg: 64, ulti_dmg: 108, ulti_cost: 3 };
    const id = meta.bird.id;
    if (id === 'bird-02') return { role: 'breaker', max_hp: 205, spd: 72, fast_dmg: 38, tactic_dmg: 70, ulti_dmg: 128, ulti_cost: 4 };
    if (id === 'bird-47') return { role: 'breaker', max_hp: 210, spd: 64, fast_dmg: 36, tactic_dmg: 70, ulti_dmg: 122, ulti_cost: 4 };
    if (id === 'bird-48') return { role: 'tank',    max_hp: 220, spd: 58, fast_dmg: 36, tactic_dmg: 66, ulti_dmg: 118, ulti_cost: 4 };
    if (id === 'bird-50') return { role: 'sweeper', max_hp: 198, spd: 86, fast_dmg: 36, tactic_dmg: 68, ulti_dmg: 115, ulti_cost: 4 };
    if (id === 'bird-56') return { role: 'pivot',   max_hp: 205, spd: 74, fast_dmg: 38, tactic_dmg: 70, ulti_dmg: 124, ulti_cost: 4 };

    const num = (meta.index || 0) + 1;
    const role = ['tank', 'sweeper', 'pivot', 'breaker'][num % 4];
    const r = meta.rarityKey || 'common';
    let max_hp = r === 'legendary' ? 205 : r === 'epic' ? 185 : r === 'rare' ? 165 : 145;
    let spd = r === 'legendary' ? 66 : r === 'epic' ? 70 : r === 'rare' ? 76 : 82;
    let fast_dmg = r === 'legendary' ? 38 : r === 'epic' ? 36 : r === 'rare' ? 34 : 32;
    let tactic_dmg = r === 'legendary' ? 72 : r === 'epic' ? 70 : r === 'rare' ? 66 : 60;
    let ulti_dmg = r === 'legendary' ? 126 : r === 'epic' ? 118 : r === 'rare' ? 110 : 102;
    const ulti_cost = r === 'legendary' ? 4 : 3;

    if (role === 'sweeper') { max_hp -= 10; spd += 12; fast_dmg += 2; tactic_dmg += 3; }
    else if (role === 'tank') { max_hp += 20; spd -= 12; ulti_dmg -= 4; }
    else if (role === 'pivot') { spd += 8; tactic_dmg += 2; }
    else if (role === 'breaker') { max_hp += 4; spd -= 6; ulti_dmg += 8; }

    return { role, max_hp, spd, fast_dmg, tactic_dmg, ulti_dmg, ulti_cost };
  }

  function cardCost(rarity) { return COST_BY_RARITY[rarity] || 1; }

  function getElementMult(atkType, defType) {
    if (ELEMENT_ADVANTAGE[atkType] === defType) return 1.25;
    if (ELEMENT_ADVANTAGE[defType] === atkType) return 0.80;
    return 1.0;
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
    if (!battle || battleState.isDemo) return 'p1';
    const cards = getCardsBridge();
    const activeId = cards ? cards.getActiveProfileId() : null;
    if (battle.mode === 'practice') return 'p1';
    return activeId === battle.p2_id ? 'p2' : 'p1';
  }

  function getEffectiveSpeed(bird) {
    if (!bird) return 70;
    return (bird.spd || 70) + ((bird.speed_turns || 0) > 0 ? 20 : 0);
  }

  function getMoveSpec(bird) {
    const meta = getMeta(bird.bird_id);
    const prof = computeBirdProfile(meta);
    const leg = LEGENDARY_NOTES[bird.bird_id];
    const elemTac = ELEMENT_TACTIC_INFO[bird.type] || { name: 'Taktik Darbe', note: 'Özel taktik etki' };

    return {
      move1Name: (meta && meta.move1 && meta.move1.name) ? meta.move1.name : 'Hızlı Hamle',
      move1Dmg: bird.fast_dmg || prof.fast_dmg,
      move1Note: leg ? leg.atk1Note : 'Güvenli tempo · +2 enerji',
      tacticName: elemTac.name,
      tacticDmg: bird.tactic_dmg || prof.tactic_dmg,
      tacticNote: elemTac.note,
      move2Name: (meta && meta.move2 && meta.move2.name) ? meta.move2.name : 'Özel Ulti',
      move2Dmg: bird.ulti_dmg || prof.ulti_dmg,
      move2Cost: bird.ulti_cost || prof.ulti_cost,
      move2Note: leg ? leg.ultiNote : 'Yüksek hasarlı bitirici'
    };
  }

  // ==================== Sync & Polling ====================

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

      if (activeId && !battleState.draftDirty) {
        const saved = data.decks && data.decks[activeId];
        if (Array.isArray(saved) && saved.length === 3) {
          battleState.draftDeck = saved.slice();
        }
      }

      let animatingTurn = false;
      if (battleState.currentBattle) {
        const updated = data.watched_battle;
        if (updated && updated.id === battleState.currentBattle.id) {
          animatingTurn = applyBattleSnapshot(updated, data.my_pending_move);
        }
      } else if (activeId) {
        const live = data.live_battle;
        if (live && live.status === 'waiting' && live.p1_id === activeId) {
          applyBattleSnapshot(live, null);
        } else if (live && ['active', 'selecting_switch'].includes(live.status) && (live.p1_id === activeId || live.p2_id === activeId)) {
          applyBattleSnapshot(live, data.my_pending_move);
        } else if (data.practice_battle && ['active', 'selecting_switch'].includes(data.practice_battle.status)) {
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
    const isFast = b && b.mode === 'live' && ['waiting', 'active', 'selecting_switch'].includes(b.status);
    const delay = isFast ? 1700 : 4500;

    battleState.pollTimer = setTimeout(() => {
      fetchBattleHub(true);
    }, delay);
  }

  // ==================== Scoreboard & Lobby Rendering ====================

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

    if (!live || !['waiting', 'active', 'selecting_switch'].includes(live.status)) {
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

  function renderLobby() {
    const cards = getCardsBridge();
    const activeId = cards ? cards.getActiveProfileId() : null;
    const ownedMap = activeId && cards ? cards.getOwnedMap(activeId) : new Map();
    const savedDeck = activeId && battleState.hub && battleState.hub.decks ? battleState.hub.decks[activeId] : null;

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
          const prof = computeBirdProfile(meta);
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
                  <span>${prof.max_hp} HP</span>
                  <span>${prof.spd} HIZ</span>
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

    const saveBtn = document.getElementById('btn-battle-save-deck');
    const liveBtn = document.getElementById('btn-battle-start-live');
    const pracBtn = document.getElementById('btn-battle-start-practice');
    const noteEl = document.getElementById('battle-deck-note');

    if (saveBtn) {
      saveBtn.disabled = !activeId || !isFullValid || battleState.isBusy || isMatchesSaved;
      saveBtn.textContent = isMatchesSaved ? 'Deste Kayıtlı' : 'Desteyi Kaydet';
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
        noteEl.textContent = 'Desten hazır! "Desteyi Kaydet" diyebilir veya doğrudan maça başlayabilirsin.';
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
      const prof = computeBirdProfile(meta);
      const pickedIdx = battleState.draftDeck.indexOf(meta.bird.id);
      const isPicked = pickedIdx !== -1;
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
          <span>${prof.max_hp} HP · ${prof.spd} H</span>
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
      const winText = m.winner_id ? `${getProfileName(m.winner_id)} kazandı` : 'Berabere';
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

  function renderWaitingRoom(battle) {
    const titleEl = document.getElementById('battle-waiting-title');
    const descEl = document.getElementById('battle-waiting-desc');
    const teamEl = document.getElementById('battle-waiting-team');
    if (!titleEl || !descEl || !teamEl) return;

    const hostName = getProfileName(battle.p1_id);
    const partnerName = getProfileName(battle.p2_id);
    titleEl.textContent = `${partnerName} Bekleniyor...`;
    descEl.textContent = `${hostName} düello odasını açtı. ${partnerName} Savaş sekmesinden "Düelloya Katıl" dediğinde savaş otomatik başlayacak.`;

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

  function renderShieldsBar(container, shieldsLeft, consumingIdx = -1) {
    if (!container) return;
    let html = '';
    for (let i = 0; i < 2; i++) {
      const isConsuming = i === consumingIdx;
      const isActive = i < shieldsLeft && !isConsuming;
      html += `<span class="shield-crest${isActive ? ' is-active' : ''}${isConsuming ? ' is-consuming' : ''}" title="Tüy Kalkanı">${SVG.shieldSolid}</span>`;
    }
    container.innerHTML = html;
  }

  function renderEnergyBar(container, energy, fxOpts = {}) {
    if (!container) return;
    const spendStart = fxOpts.spendFrom || 0;
    const drainFrom = fxOpts.drainFrom || 0;
    const gainFrom = fxOpts.gainFrom;
    let html = '';
    for (let i = 1; i <= 5; i++) {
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
          styleAttr = ` style="animation-delay:${(i - gainFrom - 1) * 85}ms"`;
        }
      }
      html += `<span class="${cls}"${styleAttr}></span>`;
    }
    html += `<span class="energy-label">${energy}/5${SVG.bolt}</span>`;
    container.innerHTML = html;
  }

  function spawnEnergyDelta(container, text, variant) {
    if (!container || !text) return;
    const pop = document.createElement('span');
    pop.className = `energy-delta-pop ${variant}`;
    pop.innerHTML = `${text}${SVG.bolt}`;
    container.appendChild(pop);
    setTimeout(() => pop.remove(), 1120);
  }

  function renderRosterDots(container, team, activeIdx) {
    if (!container) return;
    container.innerHTML = '';
    (team || []).forEach((b, idx) => {
      const meta = getMeta(b.bird_id);
      const dot = document.createElement('span');
      dot.className = 'roster-dot' + (idx === activeIdx ? ' is-active' : '') + (b.hp <= 0 ? ' is-ko' : '');
      dot.title = `${b.name} (${b.hp}/${b.max_hp} HP)`;
      if (meta) dot.innerHTML = `<img src="${meta.bird.src}" alt="${b.name}" />`;
      container.appendChild(dot);
    });
  }

  function renderFighterCard(el, bird, otherBird, isPlayerSide) {
    if (!el || !bird) return;
    const meta = getMeta(bird.bird_id);
    const pct = Math.max(0, Math.min(100, Math.round((bird.hp / Math.max(1, bird.max_hp)) * 100)));
    const hpClass = pct <= 25 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
    const multMe = otherBird ? getElementMult(bird.type, otherBird.type) : 1;
    const effSpd = getEffectiveSpeed(bird);
    const isBoosted = (bird.speed_turns || 0) > 0;

    let matchupHtml = '';
    if (isPlayerSide && otherBird) {
      if (multMe > 1) {
        matchupHtml = `<span class="fighter-matchup-pill is-advantage">+%25 Avantaj</span>`;
      } else if (multMe < 1) {
        matchupHtml = `<span class="fighter-matchup-pill is-disadvantage">-%20 Direnç</span>`;
      }
    }

    const buffs = [];
    if (bird.focused) buffs.push('<span class="fighter-buff-pill is-focus">Odak +%20</span>');
    if ((bird.evade || 0) > 0) buffs.push(`<span class="fighter-buff-pill is-evade">Kaçınma %${Math.round(bird.evade * 100)}</span>`);
    if (bird.armored) buffs.push('<span class="fighter-buff-pill is-armor">Tüy Zırhı -%20</span>');
    if (isBoosted) buffs.push(`<span class="fighter-buff-pill is-speed">Rüzgar +20 Hız (${bird.speed_turns}T)</span>`);
    if (bird.weakened) buffs.push('<span class="fighter-buff-pill is-weak">Zayıf -%20</span>');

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
            <span class="fighter-spd-chip${isBoosted ? ' is-boosted' : ''}" title="Hız (Yüksek olan önce vurur)">${SVG.speed}${effSpd}</span>
            <span class="fighter-role-tag">${ROLE_LABELS[bird.role] || ''}</span>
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
    const isSelectingSwitch = battle.status === 'selecting_switch';
    const iNeedSwitch = isSelectingSwitch && Boolean(me.need_switch);
    const oppNeedSwitch = isSelectingSwitch && Boolean(opp.need_switch);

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

    document.getElementById('battle-opp-name').textContent = opp.name;
    document.getElementById('battle-me-name').textContent = me.name;

    const oppReadyEl = document.getElementById('battle-opp-ready');
    const meReadyEl = document.getElementById('battle-me-ready');
    if (oppReadyEl) {
      oppReadyEl.className = 'battle-ready-pill' + (oppReady ? ' is-locked' : '');
      oppReadyEl.textContent = isFinished ? 'Maç bitti' : oppNeedSwitch ? 'Kuş seçiyor...' : (battle.mode === 'practice' ? 'Hazır' : (oppReady ? 'Hamle kilitli' : 'Düşünüyor...'));
    }
    if (meReadyEl) {
      meReadyEl.className = 'battle-ready-pill' + (myReady ? ' is-locked' : '');
      meReadyEl.textContent = isFinished ? 'Maç bitti' : iNeedSwitch ? 'Yeni kuş seç!' : (myReady ? 'Kilitlendi' : 'Hamleni seç');
    }

    renderRosterDots(document.getElementById('battle-opp-roster'), opp.team, opp.active);
    renderRosterDots(document.getElementById('battle-me-roster'), me.team, me.active);
    renderShieldsBar(document.getElementById('battle-opp-shields'), opp.shields ?? 2);
    renderShieldsBar(document.getElementById('battle-me-shields'), me.shields ?? 2);
    renderEnergyBar(document.getElementById('battle-opp-energy'), opp.energy);
    renderEnergyBar(document.getElementById('battle-me-energy'), me.energy);

    renderFighterCard(document.getElementById('battle-opp-card'), oppBird, myBird, false);
    renderFighterCard(document.getElementById('battle-me-card'), myBird, oppBird, true);

    const statusEl = document.getElementById('battle-clash-status');
    const latestEl = document.getElementById('battle-log-latest');
    const histEl = document.getElementById('battle-log-history');
    const toggleBtn = document.getElementById('btn-battle-log-toggle');
    const revealEl = document.getElementById('battle-clash-reveal');
    if (revealEl && !battle.state.last_turn) {
      revealEl.classList.add('hidden');
      revealEl.innerHTML = '';
    }

    if (statusEl) {
      if (isFinished) {
        statusEl.textContent = battle.winner_id ? `${getProfileName(battle.winner_id)} 3v3 düelloyu kazandı!` : 'Maç berabere bitti!';
      } else if (iNeedSwitch) {
        statusEl.textContent = 'Kuşun nakavt oldu! Aşağıdan sahaya çıkacak yedek kuşunu seç.';
      } else if (oppNeedSwitch) {
        statusEl.textContent = `${opp.name} nakavt sonrası yeni kuşunu seçiyor...`;
      } else if (myReady) {
        statusEl.textContent = `Hamlen gizli kilitlendi! ${opp.name} seçince hız sırasıyla çözülecek...`;
      } else if (oppReady) {
        statusEl.textContent = `${opp.name} hamlesini kilitledi! Sıra sende.`;
      } else {
        const mySpd = getEffectiveSpeed(myBird);
        const oppSpd = getEffectiveSpeed(oppBird);
        const spdHint = mySpd > oppSpd ? `Sen daha hızlısın (${mySpd} > ${oppSpd}) — önce vurursun!`
          : oppSpd > mySpd ? `Rakip daha hızlı (${oppSpd} > ${mySpd}) — önce o vurur.`
            : `Hızlar eşit (${mySpd}) — hamleni gizli seç!`;
        statusEl.textContent = spdHint;
      }
    }

    const lastEvents = (battle.state.last_turn && battle.state.last_turn.events) || [];
    const history = battle.state.history || [];
    if (latestEl) {
      latestEl.textContent = lastEvents.length > 0
        ? lastEvents.slice(0, 2).join(' • ')
        : (history[0] || 'İlk tur başlıyor!');
    }
    if (histEl) {
      histEl.classList.toggle('hidden', !battleState.logExpanded);
      histEl.innerHTML = history.map((line) => `<div class="battle-log-line">• ${line}</div>`).join('');
    }
    if (toggleBtn) toggleBtn.textContent = battleState.logExpanded ? 'Gizle' : 'Geçmiş';

    // Toggle Command Pad vs Free Switch-In Card vs Result Card
    const padEl = document.getElementById('battle-action-pad');
    const koSwEl = document.getElementById('battle-ko-switch-card');
    const resEl = document.getElementById('battle-result-card');

    if (padEl) padEl.classList.toggle('hidden', isFinished || isSelectingSwitch);
    if (koSwEl) koSwEl.classList.toggle('hidden', !isSelectingSwitch);
    if (resEl) resEl.classList.toggle('hidden', !isFinished);

    if (isFinished) {
      renderMatchResult(battle);
    } else if (isSelectingSwitch) {
      renderKoSwitchPicker(battle, me, opp, iNeedSwitch);
    } else {
      renderActionPad(me, opp, myBird, oppBird, myReady);
    }
  }

  function renderKoSwitchPicker(battle, me, opp, iNeedSwitch) {
    const pillEl = document.getElementById('battle-ko-switch-pill');
    const titleEl = document.getElementById('battle-ko-switch-title');
    const subEl = document.getElementById('battle-ko-switch-sub');
    const gridEl = document.getElementById('battle-ko-switch-grid');
    if (!gridEl) return;

    if (!iNeedSwitch) {
      if (pillEl) pillEl.textContent = 'RAKİP BEKLENİYOR';
      if (titleEl) titleEl.textContent = `${opp.name} Yeni Kuşunu Seçiyor...`;
      if (subEl) subEl.textContent = 'Rakip yedek kuşunu sahaya sürdüğünde sonraki tur otomatik başlayacak.';
      gridEl.innerHTML = '';
      return;
    }

    if (pillEl) pillEl.textContent = 'ÜCRETSİZ GEÇİŞ · +1 ENERJİ KIVILCIMI';
    if (titleEl) titleEl.textContent = 'Sahaya Çıkacak Kuşunu Seç';
    if (subEl) subEl.textContent = 'Rakibin aktif kuşuna karşı element ve hız avantajına göre seçim yap!';

    const oppBird = opp.team[opp.active];
    gridEl.innerHTML = '';

    me.team.forEach((bird, idx) => {
      if (bird.hp <= 0) return;
      const meta = getMeta(bird.bird_id);
      const mult = oppBird && oppBird.hp > 0 ? getElementMult(bird.type, oppBird.type) : 1;
      const advBadge = mult > 1
        ? `<span class="fighter-matchup-pill is-advantage">+%25 Avantaj</span>`
        : mult < 1
          ? `<span class="fighter-matchup-pill is-disadvantage">-%20 Direnç</span>`
          : '';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ko-pick-btn';
      btn.disabled = battleState.isBusy;
      btn.innerHTML = `
        ${meta ? `<img src="${meta.bird.src}" alt="${bird.name}" />` : ''}
        <div class="ko-pick-info">
          <span class="ko-pick-name">${bird.name}</span>
          <div class="ko-pick-meta">
            <span>${bird.hp}/${bird.max_hp} HP</span>
            <span>${bird.spd || 70} HIZ</span>
            <span>${TYPE_LABELS[bird.type] || bird.type}</span>
          </div>
          ${advBadge}
        </div>
      `;
      btn.addEventListener('click', () => handleChooseReplacement(idx));
      gridEl.appendChild(btn);
    });
  }

  function renderActionPad(me, opp, myBird, oppBird, myReady) {
    const spec = getMoveSpec(myBird);
    const mult = getElementMult(myBird.type, oppBird.type);
    const focusMult = myBird.focused ? 1.20 : 1;
    const weakMult = myBird.weakened ? 0.80 : 1;
    const est1 = Math.round(spec.move1Dmg * mult * focusMult * weakMult);
    const estTac = Math.round(spec.tacticDmg * mult * focusMult * weakMult);
    const est2 = Math.round(spec.move2Dmg * mult * focusMult * weakMult);

    const canTac = me.energy >= 2;
    const canAtk2 = me.energy >= spec.move2Cost;
    const shieldsLeft = me.shields ?? 2;
    const swCd = me.switch_cd || 0;
    const livingBench = me.team
      .map((b, i) => ({ bird: b, index: i }))
      .filter((x) => x.index !== me.active && x.bird.hp > 0);
    const disabledAll = myReady || battleState.isBusy || battleState.isAnimating;
    const pendingType = battleState.myPendingMove && battleState.myPendingMove.type;

    const btn1 = document.getElementById('btn-act-attack1');
    const btnT = document.getElementById('btn-act-tactic');
    const btn2 = document.getElementById('btn-act-attack2');
    const btnG = document.getElementById('btn-act-guard');
    const btnS = document.getElementById('btn-act-switch');

    const multSuffix = mult > 1 ? ' · +%25' : mult < 1 ? ' · -%20' : '';

    if (btn1) {
      btn1.disabled = disabledAll;
      btn1.classList.toggle('is-picked-move', myReady && pendingType === 'attack1');
      btn1.innerHTML = `
        <div class="act-head">
          <span class="act-title">${SVG.fast}<span>${spec.move1Name}</span></span>
          <span class="act-cost is-gain">+2${SVG.bolt} · ${est1}</span>
        </div>
        <span class="act-sub">${spec.move1Note}${multSuffix}</span>
      `;
    }

    if (btnT) {
      btnT.disabled = disabledAll || !canTac;
      btnT.classList.toggle('is-picked-move', myReady && pendingType === 'tactic');
      btnT.innerHTML = `
        <div class="act-head">
          <span class="act-title">${SVG.tactic}<span>${spec.tacticName}</span></span>
          <span class="act-cost is-energy">2${SVG.bolt} · ${estTac}</span>
        </div>
        <span class="act-sub">${canTac ? `${spec.tacticNote}${multSuffix}` : `2 enerji gerekli (şu an ${me.energy})`}</span>
      `;
    }

    if (btn2) {
      btn2.disabled = disabledAll || !canAtk2;
      btn2.classList.toggle('is-picked-move', myReady && pendingType === 'attack2');
      btn2.innerHTML = `
        <div class="act-head">
          <span class="act-title">${SVG.ulti}<span>${spec.move2Name}</span></span>
          <span class="act-cost is-energy">${spec.move2Cost}${SVG.bolt} · ${est2}</span>
        </div>
        <span class="act-sub">${canAtk2 ? `${spec.move2Note}${multSuffix}` : `${spec.move2Cost} enerji gerekli (şu an ${me.energy})`}</span>
      `;
    }

    if (btnG) {
      btnG.disabled = disabledAll;
      btnG.classList.toggle('is-picked-move', myReady && (pendingType === 'guard' || pendingType === 'brace'));
      if (shieldsLeft > 0) {
        btnG.innerHTML = `
          <div class="act-head">
            <span class="act-title">${SVG.shield}<span>Tüy Kalkanı</span></span>
            <span class="act-cost">${shieldsLeft}/2 hak</span>
          </div>
          <span class="act-sub">Gelen saldırının %80'ini engeller (+1 enerji).</span>
        `;
      } else {
        btnG.innerHTML = `
          <div class="act-head">
            <span class="act-title">${SVG.shield}<span>Siper Al</span></span>
            <span class="act-cost">Kalkan bitti</span>
          </div>
          <span class="act-sub">Gelen hasarı %25 azaltır (+1 enerji).</span>
        `;
      }
    }

    if (btnS) {
      btnS.disabled = disabledAll || livingBench.length === 0 || swCd > 0;
      btnS.classList.toggle('is-picked-move', myReady && pendingType === 'switch');
      btnS.innerHTML = `
        <div class="act-head">
          <span class="act-title">${SVG.sw}<span>Kuş Değiştir</span></span>
          <span class="act-cost">${swCd > 0 ? `Kilit: ${swCd}T` : `${livingBench.length} yedek`}</span>
        </div>
        <span class="act-sub">${swCd > 0 ? 'Değişim kilidi bitince tekrar geçebilirsin.' : livingBench.length > 0 ? 'Öncelikli geçiş yap — avantaj veya direnç yakala!' : 'Yedekte canlı kuş kalmadı.'}</span>
      `;
    }

    const tray = document.getElementById('battle-switch-tray');
    if (tray) {
      const showTray = battleState.switchTrayOpen && !disabledAll && swCd === 0 && livingBench.length > 0;
      tray.classList.toggle('hidden', !showTray);
      tray.innerHTML = '';
      if (showTray) {
        livingBench.forEach(({ bird, index }) => {
          const meta = getMeta(bird.bird_id);
          const m = getElementMult(bird.type, oppBird.type);
          const hint = m > 1 ? ' · +%25' : m < 1 ? ' · -%20' : '';
          const bBtn = document.createElement('button');
          bBtn.type = 'button';
          bBtn.className = 'switch-bird-btn';
          bBtn.innerHTML = `
            ${meta ? `<img src="${meta.bird.src}" alt="${bird.name}" />` : ''}
            <div class="switch-bird-info">
              <span class="switch-bird-name">${bird.name}${hint}</span>
              <span class="switch-bird-hp">${bird.hp}/${bird.max_hp} HP · ${bird.spd || 70} HIZ · ${TYPE_LABELS[bird.type] || bird.type}</span>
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
      badge.textContent = isDraw ? 'BERABERE' : isWin ? 'ZAFER' : 'YENİLGİ';
    }
    if (title) {
      title.textContent = isDraw ? 'İki Taraf Aynı Anda Düştü!' : `${getProfileName(battle.winner_id)} Kazandı!`;
    }
    if (desc) {
      desc.textContent = battleState.isDemo
        ? `Önizleme maçı ${battle.turn_number} turda tamamlandı.`
        : battle.mode === 'live'
          ? `Canlı 1v1 düello ${battle.turn_number} turda bitti ve skor tablosuna işlendi.`
          : `Antrenman maçı ${battle.turn_number} turda tamamlandı (skor tablosunu etkilemez).`;
    }
    if (rematchBtn) {
      rematchBtn.textContent = battleState.isDemo ? 'Demo Yeniden Başlat' : (battle.mode === 'live' ? 'Yeni Canlı Düello' : 'Tekrar Antrenman');
    }
  }

  // ==================== Bespoke Drawn SVG Combat Effects ====================

  function spawnFxPopup(layerEl, text, variant) {
    if (!layerEl || !text) return;
    const el = document.createElement('span');
    el.className = `battle-fx-pop ${variant}`;
    el.textContent = text;
    layerEl.appendChild(el);
    setTimeout(() => el.remove(), 1260);
  }

  function buildElementImpactSvg(elementType) {
    if (elementType === 'sun') {
      return `<svg class="element-fx-svg" viewBox="0 0 200 120" style="--fx-glow:rgba(245,158,11,0.85)">
        <circle cx="100" cy="60" r="22" fill="#fef08a" opacity="0.9"/>
        <circle cx="100" cy="60" r="44" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 6"/>
        <g stroke="#fde047" stroke-width="4.5" stroke-linecap="round">
          <line x1="100" y1="4" x2="100" y2="28"/><line x1="100" y1="92" x2="100" y2="116"/>
          <line x1="22" y1="60" x2="54" y2="60"/><line x1="146" y1="60" x2="178" y2="60"/>
          <line x1="46" y1="18" x2="70" y2="36"/><line x1="130" y1="84" x2="154" y2="102"/>
          <line x1="154" y1="18" x2="130" y2="36"/><line x1="70" y1="84" x2="46" y2="102"/>
        </g>
      </svg>`;
    }
    if (elementType === 'forest') {
      return `<svg class="element-fx-svg" viewBox="0 0 200 120" style="--fx-glow:rgba(34,197,94,0.82)">
        <path d="M22 92 Q 95 8 182 34" fill="none" stroke="#4ade80" stroke-width="6" stroke-linecap="round"/>
        <path d="M36 106 Q 112 28 176 58" fill="none" stroke="#bbf7d0" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M138 22 C164 12 184 22 174 44 C150 48 134 38 138 22 Z" fill="#22c55e" stroke="#dcfce7" stroke-width="2"/>
        <path d="M30 74 C52 60 72 68 62 90 C42 94 26 86 30 74 Z" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/>
      </svg>`;
    }
    if (elementType === 'sky') {
      return `<svg class="element-fx-svg" viewBox="0 0 200 120" style="--fx-glow:rgba(56,189,248,0.88)">
        <path d="M14 42 Q 100 10 186 44 Q 104 30 14 42 Z" fill="#e0f2fe"/>
        <path d="M8 66 Q 102 36 192 68 Q 106 54 8 66 Z" fill="#38bdf8"/>
        <path d="M24 92 Q 104 68 178 94 Q 106 82 24 92 Z" fill="#7dd3fc"/>
      </svg>`;
    }
    if (elementType === 'fluffy') {
      return `<svg class="element-fx-svg" viewBox="0 0 200 120" style="--fx-glow:rgba(244,114,182,0.85)">
        <circle cx="100" cy="60" r="24" fill="none" stroke="#fbcfe8" stroke-width="5"/>
        <circle cx="100" cy="60" r="46" fill="none" stroke="#f472b6" stroke-width="3" opacity="0.85"/>
        <path d="M40 30 Q 62 18 76 44 Q 50 50 40 30 Z" fill="#f9a8d4"/>
        <path d="M160 30 Q 138 18 124 44 Q 150 50 160 30 Z" fill="#f472b6"/>
        <path d="M46 94 Q 68 78 82 96 Q 60 108 46 94 Z" fill="#fbcfe8"/>
        <path d="M154 94 Q 132 78 118 96 Q 140 108 154 94 Z" fill="#f9a8d4"/>
      </svg>`;
    }
    if (elementType === 'chaos') {
      return `<svg class="element-fx-svg" viewBox="0 0 200 120" style="--fx-glow:rgba(168,85,247,0.92)">
        <polyline points="26,14 78,44 58,56 128,84 110,96 176,112" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linejoin="miter" stroke-linecap="round"/>
        <polyline points="26,14 78,44 58,56 128,84 110,96 176,112" fill="none" stroke="#c084fc" stroke-width="11" opacity="0.45" stroke-linejoin="miter"/>
        <polyline points="168,16 122,48 138,58 76,94" fill="none" stroke="#e9d5ff" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`;
    }
    // night (eclipse crescent slash)
    return `<svg class="element-fx-svg" viewBox="0 0 200 120" style="--fx-glow:rgba(129,140,248,0.9)">
      <path d="M24 102 C 62 28, 134 10, 182 22 C 128 36, 86 64, 52 108 Z" fill="#c7d2fe"/>
      <path d="M18 96 C 58 22, 132 4, 188 18" fill="none" stroke="#6366f1" stroke-width="5" stroke-linecap="round"/>
      <circle cx="144" cy="76" r="14" fill="none" stroke="#a5b4fc" stroke-width="3" stroke-dasharray="18 8"/>
    </svg>`;
  }

  function spawnElementImpactFX(layerEl, elementType, isHeavy) {
    if (!layerEl) return;
    const holder = document.createElement('div');
    holder.innerHTML = buildElementImpactSvg(elementType);
    const svg = holder.firstElementChild;
    if (!svg) return;
    if (isHeavy) svg.classList.add('is-heavy');
    layerEl.appendChild(svg);
    setTimeout(() => svg.remove(), isHeavy ? 660 : 540);
  }

  function spawnHealSparkles(layerEl) {
    if (!layerEl) return;
    for (let i = 0; i < 6; i++) {
      const sp = document.createElement('span');
      sp.className = 'battle-heal-spark';
      sp.innerHTML = SVG.plus;
      sp.style.setProperty('--hx', `${Math.round((Math.random() - 0.5) * 140)}px`);
      sp.style.animationDelay = `${i * 55}ms`;
      layerEl.appendChild(sp);
      setTimeout(() => sp.remove(), 940);
    }
  }

  function mountShieldDome(cardEl, fxLayerEl, shattered = false) {
    if (!cardEl) return;
    const dome = document.createElement('div');
    dome.className = 'fighter-shield-dome' + (shattered ? ' is-shattering' : '');
    dome.innerHTML = shattered
      ? `<svg viewBox="0 0 240 110" preserveAspectRatio="none"><g stroke="#fef08a" stroke-width="2.5" fill="none"><path d="M120 55 L42 12 M120 55 L198 14 M120 55 L220 76 M120 55 L142 104 M120 55 L28 88 M80 34 L152 38 L166 78 L88 82 Z"/></g></svg>`
      : `<svg viewBox="0 0 240 110" preserveAspectRatio="none"><g stroke="#7dd3fc" stroke-width="1.3" fill="none" opacity="0.65"><polygon points="40,18 65,18 77,38 65,58 40,58 28,38"/><polygon points="90,18 115,18 127,38 115,58 90,58 78,38"/><polygon points="140,18 165,18 177,38 165,58 140,58 128,38"/><polygon points="190,18 215,18 227,38 215,58 190,58 178,38"/><polygon points="65,58 90,58 102,78 90,98 65,98 53,78"/><polygon points="115,58 140,58 152,78 140,98 115,98 103,78"/><polygon points="165,58 190,58 202,78 190,98 165,98 153,78"/></g></svg>`;
    cardEl.appendChild(dome);
    setTimeout(() => dome.remove(), shattered ? 620 : 960);

    if (shattered && fxLayerEl) {
      const dirs = [
        [-95, -45, -140], [95, -40, 150], [-110, 28, -210],
        [108, 32, 195], [-45, -62, -95], [52, 56, 130]
      ];
      dirs.forEach(([sx, sy, sr]) => {
        const sh = document.createElement('span');
        sh.className = 'shield-shard';
        sh.style.setProperty('--sx', `${sx}px`);
        sh.style.setProperty('--sy', `${sy}px`);
        sh.style.setProperty('--sr', `${sr}deg`);
        sh.innerHTML = `<svg viewBox="0 0 20 20"><polygon points="2,10 10,1 19,8 12,19" fill="#7dd3fc" stroke="#ffffff" stroke-width="1.2"/></svg>`;
        fxLayerEl.appendChild(sh);
        setTimeout(() => sh.remove(), 660);
      });
    }
  }

  // Exaggerated, Ultra-Satisfying KNOCKOUT (NAKAVT) Sequence!
  function triggerKnockoutCinema(cardEl, fxLayerEl, stageEl) {
    const flashEl = document.getElementById('battle-ko-flash');
    if (flashEl) {
      flashEl.classList.remove('is-firing');
      void flashEl.offsetWidth;
      flashEl.classList.add('is-firing');
    }

    triggerCardAnim(stageEl, 'is-heavy-shake', 560);
    triggerCardAnim(cardEl, 'is-ko-fall', 920);
    BattleSfx.play('ko');

    // Diagonal jagged fracture crack across the fighter card
    if (cardEl) {
      const crackHolder = document.createElement('div');
      crackHolder.innerHTML = `<svg class="ko-crack-svg" viewBox="0 0 320 110" preserveAspectRatio="none">
        <polyline points="16,98 78,66 104,76 168,42 192,52 262,18 304,8" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
        <polyline points="16,98 78,66 104,76 168,42 192,52 262,18 304,8" fill="none" stroke="#ef4444" stroke-width="9" opacity="0.45"/>
        <polyline points="168,42 152,14" fill="none" stroke="#fef08a" stroke-width="2.5"/>
        <polyline points="104,76 122,102" fill="none" stroke="#fef08a" stroke-width="2.5"/>
      </svg>`;
      const crackSvg = crackHolder.firstElementChild;
      if (crackSvg) {
        cardEl.appendChild(crackSvg);
        setTimeout(() => crackSvg.remove(), 760);
      }
    }

    if (fxLayerEl) {
      // 16-Ray kinetic anime/comic KO starburst + double shockwave rings
      const burstHolder = document.createElement('div');
      burstHolder.innerHTML = `<svg class="ko-burst-svg" viewBox="0 0 280 180">
        <circle cx="140" cy="90" r="38" fill="none" stroke="#fef08a" stroke-width="5"/>
        <circle cx="140" cy="90" r="68" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="14 8"/>
        <polygon points="140,4 152,60 198,16 172,68 238,44 186,84 268,90 186,98 238,136 172,112 198,164 152,120 140,176 128,120 82,164 108,112 42,136 94,98 12,90 94,84 42,44 108,68 82,16 128,60" fill="url(#koGrad)" opacity="0.88"/>
        <defs><radialGradient id="koGrad"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#fde047"/><stop offset="100%" stop-color="#dc2626"/></radialGradient></defs>
      </svg>`;
      const burstSvg = burstHolder.firstElementChild;
      if (burstSvg) {
        fxLayerEl.appendChild(burstSvg);
        setTimeout(() => burstSvg.remove(), 880);
      }

      // 8 flying metallic gold & crimson geometric shards
      const debris = [
        [-125, -52, -220, '#fde047'], [128, -48, 210, '#ef4444'],
        [-138, 18, -175, '#ef4444'],  [140, 22, 190, '#fde047'],
        [-78, -74, -140, '#ffffff'],  [82, -70, 155, '#f97316'],
        [-84, 62, -160, '#f97316'],   [86, 66, 175, '#ffffff']
      ];
      debris.forEach(([sx, sy, sr, col]) => {
        const d = document.createElement('span');
        d.className = 'ko-debris-poly';
        d.style.setProperty('--sx', `${sx}px`);
        d.style.setProperty('--sy', `${sy}px`);
        d.style.setProperty('--sr', `${sr}deg`);
        d.innerHTML = `<svg viewBox="0 0 18 18"><polygon points="2,9 9,1 17,7 11,17" fill="${col}"/></svg>`;
        fxLayerEl.appendChild(d);
        setTimeout(() => d.remove(), 820);
      });

      // Dramatic kinetic angled NAKAVT stamp
      const stamp = document.createElement('div');
      stamp.className = 'ko-stamp-banner';
      stamp.textContent = 'NAKAVT';
      fxLayerEl.appendChild(stamp);
      setTimeout(() => stamp.remove(), 1180);
    }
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
    if (action === 'attack1') return spec.move1Name;
    if (action === 'tactic') return `${spec.tacticName} (-2E)`;
    if (action === 'attack2') return `${spec.move2Name} (-${spec.move2Cost}E)`;
    if (action === 'guard') return 'Tüy Kalkanı';
    if (action === 'brace') return 'Siper Al';
    if (action === 'switch') return 'Kuş Değiştirdi';
    return 'Saldırı';
  }

  // ==================== Speed-Ordered Multi-Beat Choreography ====================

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
    const mySpent = mySide === 'p1' ? (lt.p1_spent || 0) : (lt.p2_spent || 0);
    const oppSpent = mySide === 'p1' ? (lt.p2_spent || 0) : (lt.p1_spent || 0);
    const myDrained = mySide === 'p1' ? (lt.p1_drained || 0) : (lt.p2_drained || 0);
    const oppDrained = mySide === 'p1' ? (lt.p2_drained || 0) : (lt.p1_drained || 0);
    const myDmgTaken = mySide === 'p1' ? lt.p1_dmg_taken : lt.p2_dmg_taken;
    const oppDmgTaken = mySide === 'p1' ? lt.p2_dmg_taken : lt.p1_dmg_taken;
    const myHeal = mySide === 'p1' ? lt.p1_heal : lt.p2_heal;
    const oppHeal = mySide === 'p1' ? lt.p2_heal : lt.p1_heal;
    const myTag = mySide === 'p1' ? lt.p1_tag : lt.p2_tag;
    const oppTag = mySide === 'p1' ? lt.p2_tag : lt.p1_tag;
    const myKo = mySide === 'p1' ? lt.p1_ko : lt.p2_ko;
    const oppKo = mySide === 'p1' ? lt.p2_ko : lt.p1_ko;
    const firstIsMe = lt.first_side === mySide;

    const myActIdx = myAct === 'switch' ? nextMe.active : prevMe.active;
    const oppActIdx = oppAct === 'switch' ? nextOpp.active : prevOpp.active;
    const myPrevBird = prevMe.team[myActIdx] || prevMe.team[prevMe.active];
    const oppPrevBird = prevOpp.team[oppActIdx] || prevOpp.team[prevOpp.active];
    const myPostBird = nextMe.team[myActIdx] || nextMe.team[nextMe.active];
    const oppPostBird = nextOpp.team[oppActIdx] || nextOpp.team[nextOpp.active];

    const stageEl = document.getElementById('battle-stage-card');
    const myCard = document.getElementById('battle-me-card');
    const oppCard = document.getElementById('battle-opp-card');
    const myFx = document.getElementById('battle-me-fx');
    const oppFx = document.getElementById('battle-opp-fx');
    const myEnergyEl = document.getElementById('battle-me-energy');
    const oppEnergyEl = document.getElementById('battle-opp-energy');
    const myShieldsEl = document.getElementById('battle-me-shields');
    const oppShieldsEl = document.getElementById('battle-opp-shields');
    const revealEl = document.getElementById('battle-clash-reveal');
    const latestEl = document.getElementById('battle-log-latest');

    // Lock controls while animation plays
    renderScoreboardAndAuth();
    const padEl = document.getElementById('battle-action-pad');
    if (padEl) padEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });

    // BEAT 0 (0ms): Reveal both locked moves + Speed Order badge
    if (revealEl) {
      revealEl.classList.remove('hidden');
      const firstTag = firstIsMe ? `${nextMe.name} önce` : `${nextOpp.name} önce`;
      revealEl.innerHTML = `
        <span class="clash-move-pill is-me">${nextMe.name}: ${describeRevealedAction(myAct, myPrevBird)}</span>
        <span class="clash-move-vs">${firstTag}</span>
        <span class="clash-move-pill">${nextOpp.name}: ${describeRevealedAction(oppAct, oppPrevBird)}</span>
      `;
    }
    if (latestEl && Array.isArray(lt.events) && lt.events.length > 0) {
      latestEl.textContent = lt.events.slice(0, 2).join(' • ');
    }

    // BEAT 1 (70ms): Switches & 2-Shield Hex-Lattice Barrier Activation
    scheduleAnim(() => {
      if (myAct === 'switch') {
        triggerCardAnim(myCard, 'is-switch-out', 220);
        scheduleAnim(() => {
          renderFighterCard(myCard, myPrevBird, oppPrevBird, true);
          triggerCardAnim(myCard, 'is-switch-in', 360);
          spawnFxPopup(myFx, 'DEĞİŞTİ', 'is-shield');
        }, 180);
      }
      if (oppAct === 'switch') {
        triggerCardAnim(oppCard, 'is-switch-out', 220);
        scheduleAnim(() => {
          renderFighterCard(oppCard, oppPrevBird, myPrevBird, false);
          triggerCardAnim(oppCard, 'is-switch-in', 360);
          spawnFxPopup(oppFx, 'DEĞİŞTİ', 'is-shield');
        }, 180);
      }
      if (myAct === 'guard') {
        renderShieldsBar(myShieldsEl, nextMe.shields, nextMe.shields);
        triggerCardAnim(myCard, 'is-shield', 900);
        mountShieldDome(myCard, myFx, false);
        spawnFxPopup(myFx, 'TÜY KALKANI', 'is-shield');
        BattleSfx.play('shield');
      }
      if (oppAct === 'guard') {
        renderShieldsBar(oppShieldsEl, nextOpp.shields, nextOpp.shields);
        triggerCardAnim(oppCard, 'is-shield', 900);
        mountShieldDome(oppCard, oppFx, false);
        spawnFxPopup(oppFx, 'TÜY KALKANI', 'is-shield');
        if (myAct !== 'guard') BattleSfx.play('shield');
      }
    }, 70);

    // Helper to play ONE striker's full attack beat (Energy Spend -> Lunge -> Element SVG -> Hit/KO)
    const playStrikeBeat = (attackerIsMe, startDelay) => {
      const act = attackerIsMe ? myAct : oppAct;
      if (!['attack1', 'tactic', 'attack2'].includes(act)) return false;

      const atkCard = attackerIsMe ? myCard : oppCard;
      const defCard = attackerIsMe ? oppCard : myCard;
      const atkFx = attackerIsMe ? myFx : oppFx;
      const defFx = attackerIsMe ? oppFx : myFx;
      const atkEnergyEl = attackerIsMe ? myEnergyEl : oppEnergyEl;
      const defEnergyEl = attackerIsMe ? oppEnergyEl : myEnergyEl;
      const atkPrevE = attackerIsMe ? prevMe.energy : prevOpp.energy;
      const spent = attackerIsMe ? mySpent : oppSpent;
      const defDrained = attackerIsMe ? oppDrained : myDrained;
      const atkBird = attackerIsMe ? myPrevBird : oppPrevBird;
      const defBird = attackerIsMe ? oppPrevBird : myPrevBird;
      const dmg = attackerIsMe ? oppDmgTaken : myDmgTaken;
      const defTag = attackerIsMe ? oppTag : myTag;
      const defKo = attackerIsMe ? oppKo : myKo;
      const heal = attackerIsMe ? myHeal : oppHeal;
      const atkPostBird = attackerIsMe ? myPostBird : oppPostBird;
      const atkColor = TYPE_COLORS[atkBird.type] || '#60a5fa';

      scheduleAnim(() => {
        if (spent > 0) {
          const afterSpend = Math.max(0, atkPrevE - spent);
          renderEnergyBar(atkEnergyEl, afterSpend, { spendFrom: atkPrevE });
          triggerCardAnim(atkEnergyEl, 'is-spending-bar', 560);
          spawnEnergyDelta(atkEnergyEl, `-${spent}`, 'is-spend');
          BattleSfx.play('energySpend');
        }

        triggerCardAnim(atkCard, attackerIsMe ? 'is-strike-up' : 'is-strike-down', 460, atkColor);

        // Impact moment (+160ms into lunge)
        scheduleAnim(() => {
          if (defTag === 'KAÇINDI') {
            triggerCardAnim(defCard, 'is-evade-dodge', 480);
            spawnFxPopup(defFx, 'KAÇINDI', 'is-shield');
            BattleSfx.play('evade');
          } else if (dmg > 0) {
            const isHeavy = dmg >= 95 || defTag === 'KALKAN KIRILDI' || defTag === 'KRİTİK';
            if (defTag === 'KALKAN KIRILDI') {
              mountShieldDome(defCard, defFx, true);
              BattleSfx.play('shatter');
            }

            spawnElementImpactFX(defFx, atkBird.type, isHeavy);
            triggerCardAnim(defCard, isHeavy ? 'is-hit-heavy' : 'is-hit', isHeavy ? 560 : 460);
            triggerCardAnim(stageEl, isHeavy ? 'is-heavy-shake' : 'is-light-shake', isHeavy ? 460 : 300);
            animateHpTransition(defCard, defBird.hp, Math.max(0, defBird.hp - dmg), defBird.max_hp);
            spawnFxPopup(defFx, `-${dmg}`, isHeavy ? 'is-dmg is-heavy' : 'is-dmg');
            if (defTag && defTag !== 'KALKAN' && defTag !== 'SİPER') {
              spawnFxPopup(defFx, defTag, 'is-tag');
            }
            BattleSfx.play(isHeavy ? 'heavyHit' : 'hit');
          }

          if (defDrained > 0) {
            const defPrevE = attackerIsMe ? prevOpp.energy : prevMe.energy;
            triggerCardAnim(defEnergyEl, 'is-drained-bar', 560);
            renderEnergyBar(defEnergyEl, Math.max(0, defPrevE - defDrained), { drainFrom: defPrevE });
            spawnEnergyDelta(defEnergyEl, `-${defDrained} ÇALINDI`, 'is-drain');
            BattleSfx.play('energyDrain');
          }

          if (heal > 0) {
            triggerCardAnim(atkCard, 'is-heal', 740);
            spawnHealSparkles(atkFx);
            spawnFxPopup(atkFx, `+${heal} HP`, 'is-heal');
            animateHpTransition(atkCard, atkBird.hp, atkPostBird.hp, atkBird.max_hp);
            BattleSfx.play('heal');
          }

          if (defKo) {
            scheduleAnim(() => {
              triggerKnockoutCinema(defCard, defFx, stageEl);
              if (lt.second_cancelled) {
                spawnFxPopup(atkFx, 'HIZLI NAKAVT', 'is-tag');
              }
            }, 140);
          }
        }, 160);
      }, startDelay);

      return true;
    };

    // BEAT 2 (280ms): First Striker (Faster SPD!)
    const didFirst = playStrikeBeat(firstIsMe, 280);

    // BEAT 3 (760ms): Second Striker (ONLY if NOT cancelled by first strike KO!)
    const secondDelay = didFirst ? 760 : 320;
    let didSecond = false;
    if (!lt.second_cancelled) {
      didSecond = playStrikeBeat(!firstIsMe, secondDelay);
    }

    // BEAT 4: End-of-Turn Energy Crystal Recharge (+1 / +2 / +3 Comeback!)
    const rechargeAt = didSecond ? 1240 : (myKo || oppKo ? 1120 : 840);
    scheduleAnim(() => {
      const myAfterSpend = Math.max(0, prevMe.energy - mySpent - myDrained);
      const oppAfterSpend = Math.max(0, prevOpp.energy - oppSpent - oppDrained);
      const myNetGain = nextMe.energy - myAfterSpend;
      const oppNetGain = nextOpp.energy - oppAfterSpend;

      if (myNetGain > 0) {
        renderEnergyBar(myEnergyEl, nextMe.energy, { gainFrom: myAfterSpend });
        triggerCardAnim(myEnergyEl, 'is-gaining-bar', 560);
        spawnEnergyDelta(myEnergyEl, `+${myNetGain}${myKo ? ' KIVILCIM' : ''}`, 'is-gain');
        BattleSfx.play('energyGain');
      }
      if (oppNetGain > 0) {
        renderEnergyBar(oppEnergyEl, nextOpp.energy, { gainFrom: oppAfterSpend });
        triggerCardAnim(oppEnergyEl, 'is-gaining-bar', 560);
        spawnEnergyDelta(oppEnergyEl, `+${oppNetGain}`, 'is-gain');
      }
    }, rechargeAt);

    // BEAT 5: Finalize exact post-turn state (or open Free Switch-In Picker!)
    scheduleAnim(() => {
      battleState.isAnimating = false;
      renderAllBattleUI();
      if (lt.p1_auto_sw && nextBattle.status === 'active') {
        triggerCardAnim(document.getElementById(mySide === 'p1' ? 'battle-me-card' : 'battle-opp-card'), 'is-switch-in', 380);
      }
      if (lt.p2_auto_sw && nextBattle.status === 'active') {
        triggerCardAnim(document.getElementById(mySide === 'p2' ? 'battle-me-card' : 'battle-opp-card'), 'is-switch-in', 380);
      }
      if (nextBattle.status === 'finished' && nextBattle.winner_id === nextMe.id) {
        BattleSfx.play('victory');
      }
    }, rechargeAt + 420);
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
      if (battleState.draftDeck.length === 3 && getDeckTotalCost(battleState.draftDeck) <= 7) {
        const savedOk = await saveDeckIfNeeded();
        if (!savedOk) return;
      }
      const res = await callBattleRpc('start_battle', { p_session_token: token, p_mode: mode });
      if (!res || !res.ok) {
        toast((res && res.error) || 'Savaş başlatılamadı');
        return;
      }
      applyBattleSnapshot(res.battle, null);
      toast(mode === 'live'
        ? (res.joined ? 'Canlı düelloya katıldın! Tur 1 başlıyor!' : 'Canlı düello odası açıldı!')
        : 'Antrenman maçı başladı!');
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
    if (battleState.isBusy || battleState.isAnimating || !battleState.currentBattle) return;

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
        setTimeout(() => fetchBattleHub(true), 1750);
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

  async function handleChooseReplacement(index) {
    if (battleState.isBusy || !battleState.currentBattle) return;

    if (battleState.isDemo) {
      const b = battleState.currentBattle;
      b.state.p1.active = index;
      b.state.p1.need_switch = false;
      b.status = 'active';
      b.turn_number += 1;
      b.state.history.unshift(`${b.state.p1.name}, ${b.state.p1.team[index].name} kuşunu sahaya sürdü.`);
      renderAllBattleUI();
      triggerCardAnim(document.getElementById('battle-me-card'), 'is-switch-in', 380);
      return;
    }

    const cards = getCardsBridge();
    const token = cards ? cards.getSessionToken() : null;
    if (!token) return;

    battleState.isBusy = true;
    renderAllBattleUI();

    try {
      const res = await callBattleRpc('choose_replacement_bird', {
        p_session_token: token,
        p_battle_id: battleState.currentBattle.id,
        p_index: index
      });
      if (!res || !res.ok) {
        toast((res && res.error) || 'Yedek kuş seçilemedi');
        return;
      }
      battleState.currentBattle = res.battle;
      renderAllBattleUI();
      triggerCardAnim(document.getElementById('battle-me-card'), 'is-switch-in', 380);
      schedulePolling();
    } catch {
      toast('Seçim gönderilirken bağlantı hatası oluştu');
    } finally {
      battleState.isBusy = false;
      renderAllBattleUI();
    }
  }

  async function handleCancelOrForfeit() {
    const b = battleState.currentBattle;
    if (!b || battleState.isBusy) return;

    if (battleState.isDemo) {
      clearAnimTimers();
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

    if (b.mode === 'live' && ['active', 'selecting_switch'].includes(b.status)) {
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
        battleState.currentBattle = res.battle;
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

  // ==================== Interactive ?demo=battle Competitive v2 Sandbox ====================

  function buildDemoBird(birdId, hpOverride = null) {
    const meta = getMeta(birdId);
    const prof = computeBirdProfile(meta);
    return {
      bird_id: birdId,
      name: meta ? meta.bird.name : birdId,
      rarity: meta ? meta.rarityKey : 'common',
      type: meta ? meta.type.key : 'sky',
      role: prof.role,
      cost: cardCost(meta ? meta.rarityKey : 'common'),
      max_hp: prof.max_hp,
      hp: hpOverride !== null ? hpOverride : prof.max_hp,
      spd: prof.spd,
      fast_dmg: prof.fast_dmg,
      tactic_dmg: prof.tactic_dmg,
      ulti_dmg: prof.ulti_dmg,
      ulti_cost: prof.ulti_cost,
      evade: 0,
      focused: false,
      weakened: false,
      armored: false,
      speed_turns: 0
    };
  }

  function startDemoBattle() {
    clearAnimTimers();
    stopPolling();
    battleState.isDemo = true;
    battleState.switchTrayOpen = false;
    battleState.logExpanded = false;
    battleState.lastAnimatedTurn = 0;

    // 7★ legal teams! Start P1 at 4E and opponent #56 at 120 HP so player can immediately feel Ulti, Shield Break, or KO Cinema!
    const demoBattle = {
      id: 'demo-battle-v2',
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
          energy: 4,
          shields: 2,
          switch_cd: 0,
          need_switch: false,
          team: [buildDemoBird('bird-02'), buildDemoBird('bird-06'), buildDemoBird('bird-03')]
        },
        p2: {
          id: 'cansukus',
          name: 'Cansukuş',
          active: 0,
          energy: 2,
          shields: 2,
          switch_cd: 0,
          need_switch: false,
          team: [buildDemoBird('bird-56', 135), buildDemoBird('bird-16'), buildDemoBird('bird-05')]
        },
        last_turn: null,
        history: ['Competitive v2 Demo hazır! 5 Enerji, 2 Tüy Kalkanı, Hız Önceliği ve Element Direnci aktif.']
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

    // Smart demo AI
    const oppActive = p2.team[p2.active];
    let m2 = { type: 'attack1' };
    if (p2.shields > 0 && p1.energy >= (p1.team[p1.active].ulti_cost || 3) && b.turn_number === 1) {
      m2 = { type: 'guard' }; // Showcase Shield Break vs #02 on Turn 1!
    } else if (p2.energy >= (oppActive.ulti_cost || 3)) {
      m2 = { type: 'attack2' };
    } else if (p2.energy >= 2 && Math.random() < 0.55) {
      m2 = { type: 'tactic' };
    }

    const events = [];
    let act1 = m1.type;
    let act2 = m2.type;
    let g1 = 'none', g2 = 'none';
    let tag1 = '', tag2 = '';
    let spent1 = 0, spent2 = 0, drain1 = 0, drain2 = 0;
    let dmg1to2 = 0, dmg2to1 = 0, heal1 = 0, heal2 = 0;
    let secondCancelled = false;

    // 1. Switches
    if (act1 === 'switch' && p1.switch_cd === 0 && p1.team[m1.index] && p1.team[m1.index].hp > 0) {
      p1.active = m1.index;
      p1.switch_cd = p1.team[p1.active].role === 'pivot' ? 1 : 2;
      tag1 = 'DEĞİŞTİ';
      events.push(`${p1.name}, ${p1.team[p1.active].name} kuşunu sahaya sürdü.`);
    } else {
      p1.switch_cd = Math.max(0, (p1.switch_cd || 0) - 1);
    }
    p2.switch_cd = Math.max(0, (p2.switch_cd || 0) - 1);

    const b1 = p1.team[p1.active];
    const b2 = p2.team[p2.active];

    // 2. Shields
    if (act1 === 'guard') {
      if (p1.shields > 0) { p1.shields -= 1; g1 = 'shield'; tag1 = 'KALKAN'; events.push(`${p1.name} Tüy Kalkanı açtı!`); }
      else { act1 = 'brace'; g1 = 'brace'; tag1 = 'SİPER'; events.push(`${p1.name} Siper Aldı.`); }
    }
    if (act2 === 'guard') {
      if (p2.shields > 0) { p2.shields -= 1; g2 = 'shield'; tag2 = 'KALKAN'; events.push(`${p2.name} Tüy Kalkanı açtı!`); }
      else { act2 = 'brace'; g2 = 'brace'; tag2 = 'SİPER'; events.push(`${p2.name} Siper Aldı.`); }
    }

    // 3. Speed Priority
    const spd1 = getEffectiveSpeed(b1);
    const spd2 = getEffectiveSpeed(b2);
    const first = spd1 > spd2 ? 'p1' : spd2 > spd1 ? 'p2' : 'p1';
    const order = first === 'p1' ? ['p1', 'p2'] : ['p2', 'p1'];

    // 4. Sequential resolution
    order.forEach((side) => {
      const isP1 = side === 'p1';
      let act = isP1 ? act1 : act2;
      if (!['attack1', 'tactic', 'attack2'].includes(act)) return;
      const atkP = isP1 ? p1 : p2;
      const atkB = isP1 ? b1 : b2;
      const defB = isP1 ? b2 : b1;
      const defG = isP1 ? g2 : g1;

      if (atkB.hp <= 0) {
        secondCancelled = true;
        return;
      }

      const cost = act === 'attack2' ? (atkB.ulti_cost || 3) : act === 'tactic' ? 2 : 0;
      if (atkP.energy < cost) act = 'attack1';
      const usedCost = act === 'attack2' ? (atkB.ulti_cost || 3) : act === 'tactic' ? 2 : 0;
      atkP.energy -= usedCost;
      if (isP1) spent1 = usedCost; else spent2 = usedCost;

      let base = act === 'attack2' ? atkB.ulti_dmg : act === 'tactic' ? atkB.tactic_dmg : atkB.fast_dmg;
      let breaks = act === 'attack2' && atkB.bird_id === 'bird-02';
      let pierces = act === 'tactic' && atkB.type === 'night';
      let selfHeal = 0;

      if (act === 'attack1') {
        if (atkB.bird_id === 'bird-02') atkB.evade = 0.25;
        if (atkB.bird_id === 'bird-56') { if (isP1) drain2 += 1; else drain1 += 1; }
      } else if (act === 'tactic') {
        if (atkB.type === 'sun') atkB.focused = true;
        if (atkB.type === 'forest') selfHeal = 18;
        if (atkB.type === 'sky') atkB.speed_turns = 2;
        if (atkB.type === 'fluffy') atkB.armored = true;
        if (atkB.type === 'chaos') defB.weakened = true;
      }

      const elemM = getElementMult(atkB.type, defB.type);
      let mult = elemM;
      let tag = '';
      if (defG === 'shield') {
        if (breaks) tag = 'KALKAN KIRILDI';
        else if (pierces) { mult *= 0.50; tag = 'KALKAN DELİNDİ'; }
        else { mult *= 0.20; tag = 'BLOKLANDI'; }
      } else if (defG === 'brace' && !breaks) {
        mult *= 0.75;
      }
      if (!tag) {
        if (elemM > 1) tag = 'SÜPER ETKİLİ';
        else if (elemM < 1) tag = 'DİRENÇLİ';
      }

      const dmg = Math.max(1, Math.round(base * mult));
      defB.hp = Math.max(0, defB.hp - dmg);
      if (selfHeal > 0 && atkB.hp > 0) atkB.hp = Math.min(atkB.max_hp, atkB.hp + selfHeal);

      events.push(`${atkP.name} (${atkB.name}) ${dmg} hasar vurdu${tag ? ` (${tag})` : ''}.`);
      if (isP1) { dmg1to2 = dmg; heal1 = selfHeal; if (tag) tag2 = tag; }
      else { dmg2to1 = dmg; heal2 = selfHeal; if (tag) tag1 = tag; }
    });

    const ko1 = b1.hp <= 0;
    const ko2 = b2.hp <= 0;
    if (ko1) events.push(`${b1.name} NAKAVT oldu!`);
    if (ko2) events.push(`${b2.name} NAKAVT oldu!`);

    const gain1 = (act1 === 'attack1' && !(ko1 && secondCancelled) ? 2 : 1) + (ko1 ? 1 : 0);
    const gain2 = (act2 === 'attack1' && !(ko2 && secondCancelled) ? 2 : 1) + (ko2 ? 1 : 0);
    p1.energy = Math.max(0, Math.min(5, p1.energy + gain1 - drain1));
    p2.energy = Math.max(0, Math.min(5, p2.energy + gain2 - drain2));

    const alive1 = p1.team.filter((x) => x.hp > 0).length;
    const alive2 = p2.team.filter((x) => x.hp > 0).length;
    let status = 'active', winner = null, autoSw1 = false, autoSw2 = false;

    if (alive1 === 0 && alive2 === 0) { status = 'finished'; winner = null; }
    else if (alive1 === 0) { status = 'finished'; winner = p2.id; }
    else if (alive2 === 0) { status = 'finished'; winner = p1.id; }
    else {
      if (ko1) {
        if (alive1 === 1) { p1.active = p1.team.findIndex((x) => x.hp > 0); autoSw1 = true; }
        else { p1.need_switch = true; status = 'selecting_switch'; }
      }
      if (ko2) {
        p2.active = p2.team.findIndex((x) => x.hp > 0);
        autoSw2 = true;
      }
    }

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
          first_side: first,
          second_cancelled: secondCancelled,
          p1_action: act1,
          p2_action: act2,
          p1_spent: spent1,
          p2_spent: spent2,
          p1_drained: drain1,
          p2_drained: drain2,
          p1_gain: gain1,
          p2_gain: gain2,
          p1_dmg_taken: dmg2to1,
          p2_dmg_taken: dmg1to2,
          p1_heal: heal1,
          p2_heal: heal2,
          p1_tag: tag1,
          p2_tag: tag2,
          p1_ko: ko1,
          p2_ko: ko2,
          p1_auto_sw: autoSw1,
          p2_auto_sw: autoSw2,
          events
        },
        history: [...events, ...(b.state.history || [])].slice(0, 12)
      }
    };

    const animating = applyBattleSnapshot(nextBattle, null);
    if (!animating) renderAllBattleUI();
  }

  // ==================== Event Wiring & Init ====================

  function updateSfxButtonUI() {
    const btn = document.getElementById('btn-battle-sfx');
    if (!btn) return;
    btn.innerHTML = BattleSfx.enabled
      ? `${SVG.soundOn}<span>Ses Açık</span>`
      : `${SVG.soundOff}<span>Sessiz</span>`;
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
    document.getElementById('btn-act-tactic').addEventListener('click', () => handleSubmitMove({ type: 'tactic' }));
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
      clearAnimTimers();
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
