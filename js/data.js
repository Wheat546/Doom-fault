(function (root) {
  'use strict';

  const AMMO_LABEL = { bullets: 'патроны', shells: 'дробь', rockets: 'ракеты', cells: 'заряды', bfg: 'заряды BFG' };
  const AMMO_GEN = { bullets: 'патронов', shells: 'дроби', rockets: 'ракет', cells: 'зарядов', bfg: 'зарядов BFG' };
  const AMMO_COLOR = { bullets: '#e8c86a', shells: '#ff8a6a', rockets: '#9ad06a', cells: '#6ac8ff', bfg: '#8dff7a' };

  const WEAPONS = {
    pistol: {
      id: 'pistol', name: 'ПИСТОЛЕТ', pickup: 'пистолет', slot: 1, ammo: 'bullets', ammoPer: 1,
      damage: 15, delay: 0.32, spread: 0.012, pellets: 1, auto: true,
      sound: 'pistol', range: 26, kick: 1.2, desc: 'Надёжный. Скучный. Твой.'
    },
    shotgun: {
      id: 'shotgun', name: 'ДРОБОВИК', pickup: 'дробовик', slot: 2, ammo: 'shells', ammoPer: 1,
      damage: 11, delay: 0.78, spread: 0.135, pellets: 9, auto: true,
      sound: 'shotgun', range: 18, kick: 2.6, desc: 'Девять причин не подходить близко.'
    },
    chaingun: {
      id: 'chaingun', name: 'ПУЛЕМЁТ', pickup: 'пулемёт', slot: 3, ammo: 'bullets', ammoPer: 1,
      damage: 10, delay: 0.085, spread: 0.055, pellets: 1, auto: true,
      sound: 'chaingun', range: 24, kick: 0.8, desc: 'Когда один патрон — это слишком медленно.'
    },
    rocket: {
      id: 'rocket', name: 'РАКЕТНИЦА', pickup: 'ракетницу', slot: 4, ammo: 'rockets', ammoPer: 1,
      damage: 100, delay: 0.9, spread: 0, pellets: 1, auto: true,
      sound: 'rocket', range: 30, kick: 3.2,
      projectile: { speed: 14, radius: 0.28, splash: 85, splashRadius: 2.8, tex: 'rocket' },
      desc: 'Прямое попадание. И ещё немного вокруг.'
    },
    plasma: {
      id: 'plasma', name: 'ПЛАЗМЕННАЯ ВИНТОВКА', pickup: 'плазму', slot: 5, ammo: 'cells', ammoPer: 1,
      damage: 28, delay: 0.11, spread: 0.025, pellets: 1, auto: true,
      sound: 'plasma', range: 26, kick: 0.7,
      projectile: { speed: 20, radius: 0.22, splash: 0, splashRadius: 0, tex: 'plasma' },
      desc: 'Свет ада, упакованный в ствол.'
    },
    bfg: {
      id: 'bfg', name: 'BFG-9000', pickup: 'BFG', slot: 6, ammo: 'bfg', ammoPer: 1,
      damage: 300, delay: 1.7, spread: 0, pellets: 1, auto: true,
      sound: 'bfg', range: 34, kick: 4,
      projectile: { speed: 12, radius: 0.55, splash: 240, splashRadius: 4.5, tex: 'bfg' },
      bossBreaker: true,
      desc: 'Не оружие. Аргумент. Единственное, что пробивает броню владык Разлома.'
    },
    railgun: {
      id: 'railgun', name: 'РЕЛЬСОТРОН', pickup: 'рельсотрон', slot: 7, ammo: 'cells', ammoPer: 5,
      damage: 190, delay: 1.05, spread: 0, pellets: 1, auto: true,
      sound: 'railgun', range: 42, kick: 2.8, pierce: true,
      desc: 'Один выстрел — очередь насквозь. Не спрашивай, как это работает.'
    }
  };
  const WEAPON_SLOTS = ['pistol', 'shotgun', 'chaingun', 'rocket', 'plasma', 'bfg', 'railgun'];

  const ENEMIES = {
    zombie: {
      id: 'zombie', name: 'ЗОМБИ-СОЛДАТ', hp: 32, speed: 1.35, radius: 0.32, height: 0.95, elev: 0,
      sight: 15, attackRange: 9, attackDelay: 1.15, damage: 9, xp: 12, hitscan: true,
      painChance: 0.55, fly: false, minRange: 3, desc: 'Ещё недавно был человеком. Теперь — просто препятствие.'
    },
    imp: {
      id: 'imp', name: 'ИМП', hp: 62, speed: 1.7, radius: 0.34, height: 1.05, elev: 0,
      sight: 16, attackRange: 10, attackDelay: 1.5, damage: 14, xp: 22,
      painChance: 0.38, projectile: 'fireball', fly: false, minRange: 2.5,
      desc: 'Мелкий, шустрый, любит бросаться огнём.'
    },
    pinky: {
      id: 'pinky', name: 'ДЕМОН-ГОНЧАЯ', hp: 105, speed: 2.8, radius: 0.42, height: 0.9, elev: 0,
      sight: 14, attackRange: 1.5, attackDelay: 0.85, damage: 18, xp: 28,
      painChance: 0.28, melee: true, fly: false,
      desc: 'Розовая туша с зубами. Быстрее, чем кажется.'
    },
    caco: {
      id: 'caco', name: 'КАКОДЕМОН', hp: 135, speed: 1.25, radius: 0.5, height: 1.15, elev: 0.55,
      sight: 18, attackRange: 11, attackDelay: 1.6, damage: 16, xp: 40,
      painChance: 0.22, projectile: 'fireball', fly: true, minRange: 3.5,
      desc: 'Летающий глаз с пастью. Смотрит прямо в душу.'
    },
    lost: {
      id: 'lost', name: 'ПОТЕРЯННАЯ ДУША', hp: 30, speed: 3.4, radius: 0.3, height: 0.62, elev: 0.45,
      sight: 17, attackRange: 1.4, attackDelay: 0.8, damage: 11, xp: 10,
      painChance: 0.4, melee: true, fly: true,
      desc: 'Горящий череп, которому больше нечего терять.'
    },
    baron: {
      id: 'baron', name: 'БАРОН АДА', hp: 270, speed: 1.6, radius: 0.46, height: 1.55, elev: 0,
      sight: 19, attackRange: 12, attackDelay: 1.35, damage: 24, xp: 70,
      painChance: 0.16, projectile: 'fireball', melee: true, meleeRange: 2.2, meleeDamage: 28,
      fly: false, minRange: 2.5,
      desc: 'Крупная дичь. Не пытайся убить его дробью в упор — не хватит.'
    },
    sentinel: {
      id: 'sentinel', name: 'ЧАСОВОЙ UAC', hp: 72, speed: 1.45, radius: 0.34, height: 1.05, elev: 0,
      sight: 18, attackRange: 10, attackDelay: 1.0, damage: 12, xp: 30, hitscan: true,
      painChance: 0.34, fly: false, minRange: 3,
      desc: 'Последний солдат «Гелиоса». Броня новая, совесть — нет.'
    },
    wraith: {
      id: 'wraith', name: 'ПРИЗРАК РАЗЛОМА', hp: 82, speed: 2.1, radius: 0.34, height: 1.0, elev: 0.35,
      sight: 18, attackRange: 11, attackDelay: 1.45, damage: 18, xp: 36,
      painChance: 0.3, projectile: 'soulfire', fly: true, minRange: 3,
      desc: 'Он не идёт по коридору. Он идёт сквозь него.'
    },
    brute: {
      id: 'brute', name: 'МЯСНИК', hp: 270, speed: 1.7, radius: 0.5, height: 1.6, elev: 0,
      sight: 16, attackRange: 1.7, attackDelay: 0.95, damage: 25, xp: 62,
      painChance: 0.14, melee: true, meleeRange: 1.9, meleeDamage: 30, fly: false,
      desc: 'Гора мяса в сварной броне. Держи дистанцию или беги.'
    },
    seer: {
      id: 'seer', name: 'ОКО БЕЗДНЫ', hp: 175, speed: 1.1, radius: 0.48, height: 1.25, elev: 0.5,
      sight: 20, attackRange: 13, attackDelay: 1.7, damage: 21, xp: 54,
      painChance: 0.2, projectile: 'voidbolt', fly: true, minRange: 3.5,
      desc: 'Смотрит на тебя из пустоты. И пустота смотрит вместе с ним.'
    },
    avatar: {
      id: 'avatar', name: 'АВАТАР РАЗЛОМА', hp: 9200, speed: 1.4, radius: 0.95, height: 2.55, elev: 0,
      sight: 42, attackRange: 20, attackDelay: 1.5, damage: 32, xp: 2500,
      painChance: 0.006, projectile: 'bossrocket', melee: true, meleeRange: 3.2, meleeDamage: 62,
      fly: false, boss: true, minRange: 3,
      desc: 'То, что смеялось, когда пал Владыка. Настоящий хозяин Разлома.'
    },
    boss: {
      id: 'boss', name: 'ВЛАДЫКА РАЗЛОМА', hp: 6400, speed: 1.5, radius: 0.9, height: 2.3, elev: 0,
      sight: 40, attackRange: 18, attackDelay: 1.55, damage: 28, xp: 1500,
      painChance: 0.01, projectile: 'bossrocket', melee: true, meleeRange: 3.0, meleeDamage: 55,
      fly: false, boss: true, minRange: 3,
      desc: 'Он держит Разлом открытым. Обычное оружие его почти не берёт — нужен BFG.'
    }
  };

  const ENEMY_PROJECTILES = {
    fireball: { speed: 6.5, radius: 0.26, tex: 'fireball', splash: 0, splashRadius: 0, light: true },
    bossrocket: { speed: 9, radius: 0.32, tex: 'rocket', splash: 35, splashRadius: 2.0, light: true },
    avatarorb: { speed: 8.2, radius: 0.36, tex: 'plasma', splash: 40, splashRadius: 2.2, light: true },
    hellring: { speed: 6.2, radius: 0.28, tex: 'fireball', splash: 0, splashRadius: 0, light: true },
    soulfire: { speed: 5.2, radius: 0.32, tex: 'plasma', splash: 0, splashRadius: 0, light: true, homing: true },
    voidbolt: { speed: 7.2, radius: 0.3, tex: 'plasma', splash: 0, splashRadius: 0, light: true, homing: true }
  };

  const UPGRADES = [
    { id: 'health', name: 'УКРЕПЛЕНИЕ', desc: '+25 к максимуму здоровья за ранг', max: 5, glyph: '♥' },
    { id: 'armor', name: 'БРОНЯ', desc: '+25 к максимуму брони за ранг', max: 5, glyph: '⛨' },
    { id: 'damage', name: 'УБОЙНАЯ СИЛА', desc: '+12% урона всем оружием за ранг', max: 5, glyph: '✖' },
    { id: 'speed', name: 'СКОРОСТЬ', desc: '+7% скорости движения за ранг', max: 5, glyph: '»' },
    { id: 'ammo', name: 'БОЕЗАПАС', desc: '+25% к максимуму патронов за ранг', max: 5, glyph: '▣' },
    { id: 'regen', name: 'РЕГЕНЕРАЦИЯ', desc: '+0.25 HP/сек за ранг', max: 5, glyph: '✚' }
  ];

  const DIFFICULTY = {
    easy: { id: 'easy', name: 'РАЗМИНКА', hp: 0.8, dmg: 0.65, speed: 0.9, delay: 1.18, playerDmg: 1.1 },
    normal: { id: 'normal', name: 'ВЕТЕРАН', hp: 1, dmg: 1, speed: 1, delay: 1, playerDmg: 1 },
    nightmare: { id: 'nightmare', name: 'КОШМАР', hp: 1.18, dmg: 1.42, speed: 1.12, delay: 0.82, playerDmg: 0.95 }
  };

  const THEMES = {
    tech: { baseWall: 1, walls: [1, 3, 2], light: 2, floor: 1, floorAlt: 2, ceil: 1 },
    toxic: { baseWall: 3, walls: [3, 1, 7], light: 2, floor: 2, floorAlt: 1, ceil: 3 },
    hell: { baseWall: 4, walls: [4, 6, 8], light: 2, floor: 3, floorAlt: 1, ceil: 2 },
    flesh: { baseWall: 5, walls: [5, 4, 8], light: 2, floor: 6, floorAlt: 3, ceil: 2 },
    citadel: { baseWall: 8, walls: [8, 4, 5], light: 2, floor: 3, floorAlt: 6, ceil: 2 },
    station: { baseWall: 1, walls: [1, 3, 10], light: 2, floor: 1, floorAlt: 2, ceil: 1 },
    cryo: { baseWall: 11, walls: [11, 10, 3], light: 2, floor: 8, floorAlt: 2, ceil: 3 },
    void: { baseWall: 10, walls: [10, 12, 8], light: 2, floor: 7, floorAlt: 3, ceil: 4 },
    bone: { baseWall: 12, walls: [12, 8, 4], light: 2, floor: 3, floorAlt: 6, ceil: 2 },
    core: { baseWall: 10, walls: [10, 5, 12], light: 2, floor: 7, floorAlt: 3, ceil: 4 }
  };

  const LEVELS = [
    {
      id: 0, chapter: 1, name: 'АРЕС-7: ПРИЧАЛЬНЫЙ УРОВЕНЬ', short: 'АРЕС-7',
      seed: 1947, w: 36, h: 28, rooms: 10,
      themeName: 'tech', theme: THEMES.tech,
      enemyCount: 14, enemyMix: { zombie: 0.62, imp: 0.38 },
      weapon: 'shotgun', weaponRoom: 2,
      nukage: 0, lava: 0,
      items: { stim: 6, medkit: 3, armor: 3, bullets: 5, shells: 5, rockets: 0, cells: 0, soul: 3 },
      brief: 'Системы станции ещё дышат. В коридорах — бывшие солдаты UAC и твари, которых они не смогли удержать. Найди дробовик в оружейной и прорвись к грузовому лифту, что ведёт вниз.',
      objective: 'Найти дробовик · убить всех врагов · добраться до выхода',
      threats: 'Зомби-солдаты · Импы',
      tip: 'Стреляй короткими очередями и не давай импу подойти на дистанцию броска.'
    },
    {
      id: 1, chapter: 1, name: 'ТОКСИЧНЫЙ ЗАВОД', short: 'ЗАВОД',
      seed: 8821, w: 38, h: 28, rooms: 11,
      themeName: 'toxic', theme: THEMES.toxic,
      enemyCount: 18, enemyMix: { zombie: 0.3, imp: 0.38, pinky: 0.32 },
      weapon: 'chaingun', weaponRoom: 2,
      nukage: 4, lava: 0,
      items: { stim: 6, medkit: 3, armor: 3, bullets: 7, shells: 5, rockets: 0, cells: 0, soul: 4 },
      brief: 'Лифт идёт вниз, в перерабатывающий комплекс. Воздух горит, пол исчезает под зелёной жижей, а в резервуарах что-то бьётся о стенки. Найди автоматическую пушку и открой шлюз к шахтам.',
      objective: 'Найти пулемёт · убить всех врагов · не утонуть в нуклии',
      threats: 'Зомби · Импы · Демоны-гончие',
      tip: 'Нуклевая жижа жжёт. Не стой в ней, даже если очень хочется добраться до патронов.'
    },
    {
      id: 2, chapter: 1, name: 'КОСТИ ФОБОСА', short: 'КАТАКОМБЫ',
      seed: 66613, w: 38, h: 30, rooms: 12,
      themeName: 'hell', theme: THEMES.hell,
      enemyCount: 22, enemyMix: { imp: 0.3, pinky: 0.24, caco: 0.26, lost: 0.2 },
      weapon: 'rocket', weaponRoom: 3,
      nukage: 1, lava: 4,
      items: { stim: 6, medkit: 4, armor: 4, bullets: 6, shells: 5, rockets: 6, cells: 0, soul: 5 },
      brief: 'Под поверхностью Фобоса — катакомбы, старше самой станции. Здесь Разлом впервые коснулся реальности. Камень помнит чужие молитвы, а воздух пахнет серой. Найди ракетницу и спустись глубже.',
      objective: 'Найти ракетницу · убить всех врагов · выжить в катакомбах',
      threats: 'Импы · Гончие · Какодемоны · Души',
      tip: 'Какодемоны летают и плюются издалека. Ракета достанет их и за колонной.'
    },
    {
      id: 3, chapter: 1, name: 'КУЗНЯ РАЗЛОМА', short: 'КУЗНЯ',
      seed: 314159, w: 40, h: 30, rooms: 12,
      themeName: 'flesh', theme: THEMES.flesh,
      enemyCount: 25, enemyMix: { imp: 0.24, pinky: 0.2, baron: 0.16, caco: 0.2, lost: 0.2 },
      weapon: 'plasma', weaponRoom: 3,
      nukage: 0, lava: 4,
      items: { stim: 6, medkit: 4, armor: 4, bullets: 5, shells: 5, rockets: 7, cells: 6, soul: 6 },
      brief: 'Ад не просто прорвался — его строят. Кузни льют плоть в металл, а бароны следят за порядком. Забери плазменную винтовку и войди в Цитадель. Обратной дороги всё равно нет.',
      objective: 'Найти плазму · убить всех врагов · пробиться к Цитадели',
      threats: 'Бароны · Какодемоны · Гончие · Души',
      tip: 'Барон держит удар. Плазма и ракеты — твои лучшие аргументы.'
    },
    {
      id: 4, chapter: 1, name: 'ЦИТАДЕЛЬ ВЛАДЫКИ', short: 'ЦИТАДЕЛЬ',
      seed: 777001, w: 40, h: 30, rooms: 6,
      themeName: 'citadel', theme: THEMES.citadel,
      enemyCount: 12, enemyMix: { imp: 0.55, lost: 0.45 },
      weapon: 'bfg', weaponRoom: 1,
      nukage: 0, lava: 2, boss: true, bossType: 'boss',
      items: { stim: 5, medkit: 4, armor: 4, bullets: 5, shells: 5, rockets: 8, cells: 4, soul: 4, bfgcell: 8 },
      brief: 'Владыка Разлома ждёт за запечатанной ареной. Его броня отражает обычное оружие: сначала найди BFG — только она открывает врата и пробивает иммунитет Владыки. Без BFG в арену не войти.',
      objective: 'Найти BFG · открыть арену · убить Владыку Разлома',
      threats: 'ВЛАДЫКА РАЗЛОМА · импы · души',
      tip: 'Выстрел BFG пробивает броню на несколько секунд — в это окно бей из плазмы или ракетницы. Заряды BFG лежат у арены и внутри неё.'
    },
    {
      id: 5, chapter: 2, name: 'ГЕЛИОС: ОРБИТАЛЬНЫЙ РУБЕЖ', short: 'ГЕЛИОС',
      seed: 220147, w: 36, h: 28, rooms: 10,
      themeName: 'station', theme: THEMES.station,
      enemyCount: 18, enemyMix: { sentinel: 0.4, zombie: 0.2, imp: 0.25, pinky: 0.15 },
      weapon: 'chaingun', weaponRoom: 2,
      nukage: 0, lava: 0,
      items: { stim: 6, medkit: 4, armor: 4, bullets: 9, shells: 6, rockets: 2, cells: 0, soul: 4 },
      brief: 'Сектор 8. Станция «Гелиос» — последний рубеж перед Разломом. Отсюда ушёл сигнал, который командование так и не решилось расшифровать. Коридоры забиты часовыми UAC: они всё ещё выполняют приказ, только приказ уже не человеческий. Найди пулемёт и открой шлюз к орбитальному лифту.',
      objective: 'Найти пулемёт · убить всех врагов · добраться до шлюза',
      threats: 'Часовые UAC · Импы · Гончие',
      tip: 'Часовые стреляют точно и больно. Ломай линию огня укрытиями и не давай им держать тебя в прицеле.'
    },
    {
      id: 6, chapter: 2, name: 'КРИОТЮРЬМА «МОРФЕЙ»', short: 'КРИОТЮРЬМА',
      seed: 330271, w: 38, h: 28, rooms: 11,
      themeName: 'cryo', theme: THEMES.cryo,
      enemyCount: 22, enemyMix: { sentinel: 0.25, wraith: 0.3, imp: 0.2, caco: 0.15, lost: 0.1 },
      weapon: 'rocket', weaponRoom: 3,
      nukage: 0, lava: 2,
      items: { stim: 6, medkit: 4, armor: 4, bullets: 8, shells: 6, rockets: 7, cells: 0, soul: 5 },
      brief: 'Лифт уходит в криогенный блок. Здесь держали тех, кого нельзя было убить, — и тех, кого нельзя было отпустить. Лёд на стенах растёт изнутри, а в камерах больше нет заключённых. Только призраки, которым очень нужен новый сосуд. Найди ракетницу: в тесноте она говорит громче любых молитв.',
      objective: 'Найти ракетницу · убить всех врагов · пройти криоблок',
      threats: 'Призраки Разлома · Часовые · Какодемоны',
      tip: 'Призраки летают и преследуют тебя снарядами. Ракета с осколками собьёт их даже в узком коридоре.'
    },
    {
      id: 7, chapter: 2, name: 'ХРАМ ПУСТОТЫ', short: 'ХРАМ',
      seed: 440431, w: 40, h: 30, rooms: 12,
      themeName: 'void', theme: THEMES.void,
      enemyCount: 26, enemyMix: { wraith: 0.25, brute: 0.2, seer: 0.25, sentinel: 0.15, lost: 0.15 },
      weapon: 'railgun', weaponRoom: 3,
      nukage: 0, lava: 4,
      items: { stim: 6, medkit: 5, armor: 5, bullets: 8, shells: 6, rockets: 7, cells: 7, soul: 6 },
      brief: 'Под «Гелиосом» нет льда и нет камня — только храм, построенный из тишины. Здесь молятся тому, что смеялось в конце первого круга. Жрецы называют его Аватаром. Найди рельсотрон: его заряд проходит сквозь тела и стены плоти. Всё остальное — вопрос веры.',
      objective: 'Найти рельсотрон · убить всех врагов · войти в Сердце',
      threats: 'Мясники · Оки Бездны · Призраки · Часовые',
      tip: 'Рельсотрон пробивает целую очередь врагов насквозь. Выстраивай их в линию и не трать заряды на одиночные цели.'
    },
    {
      id: 8, chapter: 2, name: 'СЕРДЦЕ РАЗЛОМА', short: 'СЕРДЦЕ',
      seed: 550607, w: 40, h: 30, rooms: 12,
      themeName: 'core', theme: THEMES.core,
      enemyCount: 28, enemyMix: { brute: 0.25, seer: 0.25, wraith: 0.2, baron: 0.15, sentinel: 0.15 },
      weapon: 'plasma', weaponRoom: 2,
      nukage: 0, lava: 5,
      items: { stim: 6, medkit: 5, armor: 5, bullets: 7, shells: 6, rockets: 8, cells: 9, soul: 7 },
      brief: 'Сердце Разлома бьётся под твоими ногами. Оно гонит по артериям свет и плоть, а по коридорам — последних слуг Аватара. Плазма здесь не роскошь, а способ пройти сквозь мясо, не касаясь его. Дальше — только трон. И тот, кто на нём сидит.',
      objective: 'Найти плазму · убить всех врагов · пробиться к трону',
      threats: 'Мясники · Оки Бездны · Бароны · Призраки',
      tip: 'Бароны и мясники идут напролом. Плазма быстро снимает броню, но держи запас cells для финальной арены.'
    },
    {
      id: 9, chapter: 2, name: 'ТРОН АВАТАРА', short: 'ТРОН',
      seed: 660809, w: 40, h: 30, rooms: 6,
      themeName: 'void', theme: THEMES.void,
      enemyCount: 14, enemyMix: { brute: 0.4, seer: 0.3, lost: 0.3 },
      weapon: 'bfg', weaponRoom: 1,
      nukage: 0, lava: 3, boss: true, bossType: 'avatar',
      items: { stim: 5, medkit: 5, armor: 5, bullets: 5, shells: 5, rockets: 8, cells: 6, soul: 4, bfgcell: 8 },
      brief: 'Аватар ждёт за печатью из мёртвого света. Его броня — это сам Разлом, и обычные пули лишь кормят её. Найди BFG: только она срывает печать и открывает окно, в которое можно ударить. Без BFG в тронный зал не войти.',
      objective: 'Найти BFG · открыть арену · уничтожить Аватара Разлома',
      threats: 'АВАТАР РАЗЛОМА · мясники · оки бездны',
      tip: 'BFG пробивает броню Аватара на несколько секунд. В это окно бей из рельсотрона или плазмы. Заряды BFG лежат у арены и внутри неё.'
    }
  ];

  const CHAPTERS = [
    {
      id: 1, name: 'ГЛАВА I · ПРИЗЫВ', short: 'ГЛАВА I', start: 0, end: 4,
      tag: 'КОНЕЦ ПЕРВОГО КРУГА', victoryTitle: 'РАЗЛОМ ЗАКРЫТ'
    },
    {
      id: 2, name: 'ГЛАВА II · ПОСЛЕДНИЙ КРУГ', short: 'ГЛАВА II', start: 5, end: 9,
      tag: 'КОНЕЦ ВТОРОГО КРУГА', victoryTitle: 'АВАТАР ПОВЕРЖЕН'
    }
  ];

  function chapterForLevel(i) {
    for (const c of CHAPTERS) if (i >= c.start && i <= c.end) return c;
    return i < CHAPTERS[0].start ? CHAPTERS[0] : CHAPTERS[CHAPTERS.length - 1];
  }

  const STORY = {
    intro: '2149 год. Станция «Арес-7» замолчала двенадцать часов назад.',
    intro1: {
      tag: 'ВХОДЯЩАЯ ПЕРЕДАЧА · UAC «АРЕС-7»',
      title: '2149 ГОД. ОРБИТА МАРСА.',
      body: [
        'Станция «Арес-7» замолчала двенадцать часов назад. Последняя передача — крик, молитва и слово, которого не должно существовать в человеческом языке: <em>«Разлом открыт»</em>.',
        'Ты — штурмовик UAC, позывной <b>«Палач»</b>. Приказ прост: высадиться, найти выживших, закрыть Разлом.',
        'Но в коридорах станции уже не люди. И чем глубже ты спускаешься, тем меньше вокруг остаётся чего-то человеческого.'
      ],
      accent: 'Убей всё, что дышит адом. Закрой Разлом. Постарайся остаться собой.'
    },
    intro2: {
      tag: 'ЗАКРЫТАЯ ПЕРЕДАЧА · UAC «ГЕЛИОС»',
      title: 'СЕКТОР 8. ОРБИТА ЮПИТЕРА.',
      body: [
        'Разлом на Аресе-7 закрыт. Ты вернулся, снял шлем и впервые за долгое время услышал тишину. Она длилась шесть часов.',
        'Потом командование передало координаты: станция «Гелиос», сектор 8. Та же частота. Тот же смех. Только теперь он звучит отовсюду.',
        'Ты — Палач. Единственный, кто вернулся из первого круга. И единственный, кого можно отправить во второй.'
      ],
      accent: 'Глава II. Последний круг. Ад уже знает твоё имя.'
    },
    victory: [
      'Владыка падает. Разлом сжимается в точку и гаснет — но на прощание ты слышишь смех. Не его. Где-то глубже.',
      'Ты выбираешься на поверхность. Марс молчит. На броне — свежая кровь, не твоя. Рация оживает: «Палач, это командование. Новый разлом. Сектор 8. Выдвигайся».',
      'Ты снимаешь шлем и смотришь в небо. В небе — две луны. Одна из них смотрит на тебя.'
    ],
    victory2: [
      'Аватар падает. Не на пол — в самого себя. Разлом в его груди схлопывается, и на секунду ты видишь за ним бесконечный коридор из таких же тронов.',
      'Смех обрывается. «Гелиос» замолкает. Впервые за два круга тишина не кажется угрозой.',
      'Ты выходишь к шлюзу. За стеклом — Юпитер, огромный и спокойный. Рация молчит. В этот раз командование не отвечает не потому, что мертво, а потому, что ему больше нечего сказать.',
      'Ты снимаешь шлем. Где-то в глубине Разлома гаснет последний огонь. Палач возвращается домой.'
    ]
  };

  const COMPLETE_TEXT = [
    'Причал зачищен. Грузовой лифт скрежещет, уходя вниз. Ты ещё не знаешь, что станция была лишь преддверием.',
    'Шлюз открыт. Внизу — шахты, а под ними — то, что старше Марса. Ты чувствуешь, как Разлом тянет тебя глубже.',
    'Катакомбы молчат. На стенах — твой силуэт, выжженный чужим светом. Цитадель уже близко.',
    'Кузня гаснет. Бароны мертвы. Впереди — трон из костей и тот, кто держит разлом открытым.',
    'Разлом закрыт. Но смех, который ты слышал, был не его. Где-то есть другой.',
    '«Гелиос» очищен. Орбитальный лифт дрожит, уходя вниз. Под станцией нет грунта — только лёд, который дышит.',
    'Криоблок вскрыт. Призраки развеялись, оставив после себя иней на броне. Дальше — храм, которого нет ни на одной карте.',
    'Храм пуст. Жрецы мертвы, но их молитва всё ещё звучит. Ты идёшь на звук — в сердце, которое бьётся чужим ритмом.',
    'Сердце Разлома затихает. Трон уже виден. Аватар ждёт тебя — и впервые за всё время ты чувствуешь, что он тоже боится.',
    'Аватар повержен. Второй круг закрыт. Тишина больше не смеётся.'
  ];

  root.GameData = {
    AMMO_LABEL, AMMO_GEN, AMMO_COLOR, WEAPONS, WEAPON_SLOTS, ENEMIES, ENEMY_PROJECTILES,
    UPGRADES, DIFFICULTY, THEMES, LEVELS, CHAPTERS, STORY, COMPLETE_TEXT, chapterForLevel
  };
})(typeof window !== 'undefined' ? window : globalThis);
