/* Phasmophobia: Card Game — Game Data (window.PhasmoData) */
(function (global) {
  'use strict';

  const EVIDENCES = [
    {
      id: 'emf5',
      name: 'ЭМП уровень 5',
      short: 'ЭМП 5',
      desc: 'Прибор зашкаливает до красного деления при паранормальной активности.',
      color: '#ff5252',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l3-7 4 14 3-7h6"/><circle cx="19" cy="6" r="2" fill="currentColor" stroke="none"/></svg>'
    },
    {
      id: 'uv',
      name: 'Ультрафиолет',
      short: 'УФ-следы',
      desc: 'Отпечатки ладоней на дверях и следы шагов видны в луче УФ-фонаря.',
      color: '#b388ff',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.5L3.3 16a2 2 0 0 1 2.8-2.8L8 15"/></svg>'
    },
    {
      id: 'writing',
      name: 'Записи в блокноте',
      short: 'Блокнот',
      desc: 'На чистых страницах проступают тревожные символы и послания.',
      color: '#ffb74d',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8"/><path d="M8 11l3 2 5-3"/></svg>'
    },
    {
      id: 'freezing',
      name: 'Минусовая температура',
      short: 'Минус °C',
      desc: 'Изо рта идёт пар, а термометр стремительно падает ниже нуля.',
      color: '#80deea',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M4.93 4.93l14.14 14.14"/><path d="M19.07 4.93L4.93 19.07"/><path d="M9 4l3 3 3-3"/><path d="M9 20l3-3 3 3"/><path d="M4 9l3 3-3 3"/><path d="M20 9l-3 3 3 3"/></svg>'
    },
    {
      id: 'dots',
      name: 'Лазерный проектор',
      short: 'D.O.T.S.',
      desc: 'В зелёной сетке лазеров на мгновение проступает силуэт сущности.',
      color: '#69f0ae',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="19" cy="5" r="1.2" fill="currentColor"/><circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/><circle cx="5" cy="19" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/><circle cx="19" cy="19" r="1.2" fill="currentColor"/><path d="M9.5 16c0-2 1-3.5 2.5-3.5s2.5 1.5 2.5 3.5"/><circle cx="12" cy="10" r="1.8"/></svg>'
    },
    {
      id: 'orb',
      name: 'Призрачный огонёк',
      short: 'Огонёк',
      desc: 'Через объектив видеокамеры видны парящие светящиеся сферы.',
      color: '#4fc3f7',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3.5" fill="currentColor" fill-opacity="0.35"/><circle cx="17" cy="7" r="1.3" fill="currentColor"/></svg>'
    },
    {
      id: 'spiritbox',
      name: 'Радиоприёмник',
      short: 'Радио',
      desc: 'Сквозь белый шум прорывается искажённый загробный ответ.',
      color: '#ffd54f',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8L15 3"/><circle cx="8.5" cy="14" r="2.2"/><path d="M14 12h4"/><path d="M14 16h4"/></svg>'
    }
  ];

  const GHOSTS = [
    {
      id: 'spirit',
      name: 'Дух',
      enName: 'Spirit',
      evidences: ['emf5', 'spiritbox', 'writing'],
      trait: 'Благовоние сдерживает его на 4 хода вместо 2.',
      description: 'Классический и непредсказуемый призрак, но особенно уязвим перед дымом благовония.'
    },
    {
      id: 'wraith',
      name: 'Мираж',
      enName: 'Wraith',
      evidences: ['emf5', 'spiritbox', 'dots'],
      trait: 'События дополнительно отнимают 3% рассудка.',
      description: 'Способен проходить сквозь стены, постоянно держа охотников в нервном напряжении.'
    },
    {
      id: 'phantom',
      name: 'Фантом',
      enName: 'Phantom',
      evidences: ['spiritbox', 'uv', 'dots'],
      trait: 'Призрачные явления дополнительно отнимают 6% рассудка.',
      description: 'Один взгляд на этого призрака резко подрывает душевное равновесие.'
    },
    {
      id: 'poltergeist',
      name: 'Полтергейст',
      enName: 'Poltergeist',
      evidences: ['spiritbox', 'uv', 'writing'],
      trait: 'Шум и броски предметов бьют по рассудку на 4% сильнее.',
      description: 'Манипулирует множеством вещей сразу, создавая хаос вокруг.'
    },
    {
      id: 'banshee',
      name: 'Банши',
      enName: 'Banshee',
      evidences: ['uv', 'orb', 'dots'],
      trait: 'Крики и шёпот отнимают дополнительно 5% рассудка.',
      description: 'Выбирает одну жертву и преследует её леденящим воем.'
    },
    {
      id: 'jinn',
      name: 'Джинн',
      enName: 'Jinn',
      evidences: ['emf5', 'uv', 'freezing'],
      trait: 'При включённом свете сбои электричества отнимают +6% рассудка.',
      description: 'Территориальный призрак, черпающий силу от исправного щитка.'
    },
    {
      id: 'mare',
      name: 'Мара',
      enName: 'Mare',
      evidences: ['spiritbox', 'orb', 'writing'],
      trait: 'В темноте быстрее истощает рассудок и усиливает охоту.',
      description: 'Источник кошмаров, который становится опаснее, когда гаснет свет.'
    },
    {
      id: 'revenant',
      name: 'Ревенант',
      enName: 'Revenant',
      evidences: ['orb', 'writing', 'freezing'],
      trait: 'Во время охоты наносит +1 дополнительную угрозу.',
      description: 'Медлителен в покое, но в ярости сметает всё на своём пути.'
    },
    {
      id: 'shade',
      name: 'Тень',
      enName: 'Shade',
      evidences: ['emf5', 'writing', 'freezing'],
      trait: 'Застенчив: при рассудке ≥ 65% охота часто срывается.',
      description: 'Скрытный призрак, избегающий открытого столкновения, пока вы хладнокровны.'
    },
    {
      id: 'demon',
      name: 'Демон',
      enName: 'Demon',
      evidences: ['uv', 'writing', 'freezing'],
      trait: 'Крайне агрессивен: в колоде +1 дополнительная карта Охоты.',
      description: 'Самый безжалостный противник, способный напасть почти сразу.'
    },
    {
      id: 'yurei',
      name: 'Юрэй',
      enName: 'Yurei',
      evidences: ['orb', 'freezing', 'dots'],
      trait: 'Хлопки дверьми вытягивают дополнительно 8% рассудка.',
      description: 'Оказывает сильнейшее ментальное давление через окружение.'
    },
    {
      id: 'oni',
      name: 'Они',
      enName: 'Oni',
      evidences: ['emf5', 'freezing', 'dots'],
      trait: 'Очень активен: высокий ЭМП и +4% урона рассудку при явлениях.',
      description: 'Черпает мощь из близости к людям и любит эффектные проявления.'
    }
  ];

  const LOCATIONS = [
    {
      id: 'tanglewood',
      name: '6 Tanglewood Drive',
      size: 'Малый дом',
      flavor: 'Тихий пригородный коттедж с холодным подвалом.'
    },
    {
      id: 'edgefield',
      name: '42 Edgefield Road',
      size: 'Двухэтажный дом',
      flavor: 'Узкие коридоры и скрипучая лестница на второй этаж.'
    },
    {
      id: 'ridgeview',
      name: '10 Ridgeview Court',
      size: 'Коттедж',
      flavor: 'Просторная гостиная, где эхо разносит каждый шорох.'
    },
    {
      id: 'willow',
      name: '13 Willow Street',
      size: 'Малый дом',
      flavor: 'Пыльный гараж и мрачные кладовые без окон.'
    },
    {
      id: 'meadows',
      name: 'Sunny Meadows (Крыло)',
      size: 'Лечебница',
      flavor: 'Заброшенный корпус с мигающими лампами и тяжёлым воздухом.'
    }
  ];

  const DIFFICULTIES = {
    amateur: {
      id: 'amateur',
      name: 'Любитель',
      startSanity: 100,
      maxThreat: 6,
      items: { crucifix: 2, smudge: 2, pills: 2 },
      payout: 150,
      extraHunts: 0,
      eventSanityMult: 0.8
    },
    professional: {
      id: 'professional',
      name: 'Профессионал',
      startSanity: 100,
      maxThreat: 5,
      items: { crucifix: 1, smudge: 2, pills: 1 },
      payout: 300,
      extraHunts: 1,
      eventSanityMult: 1.0
    },
    nightmare: {
      id: 'nightmare',
      name: 'Кошмар',
      startSanity: 80,
      maxThreat: 4,
      items: { crucifix: 1, smudge: 1, pills: 1 },
      payout: 550,
      extraHunts: 2,
      eventSanityMult: 1.25
    }
  };

  const EVENT_TEMPLATES = [
    {
      name: 'Грохот посуды на кухне',
      flavor: 'Тарелки срываются с полок и разбиваются о плитку.',
      sanityDelta: -6,
      threatDelta: 0,
      emfLevel: 3,
      tag: 'noise'
    },
    {
      name: 'Дверь с силой захлопнулась',
      flavor: 'Сквозняка нет, но ручка резко повернулась сама собой.',
      sanityDelta: -7,
      threatDelta: 0,
      emfLevel: 2,
      tag: 'door'
    },
    {
      name: 'Леденящий шёпот у уха',
      flavor: 'Неразборчивый голос произносит ваше имя из пустоты.',
      sanityDelta: -10,
      threatDelta: 1,
      emfLevel: 3,
      tag: 'whisper'
    },
    {
      name: 'Безумное мигание ламп',
      flavor: 'Лампочки гудят и вспыхивают ритмичными рывками.',
      sanityDelta: -8,
      threatDelta: 0,
      emfLevel: 4,
      tag: 'light'
    },
    {
      name: 'Явление тёмного силуэта',
      flavor: 'Фигура возникает в конце коридора и мгновенно исчезает.',
      sanityDelta: -12,
      threatDelta: 1,
      emfLevel: 4,
      tag: 'apparition'
    },
    {
      name: 'Выбило пробки',
      flavor: 'Щелчок автомата в подвале — дом погружается во тьму.',
      sanityDelta: -6,
      threatDelta: 0,
      emfLevel: 2,
      tag: 'power_out'
    },
    {
      name: 'Скрип шагов над головой',
      flavor: 'Тяжёлая поступь медленно приближается к лестнице.',
      sanityDelta: -7,
      threatDelta: 1,
      emfLevel: 3,
      tag: 'noise'
    },
    {
      name: 'Сбой электроники',
      flavor: 'Рация шипит, а экран камеры рябит белыми помехами.',
      sanityDelta: -8,
      threatDelta: 0,
      emfLevel: 4,
      tag: 'light'
    }
  ];

  const HUNT_TEMPLATES = [
    {
      name: 'Кровавая охота!',
      flavor: 'Входная дверь заперта! Слышны тяжёлые шаги и хриплое дыхание.',
      emfLevel: 5,
      tag: 'hunt'
    },
    {
      name: 'Призрак выходит на охоту!',
      flavor: 'Фонарь отчаянно мигает — сущность несётся прямо на вас!',
      emfLevel: 5,
      tag: 'hunt'
    }
  ];

  const UTILITY_TEMPLATES = [
    {
      id: 'calm',
      name: 'Передышка в фургоне',
      flavor: 'Вы сверяете мониторы в тишине — пульс постепенно приходит в норму.',
      sanityDelta: 12,
      threatDelta: -1,
      emfLevel: 1,
      tag: 'calm'
    },
    {
      id: 'supply',
      name: 'Запасной кейс',
      flavor: 'Среди ящиков в прихожей удаётся найти уцелевший расходник.',
      sanityDelta: 4,
      threatDelta: 0,
      emfLevel: 1,
      tag: 'supply'
    }
  ];

  const CURSED_TEMPLATES = [
    {
      id: 'tarot',
      name: 'Проклятая карта Таро',
      flavor: 'Потёртый аркан светится холодным огнём. Рискнёте перевернуть его?',
      emfLevel: 4,
      tag: 'cursed'
    }
  ];

  global.PhasmoData = {
    EVIDENCES: EVIDENCES,
    GHOSTS: GHOSTS,
    LOCATIONS: LOCATIONS,
    DIFFICULTIES: DIFFICULTIES,
    EVENT_TEMPLATES: EVENT_TEMPLATES,
    HUNT_TEMPLATES: HUNT_TEMPLATES,
    UTILITY_TEMPLATES: UTILITY_TEMPLATES,
    CURSED_TEMPLATES: CURSED_TEMPLATES
  };
})(window);
