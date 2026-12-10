/* Phasmophobia: Card Game — Core State Machine & UI (window.PhasmoGame) */
(function (global) {
  'use strict';

  const Data = global.PhasmoData;
  const AudioFX = global.PhasmoAudio;
  const STATS_KEY = 'phasmo_card_stats_v2';

  const ICONS = {
    event: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    hunt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c-4.5 0-8 3.5-8 8 0 3.1 1.7 5.8 4 7.2V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.8c2.3-1.4 4-4.1 4-7.2 0-4.5-3.5-8-8-8z"/><circle cx="9" cy="10" r="1.4" fill="currentColor"/><circle cx="15" cy="10" r="1.4" fill="currentColor"/><path d="M10 15h4"/></svg>',
    utility: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    cursed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M12 5v2"/><path d="M12 17v2"/></svg>',
    neutral: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>'
  };

  let stats = loadStats();
  let state = null;
  let flipTimer = null;
  let huntFxTimer = null;

  const dom = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheDom() {
    const ids = [
      'flashlight-glow', 'location-line', 'stat-money', 'stat-streak', 'stat-wins',
      'difficulty-select', 'sound-btn', 'help-btn', 'sanity-val', 'sanity-bar',
      'threat-val', 'threat-pips', 'emf-val', 'emf-leds', 'deck-size',
      'power-pill', 'crucifix-pill', 'smudge-pill', 'card-3d', 'card-front',
      'card-type', 'card-turn', 'card-icon', 'card-name', 'card-flavor', 'card-chips',
      'cursed-banner', 'cursed-use-btn', 'cursed-skip-btn', 'draw-btn', 'breaker-btn',
      'new-btn', 'use-crucifix-btn', 'use-smudge-btn', 'use-pills-btn',
      'crucifix-count', 'smudge-count', 'pills-count', 'log', 'found-count',
      'reset-notes-btn', 'evidence-list', 'ghosts-match-count', 'ghosts-grid',
      'selected-readout', 'extract-btn', 'endgame-modal', 'endgame-badge',
      'endgame-title', 'endgame-subtitle', 'endgame-reveal', 'endgame-metrics',
      'modal-new-btn', 'help-modal', 'close-help-btn', 'help-ok-btn'
    ];
    ids.forEach(function (id) {
      dom[id] = $(id);
    });
  }

  function loadStats() {
    const fallback = { played: 0, wins: 0, streak: 0, bestStreak: 0, money: 0, difficulty: 'professional' };
    try {
      const raw = global.localStorage.getItem(STATS_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Object.assign({}, fallback, parsed);
    } catch (e) {
      return fallback;
    }
  }

  function saveStats() {
    try {
      global.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch (e) {}
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function getEvidenceById(id) {
    return Data.EVIDENCES.find(function (e) { return e.id === id; });
  }

  function getGhostById(id) {
    return Data.GHOSTS.find(function (g) { return g.id === id; });
  }

  function buildDeck(ghost, diff) {
    const deck = [];

    // 2 copies of each of the secret ghost's 3 real evidences
    ghost.evidences.forEach(function (evId) {
      const ev = getEvidenceById(evId);
      for (let i = 0; i < 2; i++) {
        deck.push({
          category: 'evidence',
          evidenceId: ev.id,
          name: ev.name,
          flavor: ev.desc,
          emfLevel: ev.id === 'emf5' ? 5 : (ghost.id === 'oni' ? 4 : 3),
          svg: ev.svg,
          color: ev.color
        });
      }
    });

    // 8 paranormal event cards (ensure at least 1 power outage)
    const powerOutTemplate = Data.EVENT_TEMPLATES.find(function (t) { return t.tag === 'power_out'; });
    const otherEvents = Data.EVENT_TEMPLATES.filter(function (t) { return t.tag !== 'power_out'; });

    deck.push(Object.assign({ category: 'event', svg: ICONS.event }, powerOutTemplate));
    for (let i = 0; i < 7; i++) {
      const tpl = i < otherEvents.length ? otherEvents[i] : pickRandom(otherEvents);
      deck.push(Object.assign({ category: 'event', svg: ICONS.event }, tpl));
    }

    // Hunt cards
    const huntCount = 2 + diff.extraHunts + (ghost.id === 'demon' ? 1 : 0);
    for (let i = 0; i < huntCount; i++) {
      const huntTpl = Data.HUNT_TEMPLATES[i % Data.HUNT_TEMPLATES.length];
      deck.push(Object.assign({ category: 'hunt', svg: ICONS.hunt }, huntTpl));
    }

    // 2 Utility cards
    Data.UTILITY_TEMPLATES.forEach(function (uTpl) {
      deck.push(Object.assign({ category: 'utility', svg: ICONS.utility }, uTpl));
    });

    // 1 Cursed Tarot card
    const cursedTpl = Data.CURSED_TEMPLATES[0];
    deck.push(Object.assign({ category: 'cursed', svg: ICONS.cursed, consumed: false }, cursedTpl));

    return shuffle(deck);
  }

  function startNewContract() {
    clearTimeout(flipTimer);
    clearTimeout(huntFxTimer);
    document.body.setAttribute('data-hunt', 'false');

    const diffKey = dom['difficulty-select'].value || stats.difficulty || 'professional';
    const diff = Data.DIFFICULTIES[diffKey] || Data.DIFFICULTIES.professional;
    stats.difficulty = diff.id;
    saveStats();

    const secretGhost = pickRandom(Data.GHOSTS);
    const location = pickRandom(Data.LOCATIONS);

    state = {
      difficulty: diff,
      location: location,
      secretGhost: secretGhost,
      deck: buildDeck(secretGhost, diff),
      discard: [],
      turn: 0,
      sanity: diff.startSanity,
      threat: 0,
      emfLevel: 1,
      powerOn: true,
      crucifixPlaced: false,
      smudgeTurns: 0,
      items: {
        crucifix: diff.items.crucifix,
        smudge: diff.items.smudge,
        pills: diff.items.pills
      },
      foundEvidences: [],
      ruledOutEvidences: [],
      selectedGhostId: null,
      pendingCursed: false,
      gameOver: false
    };

    dom['endgame-modal'].hidden = true;
    dom['cursed-banner'].hidden = true;
    dom['log'].innerHTML = '';

    dom['location-line'].textContent = location.name + ' (' + location.size + ') — ' + location.flavor;
    setCardFront({
      category: 'neutral',
      badge: 'КОНТРАКТ',
      name: 'Войдите в дом',
      flavor: 'Тяните карты, фиксируйте улики в журнале и следите за рассудком.',
      svg: ICONS.neutral,
      chips: []
    }, true);

    logEvent('Контракт: ' + location.name + '. Сложность: ' + diff.name + '. Удачи, охотник!', 'info');
    updateAllUI();
  }

  function setCardFront(info, immediateFlip) {
    clearTimeout(flipTimer);
    const card3d = dom['card-3d'];
    const applyFront = function () {
      dom['card-front'].setAttribute('data-category', info.category || 'neutral');
      dom['card-type'].textContent = info.badge || 'КАРТА';
      dom['card-turn'].textContent = 'ХОД ' + state.turn;
      dom['card-icon'].innerHTML = info.svg || ICONS.neutral;
      dom['card-icon'].style.color = info.color || '';
      dom['card-name'].textContent = info.name;
      dom['card-flavor'].textContent = info.flavor || '';

      const chipsEl = dom['card-chips'];
      chipsEl.innerHTML = '';
      (info.chips || []).forEach(function (ch) {
        const span = document.createElement('span');
        span.className = 'chip ' + (ch.cls || '');
        span.textContent = ch.text;
        chipsEl.appendChild(span);
      });
      card3d.classList.add('is-flipped');
    };

    if (immediateFlip) {
      applyFront();
      return;
    }

    card3d.classList.remove('is-flipped');
    flipTimer = setTimeout(applyFront, 180);
  }

  function drawCard() {
    if (!state || state.gameOver || state.pendingCursed) return;

    AudioFX.cardFlip();

    if (state.deck.length === 0) {
      const recyclable = state.discard.filter(function (c) { return !c.consumed; });
      if (recyclable.length === 0) {
        state.deck = buildDeck(state.secretGhost, state.difficulty);
      } else {
        state.deck = shuffle(recyclable);
      }
      state.discard = [];
      logEvent('Колода закончилась — перетасовываем оставшиеся карты.', 'info');
    }

    state.turn += 1;

    // Dark penalty before resolving card if breaker is off
    let darkPenalty = 0;
    if (!state.powerOn) {
      darkPenalty = state.secretGhost.id === 'mare' ? 8 : 5;
      state.sanity = clamp(state.sanity - darkPenalty, 0, 100);
    }

    const card = state.deck.pop();
    if (card.category !== 'cursed') {
      state.discard.push(card);
    }

    resolveCard(card, darkPenalty);
    updateAllUI();
    checkEndgameConditions();
  }

  function resolveCard(card, darkPenalty) {
    const ghost = state.secretGhost;
    const diff = state.difficulty;
    const chips = [];

    if (darkPenalty > 0) {
      chips.push({ text: 'Темнота: −' + darkPenalty + '% рассудка', cls: 'chip-bad' });
    }

    if (card.category === 'evidence') {
      const isNew = state.foundEvidences.indexOf(card.evidenceId) === -1;
      if (isNew) {
        state.foundEvidences.push(card.evidenceId);
        // Remove from manual exclusions if player had ruled it out
        state.ruledOutEvidences = state.ruledOutEvidences.filter(function (id) { return id !== card.evidenceId; });
        chips.push({ text: 'НОВАЯ УЛИКА!', cls: 'chip-info' });
        logEvent('Обнаружена улика: ' + card.name + ' (' + state.foundEvidences.length + '/3).', 'evidence');
      } else {
        chips.push({ text: 'Подтверждено повторно', cls: 'chip-info' });
        logEvent('Повторный сигнал улики: ' + card.name + '.', 'info');
      }

      state.emfLevel = card.evidenceId === 'emf5' ? 5 : (ghost.id === 'oni' ? 4 : 3);
      AudioFX.evidence(card.evidenceId === 'emf5');

      // Consume smudge turn on non-hunt draws too
      consumeSmudgeTurn();

      if (state.foundEvidences.length === 3) {
        autoSelectMatchingGhostIfSingle();
        logEvent('Все 3 улики собраны! Выберите призрака в журнале и уезжайте в фургоне.', 'win');
      }

      setCardFront({
        category: 'evidence',
        badge: 'УЛИКА',
        name: card.name,
        flavor: card.flavor,
        svg: card.svg,
        color: card.color,
        chips: chips
      });
      return;
    }

    if (card.category === 'event') {
      let sanityLoss = Math.round(Math.abs(card.sanityDelta) * diff.eventSanityMult);
      // Ghost passive traits
      if (ghost.id === 'wraith') sanityLoss += 3;
      if (ghost.id === 'phantom' && card.tag === 'apparition') sanityLoss += 6;
      if (ghost.id === 'poltergeist' && card.tag === 'noise') sanityLoss += 4;
      if (ghost.id === 'banshee' && card.tag === 'whisper') sanityLoss += 5;
      if (ghost.id === 'jinn' && state.powerOn && card.tag === 'light') sanityLoss += 6;
      if (ghost.id === 'yurei' && card.tag === 'door') sanityLoss += 8;
      if (ghost.id === 'oni' && card.tag === 'apparition') sanityLoss += 4;

      state.sanity = clamp(state.sanity - sanityLoss, 0, 100);
      chips.push({ text: '−' + sanityLoss + '% рассудка', cls: 'chip-bad' });

      let threatGain = card.threatDelta || 0;
      if (threatGain > 0) {
        state.threat = clamp(state.threat + threatGain, 0, diff.maxThreat);
        chips.push({ text: '+' + threatGain + ' Угроза', cls: 'chip-bad' });
      }

      state.emfLevel = ghost.id === 'oni' ? Math.min(4, card.emfLevel + 1) : card.emfLevel;

      if (card.tag === 'power_out') {
        state.powerOn = false;
        chips.push({ text: 'Свет отключён', cls: 'chip-bad' });
        AudioFX.powerOut();
        logEvent('Событие: ' + card.name + '. В доме погас свет (включите щиток кнопкой B).', 'danger');
      } else {
        AudioFX.event();
        logEvent('Событие: ' + card.name + ' (−' + sanityLoss + '% рассудка' + (threatGain ? ', +' + threatGain + ' угроза' : '') + ').', threatGain ? 'danger' : 'info');
      }

      consumeSmudgeTurn();

      setCardFront({
        category: 'event',
        badge: 'СОБЫТИЕ',
        name: card.name,
        flavor: card.flavor,
        svg: card.svg,
        chips: chips
      });
      return;
    }

    if (card.category === 'hunt') {
      state.emfLevel = 5;

      // 1. Shade shyness check
      if (ghost.id === 'shade' && state.sanity >= 65) {
        state.sanity = clamp(state.sanity - 6, 0, 100);
        chips.push({ text: 'Охота сорвалась (застенчивый призрак)', cls: 'chip-good' });
        chips.push({ text: '−6% рассудка', cls: 'chip-bad' });
        AudioFX.event();
        logEvent('Призрак показался в коридоре, но словно передумал нападать и растворился в тени.', 'info');
        consumeSmudgeTurn();
        setCardFront({
          category: 'event',
          badge: 'ПРОЯВЛЕНИЕ',
          name: 'Ложная охота',
          flavor: 'Тень мелькнула у порога и отступила — пока вы сохраняете ясность ума.',
          svg: ICONS.event,
          chips: chips
        });
        return;
      }

      // 2. Smudge stick protection
      if (state.smudgeTurns > 0) {
        consumeSmudgeTurn();
        chips.push({ text: 'Сорвано благовонием!', cls: 'chip-good' });
        AudioFX.smudge();
        logEvent('Охота сорвана! Запах благовония дезориентировал призрака.', 'utility');
        setCardFront({
          category: 'utility',
          badge: 'ЗАЩИТА',
          name: 'Благовоние сработало!',
          flavor: card.flavor + ' Но густой дым отпугнул призрака.',
          svg: ICONS.utility,
          chips: chips
        });
        return;
      }

      // 3. Crucifix protection
      if (state.crucifixPlaced) {
        state.crucifixPlaced = false;
        chips.push({ text: 'Остановлено распятием!', cls: 'chip-good' });
        AudioFX.crucifix();
        logEvent('Распятие на полу вспыхнуло и обуглилось — охота остановлена!', 'utility');
        setCardFront({
          category: 'utility',
          badge: 'ЗАЩИТА',
          name: 'Распятие спасло вас!',
          flavor: 'Дерево почернело от жара, не позволив призраку начать охоту.',
          svg: ICONS.utility,
          chips: chips
        });
        return;
      }

      // 4. Full Hunt hits
      let threatGain = (diff.id === 'amateur' && state.sanity >= 60) ? 1 : 2;
      if (ghost.id === 'revenant') threatGain += 1;
      if (ghost.id === 'mare' && !state.powerOn) threatGain += 1;

      let sanityHit = diff.id === 'amateur' ? 10 : 15;
      if (ghost.id === 'mare' && !state.powerOn) sanityHit += 5;

      state.threat = clamp(state.threat + threatGain, 0, diff.maxThreat);
      state.sanity = clamp(state.sanity - sanityHit, 0, 100);

      chips.push({ text: '+' + threatGain + ' УГРОЗА', cls: 'chip-bad' });
      chips.push({ text: '−' + sanityHit + '% рассудка', cls: 'chip-bad' });

      triggerHuntVisuals();
      AudioFX.hunt();
      logEvent('ОХОТА! ' + card.name + ' (+' + threatGain + ' к угрозе, −' + sanityHit + '% рассудка).', 'danger');

      setCardFront({
        category: 'hunt',
        badge: 'ОХОТА',
        name: card.name,
        flavor: card.flavor,
        svg: card.svg,
        chips: chips
      });
      return;
    }

    if (card.category === 'utility') {
      state.emfLevel = 1;
      if (card.id === 'calm') {
        state.sanity = clamp(state.sanity + card.sanityDelta, 0, 100);
        if (state.threat > 0) {
          state.threat = clamp(state.threat + card.threatDelta, 0, diff.maxThreat);
          chips.push({ text: '−1 Угроза', cls: 'chip-good' });
        }
        chips.push({ text: '+' + card.sanityDelta + '% рассудка', cls: 'chip-good' });
        AudioFX.pills();
        logEvent('Передышка: +' + card.sanityDelta + '% рассудка, атмосфера немного разрядилась.', 'utility');
      } else {
        state.sanity = clamp(state.sanity + card.sanityDelta, 0, 100);
        const itemPool = ['crucifix', 'smudge', 'pills'];
        const bonusKey = pickRandom(itemPool);
        state.items[bonusKey] += 1;
        const itemNames = { crucifix: 'Распятие', smudge: 'Благовоние', pills: 'Таблетки' };
        chips.push({ text: '+1 ' + itemNames[bonusKey], cls: 'chip-good' });
        chips.push({ text: '+' + card.sanityDelta + '% рассудка', cls: 'chip-good' });
        AudioFX.evidence(false);
        logEvent('Найден запасной кейс: получено снаряжение «' + itemNames[bonusKey] + '».', 'utility');
      }

      consumeSmudgeTurn();
      setCardFront({
        category: 'utility',
        badge: 'ПОДДЕРЖКА',
        name: card.name,
        flavor: card.flavor,
        svg: card.svg,
        chips: chips
      });
      return;
    }

    if (card.category === 'cursed') {
      state.emfLevel = 4;
      state.pendingCursed = true;
      card.consumed = true;
      dom['cursed-banner'].hidden = false;
      AudioFX.cursed();
      logEvent('Найдена Проклятая карта Таро! Выберите: рискнуть или отложить её.', 'cursed');
      setCardFront({
        category: 'cursed',
        badge: 'ПРОКЛЯТЫЙ ПРЕДМЕТ',
        name: card.name,
        flavor: card.flavor,
        svg: card.svg,
        chips: [{ text: 'Требуется решение', cls: 'chip-cursed' }]
      });
    }
  }

  function resolveCursed(useIt) {
    if (!state || !state.pendingCursed || state.gameOver) return;
    state.pendingCursed = false;
    dom['cursed-banner'].hidden = true;

    if (!useIt) {
      AudioFX.click();
      logEvent('Вы аккуратно отложили карту Таро в сторону.', 'info');
      updateAllUI();
      return;
    }

    const roll = Math.random();
    if (roll < 0.55) {
      // Good tarot outcome
      const missing = state.secretGhost.evidences.filter(function (id) {
        return state.foundEvidences.indexOf(id) === -1;
      });
      if (missing.length > 0) {
        const revealedId = pickRandom(missing);
        const ev = getEvidenceById(revealedId);
        state.foundEvidences.push(revealedId);
        state.ruledOutEvidences = state.ruledOutEvidences.filter(function (id) { return id !== revealedId; });
        AudioFX.evidence(revealedId === 'emf5');
        logEvent('Таро — «Жрица»! Раскрыта настоящая улика: ' + ev.name + '!', 'cursed');
        if (state.foundEvidences.length === 3) {
          autoSelectMatchingGhostIfSingle();
        }
        setCardFront({
          category: 'evidence',
          badge: 'ТАРО // УДАЧА',
          name: ev.name,
          flavor: 'Карта вспыхнула голубым пламенем и указала верную улику.',
          svg: ev.svg,
          color: ev.color,
          chips: [{ text: 'НОВАЯ УЛИКА!', cls: 'chip-info' }]
        }, true);
      } else {
        state.sanity = clamp(state.sanity + 30, 0, 100);
        AudioFX.pills();
        logEvent('Таро — «Солнце»! Восстановлено +30% рассудка.', 'utility');
      }
    } else {
      // Bad tarot outcome: Death / immediate hunt
      const threatHit = 2;
      state.threat = clamp(state.threat + threatHit, 0, state.difficulty.maxThreat);
      state.sanity = clamp(state.sanity - 15, 0, 100);
      triggerHuntVisuals();
      AudioFX.hunt();
      logEvent('Таро — «Смерть»! Карта спровоцировала ярость призрака (+2 угроза, −15% рассудка)!', 'danger');
      setCardFront({
        category: 'hunt',
        badge: 'ТАРО // ПРОКЛЯТИЕ',
        name: 'Вытянута карта «Смерть»!',
        flavor: 'Воздух леденеет, двери захлопываются!',
        svg: ICONS.hunt,
        chips: [{ text: '+2 УГРОЗА', cls: 'chip-bad' }, { text: '−15% рассудка', cls: 'chip-bad' }]
      }, true);
    }

    updateAllUI();
    checkEndgameConditions();
  }

  function consumeSmudgeTurn() {
    if (state.smudgeTurns > 0) {
      state.smudgeTurns -= 1;
    }
  }

  function triggerHuntVisuals() {
    clearTimeout(huntFxTimer);
    document.body.setAttribute('data-hunt', 'true');
    huntFxTimer = setTimeout(function () {
      document.body.setAttribute('data-hunt', 'false');
    }, 950);
  }

  function useCrucifix() {
    if (!state || state.gameOver || state.pendingCursed) return;
    if (state.items.crucifix <= 0 || state.crucifixPlaced) return;
    state.items.crucifix -= 1;
    state.crucifixPlaced = true;
    AudioFX.crucifix();
    logEvent('Вы положили распятие на пол — следующая охота будет заблокирована.', 'utility');
    updateAllUI();
  }

  function useSmudge() {
    if (!state || state.gameOver || state.pendingCursed) return;
    if (state.items.smudge <= 0) return;
    state.items.smudge -= 1;
    const duration = state.secretGhost.id === 'spirit' ? 4 : 2;
    state.smudgeTurns = Math.max(state.smudgeTurns, duration);
    if (state.threat > 0) {
      state.threat = clamp(state.threat - 1, 0, state.difficulty.maxThreat);
    }
    AudioFX.smudge();
    logEvent('Вы зажгли благовоние: защита от охоты и −1 угроза.', 'utility');
    updateAllUI();
  }

  function usePills() {
    if (!state || state.gameOver || state.pendingCursed) return;
    if (state.items.pills <= 0 || state.sanity >= 100) return;
    state.items.pills -= 1;
    state.sanity = clamp(state.sanity + 35, 0, 100);
    AudioFX.pills();
    logEvent('Приняты таблетки: рассудок восстановлен (+35%).', 'utility');
    updateAllUI();
  }

  function flipBreaker() {
    if (!state || state.gameOver || state.pendingCursed || state.powerOn) return;
    state.powerOn = true;
    AudioFX.powerOn();
    logEvent('Вы добрались до подвала и включили электрощиток. Свет восстановлен.', 'utility');
    updateAllUI();
  }

  function toggleEvidenceNote(evId) {
    if (!state || state.gameOver) return;
    if (state.foundEvidences.indexOf(evId) !== -1) return; // found evidences stay locked
    AudioFX.click();
    const idx = state.ruledOutEvidences.indexOf(evId);
    if (idx === -1) {
      state.ruledOutEvidences.push(evId);
    } else {
      state.ruledOutEvidences.splice(idx, 1);
    }
    updateJournalUI();
  }

  function resetManualNotes() {
    if (!state) return;
    AudioFX.click();
    state.ruledOutEvidences = [];
    updateJournalUI();
  }

  function selectGhost(ghostId) {
    if (!state || state.gameOver) return;
    AudioFX.click();
    state.selectedGhostId = state.selectedGhostId === ghostId ? null : ghostId;
    updateJournalUI();
  }

  function isGhostPossible(ghost) {
    // Must contain all found evidences
    for (let i = 0; i < state.foundEvidences.length; i++) {
      if (ghost.evidences.indexOf(state.foundEvidences[i]) === -1) {
        return false;
      }
    }
    // Must not contain any manually ruled-out evidence
    for (let j = 0; j < state.ruledOutEvidences.length; j++) {
      if (ghost.evidences.indexOf(state.ruledOutEvidences[j]) !== -1) {
        return false;
      }
    }
    return true;
  }

  function autoSelectMatchingGhostIfSingle() {
    const possible = Data.GHOSTS.filter(isGhostPossible);
    if (possible.length === 1 && !state.selectedGhostId) {
      state.selectedGhostId = possible[0].id;
    }
  }

  function checkEndgameConditions() {
    if (state.threat >= state.difficulty.maxThreat) {
      finishContract('died');
    }
  }

  function extractInVan() {
    if (!state || state.gameOver || !state.selectedGhostId || state.pendingCursed) return;
    const correct = state.selectedGhostId === state.secretGhost.id;
    finishContract(correct ? 'win' : 'wrong');
  }

  function finishContract(outcome) {
    state.gameOver = true;
    state.pendingCursed = false;
    dom['cursed-banner'].hidden = true;

    stats.played += 1;
    let reward = 0;

    if (outcome === 'win') {
      const evidenceBonus = state.foundEvidences.length * 25;
      const sanityBonus = state.sanity >= 50 ? 50 : 0;
      reward = state.difficulty.payout + evidenceBonus + sanityBonus;
      stats.wins += 1;
      stats.streak += 1;
      stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      stats.money += reward;
      AudioFX.win();
      logEvent('ПОБЕДА! Призрак «' + state.secretGhost.name + '» определён верно. Награда: $' + reward + '.', 'win');
    } else if (outcome === 'wrong') {
      stats.streak = 0;
      reward = 25;
      stats.money += reward;
      AudioFX.lose();
      logEvent('ОШИБКА! Вы выбрали «' + getGhostById(state.selectedGhostId).name + '», но в доме был «' + state.secretGhost.name + '».', 'danger');
    } else {
      stats.streak = 0;
      AudioFX.lose();
      logEvent('ПОРАЖЕНИЕ! Призрак настиг вас во время охоты. Это был «' + state.secretGhost.name + '».', 'danger');
    }

    saveStats();
    updateAllUI();
    showEndgameModal(outcome, reward);
  }

  function showEndgameModal(outcome, reward) {
    const ghost = state.secretGhost;
    const evNames = ghost.evidences.map(function (id) { return getEvidenceById(id).name; }).join(' • ');
    const guess = state.selectedGhostId ? getGhostById(state.selectedGhostId).name : 'Не выбран';

    const badge = dom['endgame-badge'];
    badge.className = 'modal-badge ' + (outcome === 'win' ? 'win' : 'lose');

    if (outcome === 'win') {
      badge.textContent = 'КОНТРАКТ ВЫПОЛНЕН';
      dom['endgame-title'].textContent = 'Призрак успешно опознан!';
      dom['endgame-subtitle'].textContent = 'Фургон увозит команду с объекта ' + state.location.name + ' с подтверждёнными данными.';
    } else if (outcome === 'wrong') {
      badge.textContent = 'НЕВЕРНЫЙ ДИАГНОЗ';
      dom['endgame-title'].textContent = 'Вы ошиблись с типом призрака';
      dom['endgame-subtitle'].textContent = 'Команда выжила, но корпорация не засчитала полную выплату за контракт.';
    } else {
      badge.textContent = 'ОХОТНИК ПОГИБ';
      dom['endgame-title'].textContent = 'Угроза достигла предела';
      dom['endgame-subtitle'].textContent = 'Призрак захлопнул выходную дверь и настиг вас в темноте.';
    }

    dom['endgame-reveal'].innerHTML =
      '<div><strong>Настоящий призрак:</strong> ' + escapeHtml(ghost.name) + ' (' + escapeHtml(ghost.enName) + ')</div>' +
      '<div><strong>Его улики:</strong> ' + escapeHtml(evNames) + '</div>' +
      '<div><strong>Ваш выбор:</strong> ' + escapeHtml(guess) + '</div>' +
      '<div style="margin-top:6px; color:var(--muted);"><em>' + escapeHtml(ghost.description) + '</em></div>';

    dom['endgame-metrics'].innerHTML =
      '<div class="metric-box"><div class="m-lbl">Выплата</div><div class="m-val">+$' + reward + '</div></div>' +
      '<div class="metric-box"><div class="m-lbl">Ходов</div><div class="m-val">' + state.turn + '</div></div>' +
      '<div class="metric-box"><div class="m-lbl">Рассудок</div><div class="m-val">' + state.sanity + '%</div></div>';

    dom['endgame-modal'].hidden = false;
  }

  function updateAllUI() {
    if (!state) return;

    // Header stats
    dom['stat-money'].textContent = '$' + stats.money;
    dom['stat-streak'].textContent = String(stats.streak);
    dom['stat-wins'].textContent = stats.wins + '/' + stats.played;

    // Body atmosphere attributes
    document.body.setAttribute('data-power', state.powerOn ? 'on' : 'off');
    document.body.setAttribute('data-sanity', state.sanity <= 35 ? 'low' : 'high');

    // Sanity HUD
    dom['sanity-val'].textContent = state.sanity + '%';
    dom['sanity-bar'].style.width = state.sanity + '%';
    dom['sanity-bar'].className = 'sanity-fill' + (state.sanity <= 30 ? ' low' : state.sanity <= 60 ? ' mid' : '');

    // Threat pips HUD
    dom['threat-val'].textContent = state.threat + ' / ' + state.difficulty.maxThreat;
    const pipsEl = dom['threat-pips'];
    pipsEl.innerHTML = '';
    for (let i = 0; i < state.difficulty.maxThreat; i++) {
      const pip = document.createElement('span');
      pip.className = 'threat-pip' + (i < state.threat ? ' active' : '');
      pipsEl.appendChild(pip);
    }

    // EMF LEDs
    dom['emf-val'].textContent = 'УР. ' + state.emfLevel;
    const leds = dom['emf-leds'].querySelectorAll('.emf-led');
    leds.forEach(function (led) {
      const lvl = Number(led.getAttribute('data-lvl'));
      led.classList.toggle('on', lvl <= state.emfLevel);
    });

    // Status pills & deck
    dom['deck-size'].textContent = String(state.deck.length);
    dom['power-pill'].textContent = state.powerOn ? '💡 Свет: ВКЛ' : '🌑 Свет: ВЫКЛ';
    dom['power-pill'].className = 'pill ' + (state.powerOn ? 'pill-on' : 'pill-off');
    dom['crucifix-pill'].hidden = !state.crucifixPlaced;
    dom['crucifix-pill'].className = 'pill pill-shield';
    dom['smudge-pill'].hidden = state.smudgeTurns <= 0;
    dom['smudge-pill'].className = 'pill pill-shield';
    dom['smudge-pill'].textContent = '🌿 Дым: ' + state.smudgeTurns + ' ход.';

    // Controls
    const locked = state.gameOver || state.pendingCursed;
    dom['draw-btn'].disabled = locked;
    dom['breaker-btn'].hidden = state.powerOn;
    dom['breaker-btn'].disabled = locked;

    // Equipment counts & availability
    dom['crucifix-count'].textContent = String(state.items.crucifix);
    dom['smudge-count'].textContent = String(state.items.smudge);
    dom['pills-count'].textContent = String(state.items.pills);

    dom['use-crucifix-btn'].disabled = locked || state.items.crucifix <= 0 || state.crucifixPlaced;
    dom['use-smudge-btn'].disabled = locked || state.items.smudge <= 0;
    dom['use-pills-btn'].disabled = locked || state.items.pills <= 0 || state.sanity >= 100;

    updateJournalUI();
  }

  function updateJournalUI() {
    dom['found-count'].textContent = state.foundEvidences.length + ' / 3';

    // Evidence buttons
    const evList = dom['evidence-list'];
    evList.innerHTML = '';
    Data.EVIDENCES.forEach(function (ev) {
      const isFound = state.foundEvidences.indexOf(ev.id) !== -1;
      const isRuled = state.ruledOutEvidences.indexOf(ev.id) !== -1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ev-item' + (isFound ? ' is-found' : isRuled ? ' is-ruled-out' : '');
      btn.title = isFound ? 'Улика подтверждена: ' + ev.name : 'Нажмите, чтобы вычеркнуть / вернуть улику';
      btn.innerHTML =
        '<span class="ev-svg" style="color:' + ev.color + '">' + ev.svg + '</span>' +
        '<span>' + escapeHtml(ev.short) + '</span>' +
        '<span class="ev-state-tag">' + (isFound ? '✓' : isRuled ? '✕' : '') + '</span>';
      btn.addEventListener('click', function () {
        toggleEvidenceNote(ev.id);
      });
      evList.appendChild(btn);
    });

    // Ghosts grid
    const ghostsGrid = dom['ghosts-grid'];
    ghostsGrid.innerHTML = '';
    let matchCount = 0;

    Data.GHOSTS.forEach(function (ghost) {
      const possible = isGhostPossible(ghost);
      if (possible) matchCount += 1;
      const isSelected = state.selectedGhostId === ghost.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ghost-card' + (!possible ? ' is-impossible' : '') + (isSelected ? ' is-selected' : '');

      const evTags = ghost.evidences.map(function (evId) {
        const ev = getEvidenceById(evId);
        const matched = state.foundEvidences.indexOf(evId) !== -1;
        return '<span class="ghost-ev-tag' + (matched ? ' matched' : '') + '">' + escapeHtml(ev.short) + '</span>';
      }).join('');

      card.innerHTML =
        '<div class="ghost-title-row"><span class="ghost-name">' + escapeHtml(ghost.name) + '</span><span class="ghost-en">' + escapeHtml(ghost.enName) + '</span></div>' +
        '<div class="ghost-ev-tags">' + evTags + '</div>' +
        '<div class="ghost-trait">' + escapeHtml(ghost.trait) + '</div>';

      card.addEventListener('click', function () {
        selectGhost(ghost.id);
      });
      ghostsGrid.appendChild(card);
    });

    dom['ghosts-match-count'].textContent = matchCount + ' / ' + Data.GHOSTS.length;

    // Extract button & selection readout
    if (state.selectedGhostId) {
      const g = getGhostById(state.selectedGhostId);
      dom['selected-readout'].innerHTML = 'Выбран призрак: <strong>' + escapeHtml(g.name) + '</strong>';
    } else {
      dom['selected-readout'].textContent = 'Выберите призрака в журнале перед отъездом';
    }

    const canExtract = !state.gameOver && !state.pendingCursed && Boolean(state.selectedGhostId);
    dom['extract-btn'].disabled = !canExtract;
    dom['extract-btn'].classList.toggle('ready-pulse', canExtract && state.foundEvidences.length === 3 && matchCount === 1);
  }

  function logEvent(text, type) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const entry = document.createElement('div');
    entry.className = 'log-entry type-' + (type || 'info');
    entry.innerHTML = '<span class="time">[' + time + ']</span><span>' + escapeHtml(text) + '</span>';
    dom['log'].prepend(entry);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (s) {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return map[s];
    });
  }

  function updateSoundBtn() {
    const muted = AudioFX.isMuted();
    dom['sound-btn'].textContent = muted ? '🔇' : '🔊';
    dom['sound-btn'].title = muted ? 'Включить звук [M]' : 'Выключить звук [M]';
  }

  function bindEvents() {
    dom['draw-btn'].addEventListener('click', drawCard);
    dom['breaker-btn'].addEventListener('click', flipBreaker);
    dom['new-btn'].addEventListener('click', function () {
      AudioFX.click();
      startNewContract();
    });
    dom['modal-new-btn'].addEventListener('click', function () {
      AudioFX.click();
      startNewContract();
    });

    dom['use-crucifix-btn'].addEventListener('click', useCrucifix);
    dom['use-smudge-btn'].addEventListener('click', useSmudge);
    dom['use-pills-btn'].addEventListener('click', usePills);
    dom['reset-notes-btn'].addEventListener('click', resetManualNotes);
    dom['extract-btn'].addEventListener('click', extractInVan);

    dom['cursed-use-btn'].addEventListener('click', function () { resolveCursed(true); });
    dom['cursed-skip-btn'].addEventListener('click', function () { resolveCursed(false); });

    dom['difficulty-select'].addEventListener('change', function () {
      AudioFX.click();
      startNewContract();
    });

    dom['sound-btn'].addEventListener('click', function () {
      AudioFX.toggleMute();
      updateSoundBtn();
    });

    dom['help-btn'].addEventListener('click', function () {
      AudioFX.click();
      dom['help-modal'].hidden = false;
    });
    dom['close-help-btn'].addEventListener('click', function () {
      AudioFX.click();
      dom['help-modal'].hidden = true;
    });
    dom['help-ok-btn'].addEventListener('click', function () {
      AudioFX.click();
      dom['help-modal'].hidden = true;
    });
    dom['help-modal'].addEventListener('click', function (e) {
      if (e.target === dom['help-modal']) {
        dom['help-modal'].hidden = true;
      }
    });

    // Subtle ambient flashlight tracking
    if (!global.matchMedia || !global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.addEventListener('pointermove', function (e) {
        document.documentElement.style.setProperty('--mx', e.clientX + 'px');
        document.documentElement.style.setProperty('--my', e.clientY + 'px');
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'select' || tag === 'input' || tag === 'textarea') return;

      if (!dom['help-modal'].hidden) {
        if (e.code === 'Escape') {
          dom['help-modal'].hidden = true;
        }
        return;
      }

      if (!dom['endgame-modal'].hidden) {
        if (e.code === 'KeyN' || e.code === 'Enter') {
          e.preventDefault();
          startNewContract();
        }
        return;
      }

      if (e.code === 'Space') {
        if (!dom['draw-btn'].disabled) {
          e.preventDefault();
          drawCard();
        }
      } else if (e.code === 'Digit1') {
        useCrucifix();
      } else if (e.code === 'Digit2') {
        useSmudge();
      } else if (e.code === 'Digit3') {
        usePills();
      } else if (e.code === 'KeyB') {
        flipBreaker();
      } else if (e.code === 'KeyM') {
        AudioFX.toggleMute();
        updateSoundBtn();
      } else if (e.code === 'KeyN') {
        if (state && state.gameOver) {
          startNewContract();
        }
      }
    });
  }

  function init() {
    cacheDom();
    if (stats.difficulty && Data.DIFFICULTIES[stats.difficulty]) {
      dom['difficulty-select'].value = stats.difficulty;
    }
    updateSoundBtn();
    bindEvents();
    startNewContract();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.PhasmoGame = {
    startNewContract: startNewContract
  };
})(window);
