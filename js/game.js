(function (root) {
  'use strict';
  const U = root.Util, D = root.GameData, E = root.Engine, A = root.Assets;

  const Game = {
    state: 'idle',
    difficulty: 'normal',
    chapter: 1,
    levelIndex: 0,
    level: null,
    player: null,
    enemies: [],
    items: [],
    projectiles: [],
    particles: [],
    flow: null,
    flowTimer: 0,
    time: 0,
    levelTime: 0,
    levelXP: 0,
    kills: 0,
    totalKills: 0,
    shakeAmt: 0,
    mouseDX: 0,
    fireHeld: false,
    keys: {},
    sensitivity: 1,
    canvas: null,
    snapshot: null,
    levelStartSnapshot: null,
    bossDead: false,
    lastExitMsg: 0,
    hudCache: {},
    onLevelComplete: null,
    onDeath: null,
    onSave: null,
    onStateChange: null,

    init(canvas) {
      this.canvas = canvas;
      A.init();
      A.initSprites();
      A.initWeapons();
      E.init(canvas);
      this.bindInput();
      let last = performance.now();
      const loop = (t) => {
        let dt = (t - last) / 1000;
        last = t;
        if (dt > 0.05) dt = 0.05;
        if (this.state === 'playing') this.update(dt);
        if (this.level) this.render(dt);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },

    makePlayer() {
      const p = {
        x: 0, y: 0, angle: 0,
        health: 100, maxHealth: 100, armor: 0, maxArmor: 100,
        xp: 0, xpNext: 90, level: 1, points: 0,
        upgrades: { health: 0, armor: 0, damage: 0, speed: 0, ammo: 0, regen: 0 },
        ammo: { bullets: 80, shells: 0, rockets: 0, cells: 0, bfg: 0 },
        maxAmmo: { bullets: 200, shells: 60, rockets: 40, cells: 300, bfg: 6 },
        weapons: { pistol: true, shotgun: false, chaingun: false, rocket: false, plasma: false, bfg: false, railgun: false },
        weapon: 'pistol',
        cooldown: 0, weaponCd: {}, flashT: 0, recoil: 0, bobPhase: 0, moveAmount: 0,
        meleeT: 0, meleeCd: 0, hurtT: 0, healT: 0, fireFlash: 0,
        flashlight: false, hazardT: 0, graceT: 0,
        damageMult: 1, speedMult: 1, regen: 0,
        kills: 0, deaths: 0, totalTime: 0
      };
      this.recalcStats(p);
      return p;
    },

    recalcStats(p) {
      const u = p.upgrades || {};
      if (!p.weaponCd) p.weaponCd = {};
      p.maxHealth = 100 + (u.health || 0) * 25;
      p.maxArmor = 100 + (u.armor || 0) * 25;
      p.damageMult = 1 + (u.damage || 0) * 0.12;
      p.speedMult = 1 + (u.speed || 0) * 0.07;
      p.regen = (u.regen || 0) * 0.25;
      const am = 1 + (u.ammo || 0) * 0.25;
      if (!p.ammo) p.ammo = {};
      if (p.ammo.bfg == null) p.ammo.bfg = 0;
      p.maxAmmo = {
        bullets: Math.round(200 * am),
        shells: Math.round(60 * am),
        rockets: Math.round(40 * am),
        cells: Math.round(300 * am),
        bfg: 6 + Math.round((u.ammo || 0) * 0.5)
      };
      for (const k in p.ammo) {
        if (p.maxAmmo[k] == null) p.maxAmmo[k] = p.ammo[k];
        p.ammo[k] = Math.min(p.ammo[k], p.maxAmmo[k]);
      }
      p.health = Math.min(p.health, p.maxHealth);
      p.armor = Math.min(p.armor, p.maxArmor);
    },

    newRun(difficulty, chapter) {
      this.difficulty = difficulty || 'normal';
      this.chapter = chapter || 1;
      const ch = D.CHAPTERS[this.chapter - 1] || D.CHAPTERS[0];
      this.player = this.makePlayer();
      if (this.chapter === 2) {
        // Вторая глава — отдельный забег, но Палач уже умеет держать дробовик.
        this.player.weapons.shotgun = true;
        this.player.weapon = 'shotgun';
        this.player.ammo.shells = 24;
        this.player.armor = 25;
      }
      this.levelIndex = ch.start;
      this.state = 'idle';
      this.snapshot = null;
    },

    loadSave(save) {
      this.difficulty = save.difficulty || 'normal';
      this.player = save.player;
      this.recalcStats(this.player);
      const idx = save.levelIndex || 0;
      this.levelIndex = idx;
      this.chapter = save.chapter || D.chapterForLevel(idx).id;
      this.state = 'idle';
    },

    loadLevel(index, useSnapshot) {
      const cfg = D.LEVELS[index];
      if (!cfg) return null;
      this.levelIndex = index;
      this.chapter = cfg.chapter || D.chapterForLevel(index).id;
      const map = root.LevelGen.genLevel(cfg);
      this.level = map;
      E.setLevel(map);

      if (useSnapshot && this.snapshot) this.player = U.deepClone(this.snapshot);
      else if (!this.player) this.player = this.makePlayer();

      const p = this.player;
      this.recalcStats(p);
      p.x = map.spawn.x;
      p.y = map.spawn.y;
      p.angle = map.spawn.angle;
      p.cooldown = 0; p.weaponCd = {}; p.flashT = 0; p.recoil = 0; p.meleeT = 0; p.meleeCd = 0;
      p.hurtT = 0; p.healT = 0; p.fireFlash = 0; p.hazardT = 0;
      p.bobPhase = 0; p.moveAmount = 0;
      p.graceT = 1.5;
      if (p.health <= 0) p.health = p.maxHealth;
      p.health = Math.min(p.health, p.maxHealth);

      const diff = D.DIFFICULTY[this.difficulty] || D.DIFFICULTY.normal;
      this.enemies = map.enemies.map((s) => this.makeEnemy(s, diff));
      this.items = map.items.map((s) => ({ kind: s.kind, x: s.x, y: s.y, taken: false, phase: Math.random() * 6 }));
      this.projectiles = [];
      this.particles = [];
      this.messages = [];
      this.kills = 0;
      this.totalKills = this.enemies.length;
      this.levelTime = 0;
      this.levelXP = 0;
      this.flow = null;
      this.flowTimer = 0;
      this.bossDead = false;
      this.state = 'ready';
      this.buildFlow();
      if (cfg.boss && p.weapons.bfg) this.openBossArena(true);
      this.snapshot = U.deepClone(p);
      this.levelStartSnapshot = this.snapshot;
      this.hudCache = {};
      this.updateHUD(true);
      return map;
    },

    beginPlay() {
      this.state = 'playing';
      this.keys = {};
      this.mouseDX = 0;
      this.fireHeld = false;
      this.shakeAmt = 0;
      this.requestLock();
      root.AudioSys.resume();
      root.AudioSys.startAmbient();
      if (root.UI) root.UI.hideScreens();
      const hud = U.$('hud');
      if (hud) hud.classList.remove('hidden');
      const cfg = D.LEVELS[this.levelIndex];
      const ch = D.chapterForLevel(this.levelIndex);
      const chapLevel = this.levelIndex - ch.start + 1;
      this.pushMessage(ch.short + ' · УРОВЕНЬ ' + chapLevel + ': ' + cfg.short, 'warn');
      if (this.levelIndex === 0) this.pushMessage('WASD — движение, ЛКМ — огонь, E — взаимодействие', 'good');
      if (this.levelIndex === 5) this.pushMessage('ГЛАВА II. Дробовик в руках. Дальше — только хуже.', 'good');
      if (root.UI) root.UI.onLevelStarted();
    },

    pause() {
      if (this.state !== 'playing') return;
      this.state = 'paused';
      this.fireHeld = false;
      this.keys = {};
      if (document.exitPointerLock) document.exitPointerLock();
      if (root.UI) root.UI.showPause();
      if (root.AudioSys) root.AudioSys.stopAmbient();
    },

    resume() {
      if (this.state !== 'paused') return;
      this.state = 'playing';
      this.requestLock();
      if (root.UI) root.UI.hideScreens();
      if (root.AudioSys) root.AudioSys.startAmbient();
    },

    requestLock() {
      const c = this.canvas;
      if (!c || !c.requestPointerLock) return;
      if (document.pointerLockElement === c) return;
      try {
        if (c.focus) c.focus();
        const pr = c.requestPointerLock();
        if (pr && pr.catch) pr.catch(() => {});
      } catch (e) {}
    },

    toMenu() {
      this.state = 'idle';
      this.fireHeld = false;
      this.keys = {};
      if (document.exitPointerLock) document.exitPointerLock();
      if (root.AudioSys) root.AudioSys.stopAmbient();
      const hud = U.$('hud');
      if (hud) hud.classList.add('hidden');
      if (root.UI) root.UI.showTitle();
    },

    restartLevel() {
      if (!this.snapshot) return;
      this.loadLevel(this.levelIndex, true);
      this.beginPlay();
    },

    update(dt) {
      const p = this.player;
      if (!p) return;
      this.time += dt;
      this.levelTime += dt;
      p.totalTime += dt;
      root.AudioSys.setListener(p.x, p.y, p.angle);

      // mouse look
      p.angle = U.normAngle(p.angle + this.mouseDX * 0.0022 * this.sensitivity);
      this.mouseDX = 0;

      this.updatePlayer(dt);

      if (this.state !== 'playing') return;

      this.updateEnemies(dt);
      this.updateProjectiles(dt);
      this.updateParticles(dt);
      this.updateItems();
      this.updateBossPresence();

      this.flowTimer -= dt;
      if (this.flowTimer <= 0) { this.buildFlow(); this.flowTimer = 0.35; }

      // exit
      this.checkExit();

      // timers
      if (p.regen > 0 && p.health > 0) p.health = Math.min(p.maxHealth, p.health + p.regen * dt);
      this.shakeAmt = Math.max(0, this.shakeAmt - dt * 3.2);

      // ambient growl occasionally
      if (Math.random() < dt * 0.12) root.AudioSys.play('growl', { vol: 0.35, pan: U.rand(-0.8, 0.8) });

      this.updateHUD();
    },

    updatePlayer(dt) {
      const p = this.player;
      const k = this.keys;
      let fwd = 0, strafe = 0;
      if (k['w'] || k['arrowup']) fwd++;
      if (k['s'] || k['arrowdown']) fwd--;
      if (k['a']) strafe--;
      if (k['d']) strafe++;
      if (k['arrowleft']) p.angle = U.normAngle(p.angle - dt * 2.2);
      if (k['arrowright']) p.angle = U.normAngle(p.angle + dt * 2.2);

      const moving = fwd !== 0 || strafe !== 0;
      const sprint = k['shift'] ? 1.55 : 1;
      const spd = 3.7 * p.speedMult * sprint;
      const dirX = Math.cos(p.angle), dirY = Math.sin(p.angle);
      const rightX = -dirY, rightY = dirX;
      let mx = 0, my = 0;
      if (moving) {
        const len = Math.hypot(fwd, strafe) || 1;
        mx = (dirX * fwd + rightX * strafe) / len;
        my = (dirY * fwd + rightY * strafe) / len;
        this.moveCircle(p, mx * spd * dt, my * spd * dt, 0.27);
      }
      p.moveAmount = U.lerp(p.moveAmount, moving ? 1 : 0, Math.min(1, dt * 9));
      p.bobPhase += dt * (moving ? 10 : 3) * (sprint > 1 ? 1.2 : 1);

      // timers
      p.cooldown = Math.max(0, p.cooldown - dt);
      if (p.weaponCd) {
        for (const k in p.weaponCd) {
          if (p.weaponCd[k] > 0) p.weaponCd[k] = Math.max(0, p.weaponCd[k] - dt);
        }
      }
      p.flashT = Math.max(0, p.flashT - dt);
      p.recoil = Math.max(0, p.recoil - dt * 7);
      p.meleeT = Math.max(0, p.meleeT - dt);
      p.meleeCd = Math.max(0, p.meleeCd - dt);
      p.hurtT = Math.max(0, p.hurtT - dt);
      p.healT = Math.max(0, p.healT - dt);
      p.fireFlash = Math.max(0, p.fireFlash - dt);
      p.graceT = Math.max(0, p.graceT - dt);

      // firing
      if (this.fireHeld) this.tryFire();

      // hazards
      const hz = E.hazardAt(p.x, p.y);
      if (hz) {
        p.hazardT += dt;
        if (p.hazardT >= 0.45) {
          p.hazardT = 0;
          this.damagePlayer(hz === 2 ? 9 : 4, { hazard: true });
          root.AudioSys.play('splash', { vol: 0.4 });
        }
      } else p.hazardT = 0;
    },

    collides(x, y, r) {
      const m = this.level;
      if (!m) return true;
      const pts = [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]];
      for (const o of pts) {
        const ix = Math.floor(x + o[0]), iy = Math.floor(y + o[1]);
        if (ix < 0 || iy < 0 || ix >= m.w || iy >= m.h) return true;
        if (m.walls[iy * m.w + ix] > 0) return true;
      }
      return false;
    },

    moveCircle(ent, dx, dy, r) {
      if (!this.collides(ent.x + dx, ent.y, r)) ent.x += dx;
      if (!this.collides(ent.x, ent.y + dy, r)) ent.y += dy;
    },

    makeEnemy(s, diff) {
      const def = D.ENEMIES[s.type];
      return {
        type: s.type, def,
        x: s.x, y: s.y,
        hp: def.hp * diff.hp, maxHp: def.hp * diff.hp,
        speed: def.speed * diff.speed,
        dead: false, deathT: 0, painT: 0, attackT: 0, attackCd: U.rand(0.3, 1.2),
        alerted: false, animFrame: 0, animT: Math.random() * 3,
        lastSeen: null, phase2: false, phase3: false, phase: 1, summonCd: 2,
        vulnT: 0, phaseInvulnT: 0, chargeT: 0, bfgHitT: 0, dormant: false,
        wanderAngle: Math.random() * U.TAU
      };
    },

    switchWeapon(id) {
      const p = this.player;
      if (!p || !D.WEAPONS[id]) return;
      if (!p.weapons[id]) { this.pushMessage('Оружие не найдено', 'warn'); root.AudioSys.play('denied'); return; }
      if (p.weapon === id) return;
      p.weapon = id;
      // Перезарядка своя у каждого оружия: долгий откат BFG не блокирует
      // остальные стволы после переключения.
      p.cooldown = Math.max(0.18, (p.weaponCd && p.weaponCd[id]) || 0);
      p.recoil = 0.3;
      p.flashT = 0;
      root.AudioSys.play('click');
      this.updateHUD(true);
    },

    cycleWeapon(dir) {
      const p = this.player;
      if (!p) return;
      const owned = D.WEAPON_SLOTS.filter(id => p.weapons[id]);
      if (!owned.length) return;
      let i = owned.indexOf(p.weapon);
      i = (i + dir + owned.length) % owned.length;
      this.switchWeapon(owned[i]);
    },

    tryFire() {
      const p = this.player;
      if (!p || this.state !== 'playing' || p.cooldown > 0) return;
      const w = D.WEAPONS[p.weapon];
      if (!w) return;
      if (w.ammo) {
        const have = p.ammo[w.ammo] || 0;
        if (have < (w.ammoPer || 1)) {
          p.cooldown = 0.35;
          root.AudioSys.play('empty');
          this.pushMessage('Нет ' + D.AMMO_GEN[w.ammo] + ' — переключись или бей вручную', 'warn');
          return;
        }
        p.ammo[w.ammo] -= (w.ammoPer || 1);
      }
      p.cooldown = w.delay;
      if (!p.weaponCd) p.weaponCd = {};
      p.weaponCd[p.weapon] = w.delay;
      p.flashT = 0.09;
      p.recoil = 1;
      p.fireFlash = 0.09;
      this.shake(0.35);
      root.AudioSys.play(w.sound);
      this.alertEnemies(p.x, p.y, 13);
      const dirX = Math.cos(p.angle), dirY = Math.sin(p.angle);
      if (w.projectile) {
        const pr = w.projectile;
        this.spawnProjectile({
          x: p.x + dirX * 0.45, y: p.y + dirY * 0.45,
          dx: dirX, dy: dirY, speed: pr.speed,
          damage: w.damage * p.damageMult, owner: 'player',
          tex: pr.tex, radius: pr.radius, splash: pr.splash,
          splashRadius: pr.splashRadius, elev: 0.45, size: pr.tex === 'bfg' ? 0.7 : 0.35,
          weapon: p.weapon
        });
      } else {
        if (w.pierce) {
          this.hitscanPierce(p, p.angle, w.damage * p.damageMult, w.range || 24, p.weapon);
        } else {
          for (let i = 0; i < (w.pellets || 1); i++) {
            const ang = p.angle + (Math.random() - 0.5) * 2 * (w.spread || 0);
            this.hitscan(p, ang, w.damage * p.damageMult, w.range || 24, p.weapon);
          }
        }
      }
      this.updateHUD(true);
    },

    hitscan(p, ang, damage, range, src) {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const wallDist = E.castRay(p.x, p.y, dx, dy, range);
      let best = null;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const ex = e.x - p.x, ey = e.y - p.y;
        const t = ex * dx + ey * dy;
        if (t < 0.2 || t > wallDist) continue;
        const perp = Math.abs(ex * dy - ey * dx);
        if (perp <= e.def.radius + 0.09) {
          if (!best || t < best.t) best = { e, t };
        }
      }
      if (best) {
        const hx = p.x + dx * best.t, hy = p.y + dy * best.t;
        this.damageEnemy(best.e, damage, hx, hy, dx, dy, src);
        this.showHitmarker();
      } else {
        const hx = p.x + dx * wallDist, hy = p.y + dy * wallDist;
        this.spawnParticles(hx, hy, 0.5, 4, [[255, 190, 90], [180, 120, 60]], 0.5);
      }
    },

    hitscanPierce(p, ang, damage, range, src) {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const wallDist = E.castRay(p.x, p.y, dx, dy, range);
      const list = [];
      for (const e of this.enemies) {
        if (e.dead) continue;
        const ex = e.x - p.x, ey = e.y - p.y;
        const t = ex * dx + ey * dy;
        if (t < 0.2 || t > wallDist) continue;
        const perp = Math.abs(ex * dy - ey * dx);
        if (perp <= e.def.radius + 0.12) list.push({ e, t });
      }
      list.sort((a, b) => a.t - b.t);
      for (let i = 0; i < list.length; i++) {
        const hit = list[i];
        const hx = p.x + dx * hit.t, hy = p.y + dy * hit.t;
        this.damageEnemy(hit.e, damage * Math.pow(0.82, i), hx, hy, dx, dy, src);
      }
      if (list.length) this.showHitmarker();
      const len = list.length ? list[list.length - 1].t : wallDist;
      for (let i = 1; i <= 9; i++) {
        const t = (len / 10) * i;
        this.spawnParticles(p.x + dx * t, p.y + dy * t, 0.5, 1, [[120, 220, 255], [220, 250, 255]], 0.22);
      }
    },

    melee() {
      const p = this.player;
      if (!p || this.state !== 'playing' || p.meleeCd > 0) return;
      p.meleeT = 0.32;
      p.meleeCd = 0.52;
      root.AudioSys.play('punch');
      const dirX = Math.cos(p.angle), dirY = Math.sin(p.angle);
      let hit = false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const ex = e.x - p.x, ey = e.y - p.y;
        const d = Math.hypot(ex, ey);
        if (d > 1.9 + e.def.radius) continue;
        const dot = (ex * dirX + ey * dirY) / (d || 1);
        if (dot < 0.45) continue;
        this.damageEnemy(e, 24 * p.damageMult, e.x, e.y, dirX, dirY, 'melee');
        hit = true;
        this.showHitmarker();
      }
      this.alertEnemies(p.x, p.y, 6);
      if (!hit) this.spawnParticles(p.x + dirX * 1.2, p.y + dirY * 1.2, 0.5, 3, [[200, 200, 180]], 0.4);
    },

    damageEnemy(e, dmg, hx, hy, dx, dy, src) {
      if (e.dead) return;
      const source = src || 'other';
      if (e.def.boss && e.dormant) {
        e.dormant = false;
        e.alerted = true;
        e.lastSeen = { x: this.player.x, y: this.player.y };
      }
      if (e.def.boss) {
        if (e.phaseInvulnT > 0) {
          this.spawnParticles(hx, hy, 0.9, 3, [[170, 255, 190], [90, 210, 130]], 0.35);
          return;
        }
        if (source !== 'bfg') {
          if (e.vulnT > 0) {
            // vulnerability window: normal weapons deal full damage
          } else {
            dmg *= 0.06;
            if (this.time - (this.lastBossArmorHint || 0) > 4) {
              this.lastBossArmorHint = this.time;
              this.pushMessage('БРОНЯ ' + e.def.name + ' ОТРАЖАЕТ ВЫСТРЕЛЫ. ПРОБЕЙ ЕЁ BFG!', 'warn');
            }
          }
        } else {
          e.vulnT = 7.0;
          e.bfgHitT = 0.5;
          if (this.time - (this.lastBossBreakMsg || 0) > 1.5) {
            this.lastBossBreakMsg = this.time;
            this.pushMessage('BFG ПРОБИЛА БРОНЮ! ' + e.def.name + ' УЯЗВИМ ' + Math.ceil(e.vulnT) + ' СЕК.', 'good');
          }
        }
      }
      e.hp -= dmg;
      e.alerted = true;
      e.lastSeen = { x: this.player.x, y: this.player.y };
      this.spawnParticles(hx, hy, 0.55, 6, [[190, 20, 20], [120, 10, 10]], 0.7);
      root.AudioSys.playAt('splat', e.x, e.y);
      if (e.hp <= 0) {
        this.killEnemy(e);
      } else {
        if (Math.random() < (e.def.painChance || 0.3)) e.painT = 0.22;
        if (e.def.boss) {
          root.AudioSys.play('growl', { vol: 0.5 });
        }
      }
    },

    killEnemy(e) {
      if (e.dead) return;
      e.dead = true;
      e.deathT = 0;
      e.alerted = false;
      this.kills++;
      this.player.kills++;
      this.addXP(e.def.xp || 10);
      this.spawnParticles(e.x, e.y, 0.6, 16, [[190, 20, 20], [120, 8, 8], [230, 180, 140]], 1.2);
      root.AudioSys.playAt(e.def.boss ? 'bossdeath' : 'death', e.x, e.y);
      if (e.def.boss) {
        this.bossDead = true;
        this.shake(2.5);
        this.pushMessage(e.def.name + ' ПОВЕРЖЕН. ВРАТА ОТКРЫТЫ.', 'good');
        if (root.UI) root.UI.showBossBar(false);
        for (let i = 0; i < 8; i++) {
          this.spawnParticles(e.x + U.rand(-1, 1), e.y + U.rand(-1, 1), U.rand(0.2, 1.4), 10, [[255, 120, 30], [255, 200, 80]], 1.6);
        }
        this.items.push({ kind: 'soul', x: e.x, y: e.y, taken: false, phase: 0 });
        this.items.push({ kind: 'medkit', x: e.x + 1, y: e.y, taken: false, phase: 0 });
      }
      // loot
      const roll = Math.random();
      if (roll < 0.22) {
        const kinds = ['bullets', 'shells', 'rockets', 'cells'];
        const kind = U.pick(kinds);
        this.items.push({ kind, x: e.x + U.rand(-0.4, 0.4), y: e.y + U.rand(-0.4, 0.4), taken: false, phase: 0 });
      } else if (roll < 0.34) {
        this.items.push({ kind: Math.random() < 0.6 ? 'stim' : 'medkit', x: e.x, y: e.y, taken: false, phase: 0 });
      }
    },

    damagePlayer(dmg, opts) {
      const p = this.player;
      if (!p || this.state !== 'playing' || p.health <= 0) return;
      if (p.graceT > 0) return;
      dmg = Math.max(1, dmg);
      if (p.armor > 0) {
        const absorb = Math.min(p.armor, dmg * 0.4);
        p.armor -= absorb;
        dmg -= absorb;
      }
      p.health -= dmg;
      p.hurtT = 0.55;
      this.shake(1.1);
      root.AudioSys.play('hurt', { vol: 0.8 });
      if (p.health <= 0) {
        p.health = 0;
        this.die();
      }
      this.updateHUD(true);
    },

    die() {
      if (this.state !== 'playing') return;
      this.state = 'dead';
      this.player.deaths++;
      this.fireHeld = false;
      if (document.exitPointerLock) document.exitPointerLock();
      root.AudioSys.play('death');
      root.AudioSys.stopAmbient();
      if (this.onDeath) this.onDeath(this.getStats());
    },

    addXP(n) {
      const p = this.player;
      p.xp += n;
      this.levelXP += n;
      let leveled = false;
      while (p.xp >= p.xpNext) {
        p.xp -= p.xpNext;
        p.level++;
        p.points++;
        p.xpNext = Math.floor(90 + (p.level - 1) * 60);
        p.health = Math.min(p.maxHealth, p.health + 20);
        leveled = true;
      }
      if (leveled) {
        root.AudioSys.play('levelup');
        this.pushMessage('УРОВЕНЬ ' + p.level + '! +1 ОЧКО ПРОКАЧКИ', 'good');
        this.showLevelToast('УРОВЕНЬ ' + p.level);
      }
    },

    buyUpgrade(id) {
      const p = this.player;
      if (!p || p.points <= 0) { root.AudioSys.play('denied'); return false; }
      const up = D.UPGRADES.find(u => u.id === id);
      if (!up) return false;
      if ((p.upgrades[id] || 0) >= up.max) return false;
      p.upgrades[id] = (p.upgrades[id] || 0) + 1;
      p.points--;
      const oldMaxH = p.maxHealth, oldMaxA = p.maxArmor;
      this.recalcStats(p);
      if (id === 'health') p.health += p.maxHealth - oldMaxH;
      if (id === 'armor') p.armor += p.maxArmor - oldMaxA;
      p.health = Math.min(p.health, p.maxHealth);
      p.armor = Math.min(p.armor, p.maxArmor);
      root.AudioSys.play('levelup');
      this.pushMessage('УЛУЧШЕНИЕ: ' + up.name + ' ' + p.upgrades[id] + '/' + up.max, 'good');
      this.refreshSnapshotUpgrades();
      this.updateHUD(true);
      if (this.onSave) this.onSave();
      return true;
    },

    refreshSnapshotUpgrades() {
      if (!this.snapshot) return;
      this.snapshot.upgrades = U.deepClone(this.player.upgrades);
      this.recalcStats(this.snapshot);
    },

    getStats() {
      return {
        levelIndex: this.levelIndex,
        levelName: D.LEVELS[this.levelIndex].name,
        kills: this.kills,
        totalKills: this.totalKills,
        time: this.levelTime,
        xp: this.levelXP,
        level: this.player.level,
        bossDead: this.bossDead
      };
    },

    getSaveData() {
      return {
        version: 1,
        difficulty: this.difficulty,
        chapter: this.chapter,
        levelIndex: this.levelIndex,
        player: U.deepClone(this.player),
        timestamp: Date.now()
      };
    },

    enemiesRemaining() {
      if (!this.enemies) return 0;
      let n = 0;
      for (const e of this.enemies) if (!e.dead) n++;
      return n;
    },

    isWeaponCollected() {
      const cfg = D.LEVELS[this.levelIndex];
      return !cfg || !cfg.weapon || !!(this.player && this.player.weapons[cfg.weapon]);
    },

    getObjective() {
      const cfg = D.LEVELS[this.levelIndex];
      if (!cfg) return '';
      const p = this.player;
      if (!p) return cfg.objective;
      const parts = [];
      if (cfg.weapon && !p.weapons[cfg.weapon]) {
        const wdef = D.WEAPONS[cfg.weapon];
        parts.push('Найти ' + (wdef && wdef.pickup ? wdef.pickup : 'оружие'));
      }
      const total = this.totalKills || (this.enemies ? this.enemies.length : 0);
      const remaining = this.enemiesRemaining();
      const bossAlive = this.enemies ? this.enemies.find(e => e.def.boss && !e.dead) : null;
      if (bossAlive) {
        parts.push('Убить ' + bossAlive.def.name);
      } else if (remaining > 0) {
        parts.push('Зачистить уровень: ' + (total - remaining) + '/' + total);
      }
      if (!parts.length) parts.push('Добраться до выхода');
      return parts.join(' · ');
    },

    openBossArena(quiet) {
      const m = this.level;
      if (!m || !m.arena || m.arenaOpen) return;
      m.arenaOpen = true;
      if (m.gateTiles) for (const i of m.gateTiles) m.walls[i] = 0;
      this.buildFlow();
      this.spawnBoss();
      if (!quiet) {
        root.AudioSys.play('exit');
        this.pushMessage('BFG В РУКАХ. ВРАТА АРЕНЫ ОТКРЫТЫ.', 'good');
        this.shake(1.4);
      }
    },

    spawnBoss() {
      const m = this.level;
      const cfg = D.LEVELS[this.levelIndex];
      if (!m || !m.arena || m.bossSpawned || !cfg || !cfg.bossType) return;
      m.bossSpawned = true;
      const diff = D.DIFFICULTY[this.difficulty] || D.DIFFICULTY.normal;
      const bx = m.arena.x + m.arena.w / 2, by = m.arena.y + m.arena.h / 2;
      const boss = this.makeEnemy({ type: cfg.bossType, x: bx, y: by }, diff);
      boss.alerted = false;
      boss.dormant = true;
      boss.lastSeen = { x: this.player.x, y: this.player.y };
      this.enemies.push(boss);
      this.totalKills++;
      this.spawnParticles(bx, by, 0.9, 40, [[255, 90, 20], [150, 20, 20], [255, 200, 90]], 1.6);
      if (root.UI) root.UI.showBossBar(true, 1, 'armored', boss.def.name);
      root.AudioSys.play('roar');
    },

    updateBossPresence() {
      const a = this.level && this.level.arena;
      if (!a) return;
      const p = this.player;
      const dormantBoss = this.enemies.find(e => e.def.boss && !e.dead && e.dormant);
      if (dormantBoss) {
        if (p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h) {
          dormantBoss.dormant = false;
          dormantBoss.alerted = true;
          dormantBoss.lastSeen = { x: p.x, y: p.y };
          this.pushMessage(dormantBoss.def.name + ' ПРОБУДИЛСЯ!', 'bad');
          root.AudioSys.play('roar');
          this.shake(1.5);
        }
      }
      this.updateBfgSupply();
    },

    // Страховка от тупика: если BFG кончилась, а зарядов на карте нет — Разлом
    // исторгает новый заряд в арене. Иначе босса невозможно добить.
    updateBfgSupply() {
      const p = this.player;
      if (!p) return;
      const boss = this.enemies.find(e => e.def.boss && !e.dead && !e.dormant);
      if (!boss) return;
      if ((p.ammo.bfg || 0) > 0) return;
      if (this.items.some(i => i.kind === 'bfgcell' && !i.taken)) return;
      if (this.time - (this.lastBfgSupply || 0) < 10) return;
      this.lastBfgSupply = this.time;
      const a = this.level.arena;
      const m = this.level;
      let spot = null;
      for (let tries = 0; tries < 40; tries++) {
        const x = a.x + 1.5 + Math.random() * (a.w - 3);
        const y = a.y + 1.5 + Math.random() * (a.h - 3);
        const cx = Math.floor(x), cy = Math.floor(y);
        if (m.walls[cy * m.w + cx] || m.hazard[cy * m.w + cx]) continue;
        if (U.dist(x, y, boss.x, boss.y) < 3.5) continue;
        if (U.dist(x, y, p.x, p.y) < 1.2) continue;
        spot = { x, y };
        break;
      }
      if (!spot) spot = { x: p.x, y: p.y };
      this.items.push({ kind: 'bfgcell', x: spot.x, y: spot.y, taken: false, phase: Math.random() * 6 });
      this.pushMessage('РАЗЛОМ ИСТОРГ НОВЫЙ ЗАРЯД BFG', 'good');
      root.AudioSys.play('exit');
    },

    checkExit() {
      if (!this.level) return;
      const p = this.player;
      const ex = this.level.exit;
      if (U.dist(p.x, p.y, ex.x, ex.y) > 0.85) return;
      const cfg = D.LEVELS[this.levelIndex];
      const missingWeapon = cfg && cfg.weapon && !p.weapons[cfg.weapon];
      const remaining = this.enemiesRemaining();
      if (missingWeapon || remaining > 0) {
        if (this.time - this.lastExitMsg > 2) {
          this.lastExitMsg = this.time;
          let msg;
          if (missingWeapon) {
            const wdef = D.WEAPONS[cfg.weapon];
            msg = 'Врата запечатаны. Сначала найди ' + (wdef && wdef.pickup ? wdef.pickup : 'оружие') + '.';
          } else {
            const boss = this.enemies.find(e => e.def.boss && !e.dead);
            if (boss) {
              msg = 'Врата запечатаны. Убей ' + boss.def.name + '.';
            } else {
              msg = 'Врата запечатаны. Осталось врагов: ' + remaining + '.';
            }
          }
          this.pushMessage(msg, 'bad');
          root.AudioSys.play('denied');
        }
        return;
      }
      this.completeLevel();
    },

    completeLevel() {
      if (this.state !== 'playing') return;
      this.state = 'complete';
      this.fireHeld = false;
      if (document.exitPointerLock) document.exitPointerLock();
      root.AudioSys.play('exit');
      root.AudioSys.stopAmbient();
      const stats = this.getStats();
      if (this.onSave) this.onSave();
      if (this.onLevelComplete) this.onLevelComplete(stats);
    },

    shake(v) { this.shakeAmt = Math.min(1.6, this.shakeAmt + v * 0.35); },

    showLevelToast(text) {
      const el = U.$('levelToast');
      if (!el) return;
      el.textContent = text;
      el.classList.remove('hidden');
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.add('hidden'), 1900);
    },

    showHitmarker() {
      const el = U.$('hitmarker');
      if (!el) return;
      el.classList.add('show');
      clearTimeout(this._hitTimer);
      this._hitTimer = setTimeout(() => el.classList.remove('show'), 90);
    },

    pushMessage(text, type) {
      const wrap = U.$('messages');
      if (!wrap) return;
      const div = document.createElement('div');
      div.className = 'msg ' + (type || '');
      div.textContent = text;
      wrap.appendChild(div);
      while (wrap.children.length > 4) wrap.removeChild(wrap.firstChild);
      setTimeout(() => {
        div.classList.add('fade');
        setTimeout(() => { if (div.parentNode) div.parentNode.removeChild(div); }, 550);
      }, 2600);
    },

    updateHUD(force) {
      const p = this.player;
      if (!p) return;
      const c = this.hudCache;
      const set = (id, val) => {
        if (c[id] === val) return;
        c[id] = val;
        const el = U.$(id);
        if (el) el.textContent = val;
      };
      set('hpVal', String(Math.max(0, Math.ceil(p.health))));
      set('armorVal', String(Math.max(0, Math.ceil(p.armor))));
      const w = D.WEAPONS[p.weapon];
      set('weaponName', w ? w.name : '—');
      let ammo = '∞';
      if (w && w.ammo) ammo = String(p.ammo[w.ammo] || 0);
      set('ammoVal', ammo);
      let ammoType = '';
      if (w && w.ammo) {
        if (w.ammo === 'bfg') {
          const n = p.ammo.bfg || 0, m10 = n % 10, m100 = n % 100;
          ammoType = (m10 === 1 && m100 !== 11) ? 'заряд BFG'
            : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? 'заряда BFG'
            : 'зарядов BFG';
        } else {
          ammoType = D.AMMO_GEN[w.ammo];
        }
      }
      set('ammoType', ammoType);
      set('lvlVal', String(p.level));
      set('pointsVal', p.points > 0 ? (p.points + ' очк.') : '');
      set('objectiveText', this.getObjective());
      const fill = U.$('xpFill');
      if (fill) {
        const pct = Math.max(0, Math.min(100, (p.xp / p.xpNext) * 100));
        fill.style.width = pct.toFixed(1) + '%';
      }
      const boss = this.enemies.find(e => e.def.boss && !e.dead);
      if (boss && root.UI) {
        const near = U.dist(boss.x, boss.y, p.x, p.y) < 24;
        const bstate = boss.phaseInvulnT > 0 ? 'invuln' : boss.vulnT > 0 ? 'vulnerable' : 'armored';
        root.UI.showBossBar(boss.alerted || near, boss.hp / boss.maxHp, bstate, boss.def.name);
      } else if (root.UI) {
        root.UI.showBossBar(false);
      }
      if (force) this.hudCache = c;
    },

    render(dt) {
      if (!this.level || !this.player) return;
      E.render(this);
      this.drawMinimap();
      const sh = this.shakeAmt;
      if (this.canvas) {
        if (sh > 0.02) {
          const sx = (Math.random() - 0.5) * sh * 7;
          const sy = (Math.random() - 0.5) * sh * 7;
          this.canvas.style.transform = 'scale(1.02) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
        } else {
          this.canvas.style.transform = 'scale(1.02)';
        }
      }
    },

    bindInput() {
      const canvas = this.canvas;
      // e.code — физическая клавиша, поэтому WASD работает и на русской раскладке.
      const keyId = (e) => {
        const c = e.code;
        if (c === 'KeyW' || c === 'ArrowUp') return 'w';
        if (c === 'KeyS' || c === 'ArrowDown') return 's';
        if (c === 'KeyA') return 'a';
        if (c === 'KeyD') return 'd';
        if (c === 'ArrowLeft') return 'arrowleft';
        if (c === 'ArrowRight') return 'arrowright';
        if (c === 'ShiftLeft' || c === 'ShiftRight') return 'shift';
        if (c && c.indexOf('Digit') === 0) return c.slice(5);
        if (c && c.indexOf('Numpad') === 0) return c.slice(6);
        if (c && c.indexOf('Key') === 0) return c.slice(3).toLowerCase();
        return (e.key || '').toLowerCase();
      };
      window.addEventListener('keydown', (e) => {
        if (root.UI && root.UI.blockGameKeys && root.UI.blockGameKeys()) return;
        if (e.defaultPrevented) return;
        const k = keyId(e);
        const active = this.state === 'playing' || this.state === 'paused';
        const isArrow = e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight';
        if (active && (isArrow || k === 'tab' || k === ' ')) e.preventDefault();
        if (active) {
          if (k === 'escape') {
            if (this.state === 'playing') this.pause();
            else this.resume();
            return;
          }
          if (k === 'tab') {
            if (root.UI) root.UI.toggleUpgrades();
            return;
          }
          if (k === 'm') {
            const w = U.$('minimapWrap');
            if (w) w.classList.toggle('big');
          }
        }
        if (this.state === 'ready' && k === 'tab' && root.UI && root.UI.currentScreen === 'screen-briefing') {
          e.preventDefault();
          root.UI.toggleUpgrades();
          return;
        }
        if (this.state !== 'playing') return;
        this.keys[k] = true;
        if (k >= '1' && k <= '7') {
          const id = D.WEAPON_SLOTS[parseInt(k, 10) - 1];
          if (id) this.switchWeapon(id);
        }
        if (k === 'v') this.melee();
        if (k === 'f') {
          this.player.flashlight = !this.player.flashlight;
          this.pushMessage(this.player.flashlight ? 'Фонарик включён' : 'Фонарик выключен');
          root.AudioSys.play('click');
        }
        if (k === 'e') this.checkExit();
      });
      window.addEventListener('keyup', (e) => {
        this.keys[keyId(e)] = false;
      });
      window.addEventListener('blur', () => {
        this.keys = {};
        this.fireHeld = false;
        if (this.state === 'playing') this.pause();
      });
      document.addEventListener('mousemove', (e) => {
        if (document.pointerLockElement === canvas) this.mouseDX += e.movementX;
        else if (this.state === 'playing') this.mouseDX += e.movementX;
      });
      window.addEventListener('mousedown', (e) => {
        if (this.state !== 'playing') return;
        if (document.pointerLockElement !== canvas) this.requestLock();
        if (e.button === 0) this.fireHeld = true;
        if (e.button === 2) this.melee();
      });
      window.addEventListener('mouseup', (e) => {
        if (e.button === 0) this.fireHeld = false;
      });
      window.addEventListener('contextmenu', (e) => { if (this.state === 'playing') e.preventDefault(); });
      window.addEventListener('wheel', (e) => {
        if (this.state !== 'playing') return;
        e.preventDefault();
        this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
      }, { passive: false });
      canvas.addEventListener('click', () => {
        if (this.state === 'playing') this.requestLock();
      });
      document.addEventListener('pointerlockchange', () => {
        if (this.state === 'playing' && document.pointerLockElement !== canvas) {
          this.pause();
        }
      });
      document.addEventListener('pointerlockerror', () => {
        const now = performance.now();
        if (this.state === 'playing' && now - (this.lockErrMsgT || 0) > 3000) {
          this.lockErrMsgT = now;
          this.pushMessage('Мышь не захвачена. Кликните по полю боя ещё раз.', 'warn');
        }
      });
    },

    drawMinimap() {
      const cvs = U.$('minimap');
      if (!cvs || !this.level) return;
      const g = cvs.getContext('2d');
      const m = this.level;
      const W = cvs.width, H = cvs.height;
      g.clearRect(0, 0, W, H);
      g.fillStyle = 'rgba(5,8,10,.85)';
      g.fillRect(0, 0, W, H);
      const sc = Math.min(W / m.w, H / m.h);
      const ox = (W - m.w * sc) / 2, oy = (H - m.h * sc) / 2;
      const p = this.player;
      const pcell = { x: Math.floor(p.x), y: Math.floor(p.y) };
      for (let y = 0; y < m.h; y++) {
        for (let x = 0; x < m.w; x++) {
          const i = y * m.w + x;
          if (!m.walls[i]) {
            if (m.hazard[i] === 1) g.fillStyle = '#2f6a1e';
            else if (m.hazard[i] === 2) g.fillStyle = '#7a220c';
            else g.fillStyle = '#1c242c';
            g.fillRect(ox + x * sc, oy + y * sc, Math.ceil(sc), Math.ceil(sc));
          } else {
            g.fillStyle = '#3a4650';
            g.fillRect(ox + x * sc, oy + y * sc, Math.ceil(sc), Math.ceil(sc));
          }
        }
      }
      // exit
      const ex = this.level.exit;
      g.fillStyle = '#6dff9a';
      g.fillRect(ox + ex.x * sc - 2, oy + ex.y * sc - 2, 4, 4);
      // enemies
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = U.dist(e.x, e.y, p.x, p.y);
        if (d > 13 && !e.alerted) continue;
        if (!e.alerted && d > 9) continue;
        g.fillStyle = e.def.boss ? '#ff2a10' : '#d8482a';
        g.beginPath();
        g.arc(ox + e.x * sc, oy + e.y * sc, e.def.boss ? 3.2 : 2, 0, U.TAU);
        g.fill();
      }
      // items
      for (const it of this.items) {
        if (it.taken) continue;
        if (U.dist(it.x, it.y, p.x, p.y) > 8) continue;
        g.fillStyle = '#c9b45a';
        g.fillRect(ox + it.x * sc - 1, oy + it.y * sc - 1, 2, 2);
      }
      // player
      g.save();
      g.translate(ox + p.x * sc, oy + p.y * sc);
      g.rotate(p.angle + Math.PI / 2);
      g.fillStyle = '#ffd27a';
      g.beginPath();
      g.moveTo(0, -5);
      g.lineTo(3.2, 3.5);
      g.lineTo(0, 1.8);
      g.lineTo(-3.2, 3.5);
      g.closePath();
      g.fill();
      g.restore();
    }
  };

  root.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
