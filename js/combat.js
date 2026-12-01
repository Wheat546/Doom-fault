(function (root) {
  'use strict';
  const U = root.Util, D = root.GameData, E = root.Engine;
  const G = root.Game;

  G.buildFlow = function () {
    const m = this.level, p = this.player;
    if (!m || !p) return;
    const w = m.w, h = m.h;
    if (!this.flow || this.flow.length !== w * h) this.flow = new Int16Array(w * h);
    const flow = this.flow;
    flow.fill(-1);
    let sx = Math.floor(p.x), sy = Math.floor(p.y);
    sx = U.clamp(sx, 0, w - 1); sy = U.clamp(sy, 0, h - 1);
    if (m.walls[sy * w + sx]) {
      let found = false;
      for (let r = 1; r < 5 && !found; r++) {
        for (let dy = -r; dy <= r && !found; dy++) for (let dx = -r; dx <= r; dx++) {
          const nx = sx + dx, ny = sy + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h && !m.walls[ny * w + nx]) { sx = nx; sy = ny; found = true; break; }
        }
      }
    }
    const start = sy * w + sx;
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;
    flow[start] = 0; q[tail++] = start;
    while (head < tail) {
      const cur = q[head++];
      const cx = cur % w, cy = (cur / w) | 0;
      const nd = flow[cur] + 1;
      if (cx > 0) { const ni = cur - 1; if (!m.walls[ni] && flow[ni] < 0) { flow[ni] = nd; q[tail++] = ni; } }
      if (cx < w - 1) { const ni = cur + 1; if (!m.walls[ni] && flow[ni] < 0) { flow[ni] = nd; q[tail++] = ni; } }
      if (cy > 0) { const ni = cur - w; if (!m.walls[ni] && flow[ni] < 0) { flow[ni] = nd; q[tail++] = ni; } }
      if (cy < h - 1) { const ni = cur + w; if (!m.walls[ni] && flow[ni] < 0) { flow[ni] = nd; q[tail++] = ni; } }
    }
  };

  G.flowDir = function (e) {
    const m = this.level, flow = this.flow;
    if (!m || !flow) return null;
    const ex = U.clamp(Math.floor(e.x), 0, m.w - 1), ey = U.clamp(Math.floor(e.y), 0, m.h - 1);
    const cur = ey * m.w + ex;
    if (m.walls[cur]) return null;
    let best = flow[cur];
    if (best < 0) return null;
    let bx = -1, by = -1;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = ex + dx, ny = ey + dy;
        if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue;
        if (m.walls[ny * m.w + nx]) continue;
        if (dx && dy && (m.walls[ey * m.w + nx] || m.walls[ny * m.w + ex])) continue;
        const nd = flow[ny * m.w + nx];
        if (nd >= 0 && nd < best) { best = nd; bx = nx; by = ny; }
      }
    }
    if (bx < 0) return null;
    const tx = bx + 0.5, ty = by + 0.5;
    const d = Math.hypot(tx - e.x, ty - e.y) || 1;
    return { x: (tx - e.x) / d, y: (ty - e.y) / d };
  };

  G.updateEnemies = function (dt) {
    const p = this.player;
    const diff = D.DIFFICULTY[this.difficulty] || D.DIFFICULTY.normal;
    for (const e of this.enemies) {
      if (e.dead) { e.deathT += dt; continue; }
      if (e.dormant) { e.animT += dt; if (e.animT > 0.26) { e.animT = 0; e.animFrame = (e.animFrame + 1) % 2; } continue; }
      if (e.painT > 0) { e.painT -= dt; continue; }
      if (e.attackT > 0) e.attackT -= dt;
      if (e.attackCd > 0) e.attackCd -= dt;
      e.animT += dt;
      if (e.animT > 0.26) { e.animT = 0; e.animFrame = (e.animFrame + 1) % 2; }

      const dx = p.x - e.x, dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 0.0001;
      const los = d < e.def.sight + 3 ? E.hasLOS(e.x, e.y, p.x, p.y) : false;
      if (los && d < e.def.sight && !e.alerted) {
        e.alerted = true;
        e.lastSeen = { x: p.x, y: p.y };
        if (Math.random() < 0.4) root.AudioSys.playAt('growl', e.x, e.y);
      }
      if (!e.alerted) continue;
      if (los) e.lastSeen = { x: p.x, y: p.y };

      if (e.def.boss) this.updateBossPhase(e, dt);

      const melee = !!e.def.melee;
      const meleeRange = e.def.meleeRange || e.def.attackRange;
      const canAct = e.phaseInvulnT <= 0;
      const canMelee = melee && los && d <= meleeRange + 0.25;
      if (canAct && canMelee && e.attackCd <= 0) {
        this.enemyAttack(e, d);
        continue;
      }
      const canShoot = (e.def.projectile || e.def.hitscan) && los && d <= e.def.attackRange && d >= (e.def.minRange || 0);
      if (canAct && canShoot && e.attackCd <= 0) {
        this.enemyAttack(e, d);
        continue;
      }

      // movement
      let mx = 0, my = 0;
      const tooClose = e.def.minRange && d < e.def.minRange && los;
      if (tooClose) {
        mx = -dx / d; my = -dy / d;
      } else if (los && d <= e.def.attackRange * 0.9) {
        if (melee && d > meleeRange * 0.85) { mx = dx / d; my = dy / d; }
        else { mx = 0; my = 0; }
      } else {
        const fd = this.flowDir(e);
        if (fd) { mx = fd.x; my = fd.y; }
        else {
          const tx = e.lastSeen ? e.lastSeen.x : p.x, ty = e.lastSeen ? e.lastSeen.y : p.y;
          const ddx = tx - e.x, ddy = ty - e.y, dd = Math.hypot(ddx, ddy) || 1;
          mx = ddx / dd; my = ddy / dd;
        }
      }

      // separation
      let sepX = 0, sepY = 0;
      for (const o of this.enemies) {
        if (o === e || o.dead) continue;
        const ox = e.x - o.x, oy = e.y - o.y;
        const od = Math.hypot(ox, oy);
        const want = e.def.radius + o.def.radius + 0.15;
        if (od > 0.001 && od < want) {
          sepX += (ox / od) * (want - od) * 1.8;
          sepY += (oy / od) * (want - od) * 1.8;
        }
      }
      if (d < e.def.radius + 0.55) {
        sepX += (-dx / d) * 0.9;
        sepY += (-dy / d) * 0.9;
      }
      mx += sepX; my += sepY;
      const ml = Math.hypot(mx, my);
      if (ml > 0.001) {
        mx /= ml; my /= ml;
        const spd = e.speed * (e.attackT > 0 ? 0.35 : 1) * (e.chargeT > 0 ? 2.6 : 1) * (e.phaseInvulnT > 0 ? 0.25 : 1);
        this.moveCircle(e, mx * spd * dt, my * spd * dt, e.def.radius);
      }
      e.moving = ml > 0.05;
      e.wanderAngle += dt * 0.7;
    }
    // remove nothing: corpses stay
  };

  G.updateBossPhase = function (e, dt) {
    if (!e.def.boss) return;
    if (e.vulnT > 0) e.vulnT = Math.max(0, e.vulnT - dt);
    if (e.bfgHitT > 0) e.bfgHitT = Math.max(0, e.bfgHitT - dt);
    if (e.chargeT > 0) e.chargeT = Math.max(0, e.chargeT - dt);
    if (e.phaseInvulnT > 0) {
      e.phaseInvulnT = Math.max(0, e.phaseInvulnT - dt);
      return;
    }
    if (!e.phase2 && e.hp <= e.maxHp * 0.7) { e.phase2 = true; this.bossPhaseShift(e, 2); }
    if (!e.phase3 && e.hp <= e.maxHp * 0.35) { e.phase3 = true; this.bossPhaseShift(e, 3); }
  };

  G.bossPhaseShift = function (e, phase) {
    e.phase = phase;
    e.phaseInvulnT = 3.0;
    e.vulnT = 0;
    e.attackCd = 1.6;
    e.painT = 0;
    root.AudioSys.play('roar');
    this.shake(1.8);
    this.pushMessage(e.def.name + ' ПЕРЕХОДИТ В ФАЗУ ' + phase + ' — НЕУЯЗВИМ!', 'bad');
    for (let i = 0; i < 28; i++) {
      const a = Math.random() * U.TAU, r = 1.5 + Math.random() * 4;
      this.spawnParticles(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 0.7, 1, [[255, 120, 30], [255, 220, 120], [140, 20, 20]], 1.1);
    }
    this.bossSummon(e, phase === 3 ? 3 : 2);
  };

  G.bossTaunt = function (text) {
    if (this.time - (this.lastBossTaunt || 0) < 5) return;
    this.lastBossTaunt = this.time;
    this.pushMessage(text, 'bad');
  };

  G.bossAttack = function (e, d, dirX, dirY, diff) {
    const phase = e.phase || 1;
    const roll = Math.random();
    let pattern;
    if (phase >= 3 && d < 6.5 && roll < 0.3) pattern = 'charge';
    else if (phase === 1) pattern = roll < 0.6 ? 'volley' : 'single';
    else if (phase === 2) pattern = roll < 0.42 ? 'volley' : roll < 0.75 ? 'ring' : 'homing';
    else pattern = roll < 0.34 ? 'volley' : roll < 0.67 ? 'ring' : 'homing';

    const fire = (a, opt) => {
      this.spawnProjectile({
        x: e.x + Math.cos(a) * 0.9, y: e.y + Math.sin(a) * 0.9,
        dx: Math.cos(a), dy: Math.sin(a),
        speed: opt.speed, damage: opt.damage, owner: 'enemy',
        tex: opt.tex, radius: opt.radius,
        splash: opt.splash || 0, splashRadius: opt.splashRadius || 0,
        elev: e.def.height * 0.55, size: opt.size || 0.42,
        homing: !!opt.homing
      });
    };
    const pd = e.type === 'avatar' ? D.ENEMY_PROJECTILES.avatarorb : D.ENEMY_PROJECTILES.bossrocket;
    const orb = e.type === 'avatar';

    if (pattern === 'volley') {
      root.AudioSys.playAt('rocket', e.x, e.y);
      const n = phase >= 3 ? 4 : 3;
      for (let i = -(n - 1) / 2; i <= (n - 1) / 2; i++) {
        const a = Math.atan2(dirY, dirX) + i * 0.14;
        fire(a, { speed: pd.speed, damage: 26 * diff.dmg, tex: pd.tex, radius: pd.radius, splash: 35, splashRadius: 2.0 });
      }
    } else if (pattern === 'single') {
      root.AudioSys.playAt('rocket', e.x, e.y);
      const a = Math.atan2(dirY, dirX) + U.rand(-0.04, 0.04);
      fire(a, { speed: pd.speed, damage: 26 * diff.dmg, tex: pd.tex, radius: pd.radius, splash: 35, splashRadius: 2.0 });
    } else if (pattern === 'ring') {
      root.AudioSys.play('roar');
      const n = phase >= 3 ? 18 : 14;
      const base = Math.random() * U.TAU;
      for (let i = 0; i < n; i++) {
        fire(base + (i * U.TAU) / n, { speed: 5.6 + (i % 2) * 1.2, damage: 20 * diff.dmg, tex: orb ? 'plasma' : 'fireball', radius: 0.28 });
      }
      this.bossTaunt(e.def.name + (orb ? ' ОБРУШИВАЕТ КОЛЬЦО ПУСТОТЫ!' : ' ОБРУШИВАЕТ КОЛЬЦО ОГНЯ!'));
    } else if (pattern === 'homing') {
      root.AudioSys.play('growl', { vol: 0.7 });
      const n = phase >= 3 ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const a = Math.atan2(dirY, dirX) + (i - (n - 1) / 2) * 0.34;
        fire(a, { speed: 5.2, damage: 24 * diff.dmg, tex: 'plasma', radius: 0.32, homing: true });
      }
      this.bossTaunt(orb ? e.def.name + ' ПРИЗЫВАЕТ ПРИЗРАКОВ ПУСТОТЫ!' : 'ДУШИ РАЗЛОМА ПРЕСЛЕДУЮТ ТЕБЯ!');
    } else if (pattern === 'charge') {
      e.chargeT = 1.1;
      e.attackCd = 1.2;
      root.AudioSys.play('roar');
      this.bossTaunt(e.def.name + ' ИДЁТ НА ТАРАН!');
    }
  };

  G.bossSummon = function (e, n) {
    root.AudioSys.play('roar');
    this.pushMessage(e.def.name + ' ПРИЗЫВАЕТ ПОДМОГУ!', 'bad');
    this.shake(1.2);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * U.TAU, r = 2.2 + Math.random() * 2.5;
      let x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
      if (this.collides(x, y, 0.4)) { x = e.x + Math.cos(a) * 1.2; y = e.y + Math.sin(a) * 1.2; }
      const diff = D.DIFFICULTY[this.difficulty] || D.DIFFICULTY.normal;
      const type = this.chapter === 2
        ? (Math.random() < 0.68 ? 'wraith' : 'brute')
        : (Math.random() < 0.6 ? 'imp' : 'lost');
      const en = this.makeEnemy({ type, x, y }, diff);
      en.alerted = true;
      this.enemies.push(en);
      this.totalKills++;
      this.spawnParticles(x, y, 0.6, 12, [[255, 80, 20], [120, 20, 20]], 0.9);
    }
  };

  G.enemyAttack = function (e, d) {
    const p = this.player;
    const diff = D.DIFFICULTY[this.difficulty] || D.DIFFICULTY.normal;
    e.attackT = 0.32;
    e.attackCd = e.def.attackDelay * diff.delay * (e.def.boss && e.phase >= 3 ? 0.78 : 1) * U.rand(0.82, 1.25);
    const dirX = (p.x - e.x) / d, dirY = (p.y - e.y) / d;

    if (e.def.melee && d <= (e.def.meleeRange || e.def.attackRange) + 0.3) {
      if (E.hasLOS(e.x, e.y, p.x, p.y)) {
        root.AudioSys.playAt('punch', e.x, e.y);
        let md = (e.def.meleeDamage || e.def.damage) * diff.dmg;
        if (e.def.boss && e.chargeT > 0) md *= 1.6;
        this.damagePlayer(md);
        this.spawnParticles(p.x - dirX * 0.3, p.y - dirY * 0.3, 0.5, 5, [[190, 30, 20]], 0.6);
      }
      return;
    }

    if (e.def.projectile) {
      if (e.def.boss) {
        this.bossAttack(e, d, dirX, dirY, diff);
        return;
      }
      const pd = D.ENEMY_PROJECTILES[e.def.projectile];
      const spread = 0.07;
      const a = Math.atan2(dirY, dirX) + U.rand(-spread, spread);
      this.spawnProjectile({
        x: e.x + Math.cos(a) * 0.55, y: e.y + Math.sin(a) * 0.55,
        dx: Math.cos(a), dy: Math.sin(a), speed: pd.speed,
        damage: e.def.damage * diff.dmg, owner: 'enemy', tex: pd.tex,
        radius: pd.radius, splash: pd.splash, splashRadius: pd.splashRadius,
        elev: (e.def.elev || 0) + e.def.height * 0.5, size: 0.34,
        homing: !!pd.homing
      });
      root.AudioSys.playAt('enemyshot', e.x, e.y);
      return;
    }

    if (e.def.hitscan) {
      root.AudioSys.playAt('enemyshot', e.x, e.y);
      this.spawnParticles(e.x + dirX * 0.5, e.y + dirY * 0.5, 0.55, 3, [[255, 210, 100]], 0.18);
      const acc = U.clamp(0.92 - d * 0.035, 0.28, 0.9);
      if (Math.random() < acc) this.damagePlayer(e.def.damage * diff.dmg);
    }
  };

  G.spawnProjectile = function (o) {
    this.projectiles.push({
      x: o.x, y: o.y, dx: o.dx, dy: o.dy,
      speed: o.speed, damage: o.damage, owner: o.owner,
      tex: o.tex, radius: o.radius || 0.25, splash: o.splash || 0,
      splashRadius: o.splashRadius || 0, elev: o.elev || 0.45,
      size: o.size || 0.3, life: 6, trailT: 0,
      weapon: o.weapon || null, homing: !!o.homing
    });
  };

  G.updateProjectiles = function (dt) {
    const p = this.player;
    const keep = [];
    for (const pr of this.projectiles) {
      pr.life -= dt;
      if (pr.life <= 0) continue;
      if (pr.homing && pr.owner === 'enemy') {
        const tx = p.x - pr.x, ty = p.y - pr.y;
        const td = Math.hypot(tx, ty) || 1;
        const turn = Math.min(1, dt * 1.9);
        pr.dx += (tx / td - pr.dx) * turn;
        pr.dy += (ty / td - pr.dy) * turn;
        const l = Math.hypot(pr.dx, pr.dy) || 1;
        pr.dx /= l; pr.dy /= l;
      }
      const dist = pr.speed * dt;
      const steps = Math.max(1, Math.ceil(dist / 0.18));
      let dead = false;
      for (let s = 0; s < steps; s++) {
        const nx = pr.x + pr.dx * dist / steps;
        const ny = pr.y + pr.dy * dist / steps;
        if (E.isWall(nx, ny)) {
          this.impactProjectile(pr, pr.x, pr.y);
          dead = true;
          break;
        }
        pr.x = nx; pr.y = ny;
        if (pr.owner === 'player') {
          let hit = null;
          for (const e of this.enemies) {
            if (e.dead) continue;
            if (pr.weapon === 'bfg' && !e.def.boss) continue;
            if (U.dist(pr.x, pr.y, e.x, e.y) < e.def.radius + pr.radius) { hit = e; break; }
          }
          if (hit) {
            this.impactProjectile(pr, pr.x, pr.y, hit);
            dead = true;
            break;
          }
        } else {
          if (U.dist(pr.x, pr.y, p.x, p.y) < 0.42 + pr.radius) {
            this.impactProjectile(pr, pr.x, pr.y, null, true);
            dead = true;
            break;
          }
        }
      }
      if (dead) continue;
      pr.trailT += dt;
      if (pr.trailT > 0.045) {
        pr.trailT = 0;
        const cols = pr.tex === 'plasma' ? [[80, 180, 255], [180, 240, 255]] : pr.tex === 'bfg' ? [[120, 255, 140], [220, 255, 200]] : [[255, 150, 40], [255, 90, 20]];
        this.spawnParticles(pr.x, pr.y, pr.elev, 1, cols, 0.3);
      }
      keep.push(pr);
    }
    this.projectiles = keep;
  };

  G.impactProjectile = function (pr, x, y, enemy, hitPlayer) {
    if (pr.splash > 0) {
      this.explode(x, y, pr.damage, pr.splashRadius, pr.owner, pr.splash, pr.weapon);
    } else if (enemy) {
      this.damageEnemy(enemy, pr.damage, x, y, pr.dx, pr.dy, pr.weapon);
      this.showHitmarker();
    } else if (hitPlayer) {
      this.damagePlayer(pr.damage);
    }
    const cols = pr.tex === 'plasma' ? [[80, 180, 255], [220, 250, 255]] : pr.tex === 'bfg' ? [[120, 255, 140], [255, 255, 220]] : [[255, 190, 60], [255, 80, 20]];
    this.spawnParticles(x, y, pr.elev, pr.splash ? 14 : 7, cols, 0.6);
  };

  G.explode = function (x, y, damage, radius, owner, splashDmg, src) {
    root.AudioSys.playAt('explosion', x, y);
    this.spawnParticles(x, y, 0.5, 26, [[255, 190, 60], [255, 90, 20], [80, 60, 50]], 1.1);
    this.shake(0.9);
    const p = this.player;
    if (owner === 'player') {
      for (const e of this.enemies) {
        if (e.dead) continue;
        const d = U.dist(x, y, e.x, e.y);
        if (d > radius + e.def.radius) continue;
        if (!E.hasLOS(x, y, e.x, e.y)) continue;
        const f = U.clamp(1 - d / (radius + e.def.radius), 0, 1);
        const dmg = (splashDmg || damage) * (0.35 + 0.65 * f);
        this.damageEnemy(e, dmg, e.x, e.y, 0, 0, src);
      }
      const pd = U.dist(x, y, p.x, p.y);
      // BFG не ранит стрелка (как в классическом DOOM), ракеты — ранят.
      if (src !== 'bfg' && pd < radius * 0.8) {
        const f = U.clamp(1 - pd / (radius * 0.8), 0, 1);
        this.damagePlayer(damage * 0.3 * f);
      }
    } else {
      const pd = U.dist(x, y, p.x, p.y);
      if (pd < radius + 0.4) {
        const f = U.clamp(1 - pd / (radius + 0.4), 0, 1);
        this.damagePlayer(damage * (0.5 + 0.5 * f));
      }
    }
  };

  G.spawnParticles = function (x, y, z, n, colors, life) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * U.TAU, sp = U.rand(0.4, 2.4);
      this.particles.push({
        x, y, z: z + U.rand(-0.12, 0.12),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: U.rand(0.3, 2.2),
        life: life * U.rand(0.6, 1), maxLife: life,
        size: U.rand(0.035, 0.09),
        color: U.pick(colors),
        alpha: 1
      });
    }
    if (this.particles.length > 500) this.particles.splice(0, this.particles.length - 500);
  };

  G.updateParticles = function (dt) {
    const keep = [];
    for (const pa of this.particles) {
      pa.life -= dt;
      if (pa.life <= 0) continue;
      pa.x += pa.vx * dt;
      pa.y += pa.vy * dt;
      pa.z += pa.vz * dt;
      pa.vz -= 4.5 * dt;
      if (pa.z < 0.04) { pa.z = 0.04; pa.vz *= -0.25; pa.vx *= 0.7; pa.vy *= 0.7; }
      if (E.isWall(pa.x, pa.y)) { pa.vx *= -0.4; pa.vy *= -0.4; pa.x += pa.vx * dt; pa.y += pa.vy * dt; }
      keep.push(pa);
    }
    this.particles = keep;
  };

  G.alertEnemies = function (x, y, radius) {
    for (const e of this.enemies) {
      if (e.dead || e.alerted) continue;
      const d = U.dist(x, y, e.x, e.y);
      if (d > radius) continue;
      if (d < 6 || E.hasLOS(x, y, e.x, e.y)) {
        e.alerted = true;
        e.lastSeen = { x, y };
      }
    }
  };

  G.updateItems = function () {
    const p = this.player;
    for (const it of this.items) {
      if (it.taken) continue;
      if (U.dist(p.x, p.y, it.x, it.y) > 0.72) continue;
      this.pickupItem(it);
    }
  };

  G.pickupItem = function (it) {
    const p = this.player;
    const kind = it.kind;
    let taken = false;
    if (kind === 'stim') {
      if (p.health >= p.maxHealth) return;
      p.health = Math.min(p.maxHealth, p.health + 15); p.healT = 0.4;
      this.pushMessage('Аптечка +15 HP', 'good'); taken = true;
    } else if (kind === 'medkit') {
      if (p.health >= p.maxHealth) return;
      p.health = Math.min(p.maxHealth, p.health + 40); p.healT = 0.5;
      this.pushMessage('Медпакет +40 HP', 'good'); taken = true;
    } else if (kind === 'armor') {
      if (p.armor >= p.maxArmor) return;
      p.armor = Math.min(p.maxArmor, p.armor + 30); p.healT = 0.35;
      this.pushMessage('Броня +30', 'good'); taken = true;
    } else if (kind === 'soul') {
      this.addXP(25); p.health = Math.min(p.maxHealth, p.health + 5);
      this.pushMessage('Душа поглощена +25 XP', 'good'); taken = true;
    } else if (kind === 'bullets' || kind === 'shells' || kind === 'rockets' || kind === 'cells') {
      const amt = { bullets: 25, shells: 8, rockets: 4, cells: 40 }[kind];
      if (p.ammo[kind] >= p.maxAmmo[kind]) return;
      p.ammo[kind] = Math.min(p.maxAmmo[kind], p.ammo[kind] + amt);
      this.pushMessage('+' + amt + ' ' + D.AMMO_GEN[kind], 'good'); taken = true;
    } else if (kind === 'bfgcell') {
      if ((p.ammo.bfg || 0) >= p.maxAmmo.bfg) return;
      p.ammo.bfg = Math.min(p.maxAmmo.bfg, (p.ammo.bfg || 0) + 1);
      this.pushMessage('+1 заряд BFG', 'good'); taken = true;
    } else if (kind.indexOf('weapon_') === 0) {
      const wid = kind.slice(7);
      const w = D.WEAPONS[wid];
      if (!w) return;
      const bonus = { shotgun: ['shells', 12], chaingun: ['bullets', 60], rocket: ['rockets', 8], plasma: ['cells', 80], bfg: ['bfg', 3], railgun: ['cells', 60] }[wid];
      if (bonus) p.ammo[bonus[0]] = Math.min(p.maxAmmo[bonus[0]], (p.ammo[bonus[0]] || 0) + bonus[1]);
      if (!p.weapons[wid]) {
        p.weapons[wid] = true;
        this.pushMessage('НОВОЕ ОРУЖИЕ: ' + w.name + ' [' + w.slot + ']', 'good');
        root.AudioSys.play('weapon');
      } else {
        this.pushMessage(w.name + ': боезапас пополнен', 'good');
      }
      p.weapon = wid;
      p.cooldown = 0.25;
      taken = true;
      if (wid === 'bfg' && this.level && this.level.arena) this.openBossArena();
    }
    if (taken) {
      it.taken = true;
      if (kind !== 'weapon_' + p.weapon) root.AudioSys.play('pickup');
      this.updateHUD(true);
    }
  };

  root.Game = G;
})(typeof window !== 'undefined' ? window : globalThis);
