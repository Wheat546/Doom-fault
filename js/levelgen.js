(function (root) {
  'use strict';
  const U = root.Util;

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function overlaps(rooms, x, y, w, h, pad) {
    for (const r of rooms) {
      if (x - pad < r.x + r.w && x + w + pad > r.x && y - pad < r.y + r.h && y + h + pad > r.y) return true;
    }
    return false;
  }

  function genLevel(cfg) {
    const rng = mulberry32(cfg.seed);
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
    const rf = (a, b) => a + rng() * (b - a);
    const w = cfg.w, h = cfg.h;
    const walls = new Uint8Array(w * h);
    const floor = new Uint8Array(w * h);
    const ceil = new Uint8Array(w * h);
    const hazard = new Uint8Array(w * h);
    const th = cfg.theme;

    for (let i = 0; i < w * h; i++) {
      walls[i] = th.baseWall;
      floor[i] = th.floor;
      ceil[i] = th.ceil;
    }

    const rooms = [];
    const idx = (x, y) => y * w + x;

    function carveRect(x, y, rw, rh, fl) {
      for (let yy = y; yy < y + rh; yy++) {
        for (let xx = x; xx < x + rw; xx++) {
          if (xx <= 0 || yy <= 0 || xx >= w - 1 || yy >= h - 1) continue;
          walls[idx(xx, yy)] = 0;
          floor[idx(xx, yy)] = fl || th.floor;
          ceil[idx(xx, yy)] = th.ceil;
        }
      }
    }

    function carveH(x1, x2, y) {
      const a = Math.min(x1, x2), b = Math.max(x1, x2);
      for (let x = a; x <= b; x++) {
        for (let dy = 0; dy < 2; dy++) {
          const yy = y + dy;
          if (x <= 0 || yy <= 0 || x >= w - 1 || yy >= h - 1) continue;
          walls[idx(x, yy)] = 0;
          floor[idx(x, yy)] = th.floor;
          ceil[idx(x, yy)] = th.ceil;
        }
      }
    }
    function carveV(y1, y2, x) {
      const a = Math.min(y1, y2), b = Math.max(y1, y2);
      for (let y = a; y <= b; y++) {
        for (let dx = 0; dx < 2; dx++) {
          const xx = x + dx;
          if (xx <= 0 || y <= 0 || xx >= w - 1 || y >= h - 1) continue;
          walls[idx(xx, y)] = 0;
          floor[idx(xx, y)] = th.floor;
          ceil[idx(xx, y)] = th.ceil;
        }
      }
    }

    function connect(a, b) {
      const ax = Math.floor(a.x + a.w / 2), ay = Math.floor(a.y + a.h / 2);
      const bx = Math.floor(b.x + b.w / 2), by = Math.floor(b.y + b.h / 2);
      if (rng() < 0.5) { carveH(ax, bx, ay); carveV(ay, by, bx); }
      else { carveV(ay, by, ax); carveH(ax, bx, by); }
    }

    // Boss arena first
    let arena = null;
    if (cfg.boss) {
      const aw = Math.min(20, w - 8), ah = Math.min(14, h - 8);
      const ax = Math.floor((w - aw) / 2), ay = Math.floor((h - ah) / 2);
      arena = { x: ax, y: ay, w: aw, h: ah };
      rooms.push(arena);
      carveRect(ax, ay, aw, ah, th.floor);
    }

    let tries = 0;
    const wanted = cfg.rooms;
    while (rooms.length < wanted && tries < 800) {
      tries++;
      const rw = ri(5, 9), rh = ri(4, 7);
      const rx = ri(1, w - rw - 2), ry = ri(1, h - rh - 2);
      if (overlaps(rooms, rx, ry, rw, rh, 2)) continue;
      rooms.push({ x: rx, y: ry, w: rw, h: rh });
      carveRect(rx, ry, rw, rh, th.floor);
    }

    let gateTiles = [];
    if (arena) {
      // Non-arena rooms form a chain; the arena gets a single gated tunnel.
      for (let i = 2; i < rooms.length; i++) connect(rooms[i - 1], rooms[i]);
      let bi = 1, bd = Infinity;
      for (let i = 1; i < rooms.length; i++) {
        const c = center(rooms[i]);
        const dd = U.dist(c.x, c.y, arena.x + arena.w / 2, arena.y + arena.h / 2);
        if (dd < bd) { bd = dd; bi = i; }
      }
      if (rooms[bi]) {
        const ac = center(arena), tc = center(rooms[bi]);
        const ax = Math.floor(ac.x), ay = Math.floor(ac.y);
        const bx = Math.floor(tc.x), by = Math.floor(tc.y);
        if (Math.abs(bx - ax) >= Math.abs(by - ay)) {
          carveH(ax, bx, ay);
          carveV(ay, by, bx);
        } else {
          carveV(ay, by, ax);
          carveH(ax, bx, by);
        }
      }
      // Extra loops between non-arena rooms. Do this BEFORE collecting the
      // gate tiles: a corridor may cross the arena perimeter, and that opening
      // must be sealed too, otherwise the arena is reachable before the BFG.
      for (let i = 0; i < 3; i++) {
        const a = rooms[ri(0, rooms.length - 1)], b = rooms[ri(0, rooms.length - 1)];
        if (a !== b && a !== arena && b !== arena) connect(a, b);
      }
      // Every opening in the arena perimeter becomes a sealed gate.
      const seen = {};
      const addGate = (x, y) => {
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return;
        const i = idx(x, y);
        if (walls[i] || seen[i]) return;
        seen[i] = 1;
        gateTiles.push(i);
      };
      for (let x = arena.x - 1; x <= arena.x + arena.w; x++) {
        addGate(x, arena.y - 1);
        addGate(x, arena.y + arena.h);
      }
      for (let y = arena.y - 1; y <= arena.y + arena.h; y++) {
        addGate(arena.x - 1, y);
        addGate(arena.x + arena.w, y);
      }
    } else {
      for (let i = 1; i < rooms.length; i++) connect(rooms[i - 1], rooms[i]);
      for (let i = 0; i < 3; i++) {
        const a = rooms[ri(0, rooms.length - 1)], b = rooms[ri(0, rooms.length - 1)];
        if (a !== b) connect(a, b);
      }
    }

    // Wall variation + lights
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (!walls[idx(x, y)]) continue;
        let adj = false;
        for (let dy = -1; dy <= 1 && !adj; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx > 0 && ny > 0 && nx < w - 1 && ny < h - 1 && !walls[idx(nx, ny)]) { adj = true; break; }
        }
        if (!adj) continue;
        const r = rng();
        if (r < 0.10) walls[idx(x, y)] = th.light;
        else if (r < 0.32) walls[idx(x, y)] = th.walls[ri(0, th.walls.length - 1)];
      }
    }

    // Alternate floors in some rooms
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (r === arena) continue;
      if (rng() < 0.45) {
        for (let yy = r.y + 1; yy < r.y + r.h - 1; yy++)
          for (let xx = r.x + 1; xx < r.x + r.w - 1; xx++)
            if (!walls[idx(xx, yy)]) floor[idx(xx, yy)] = th.floorAlt;
      }
    }

    // Hazard pools
    function addPool(count, hazardId, floorId, val) {
      let made = 0, guard = 0;
      while (made < count && guard++ < 100) {
        const r = rooms[ri(0, rooms.length - 1)];
        if (r === arena) continue;
        const pw = ri(2, Math.min(4, r.w - 2)), ph = ri(2, Math.min(3, r.h - 2));
        const px = ri(r.x + 1, r.x + r.w - pw - 1), py = ri(r.y + 1, r.y + r.h - ph - 1);
        for (let yy = py; yy < py + ph; yy++) for (let xx = px; xx < px + pw; xx++) {
          if (walls[idx(xx, yy)]) continue;
          floor[idx(xx, yy)] = floorId;
          hazard[idx(xx, yy)] = val;
        }
        made++;
      }
    }
    if (cfg.nukage) addPool(cfg.nukage, 4, 4, 1);
    if (cfg.lava) addPool(cfg.lava, 5, 5, 2);

    // Boss arena pillars
    if (arena) {
      const px = [arena.x + 4, arena.x + arena.w - 6];
      const py = [arena.y + 3, arena.y + arena.h - 5];
      for (const x of px) for (const y of py) {
        for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) {
          walls[idx(x + xx, y + yy)] = th.walls[0];
          hazard[idx(x + xx, y + yy)] = 0;
        }
      }
      // Sealed gate: opens only when the player picks up the BFG.
      for (const i of gateTiles) { walls[i] = 9; hazard[i] = 0; }
    }

    function center(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
    function spotIn(r, avoid) {
      for (let t = 0; t < 60; t++) {
        const x = r.x + 0.8 + rng() * (r.w - 1.6);
        const y = r.y + 0.8 + rng() * (r.h - 1.6);
        const cx = Math.floor(x), cy = Math.floor(y);
        if (walls[idx(cx, cy)]) continue;
        if (hazard[idx(cx, cy)]) continue;
        let bad = false;
        if (avoid) for (const p of avoid) { if (Math.abs(p.x - x) < 1.2 && Math.abs(p.y - y) < 1.2) { bad = true; break; } }
        if (bad) continue;
        return { x, y };
      }
      const c = center(r);
      return { x: c.x, y: c.y };
    }

    // Spawn room: avoid arena on boss level
    let spawnRoom = 0;
    if (arena) {
      let best = null, bestD = -1;
      for (let i = 1; i < rooms.length; i++) {
        const c = center(rooms[i]);
        const d = U.dist(c.x, c.y, arena.x + arena.w / 2, arena.y + arena.h / 2);
        if (d > bestD) { bestD = d; best = i; }
      }
      spawnRoom = best == null ? 0 : best;
    }
    const sc = center(rooms[spawnRoom]);
    const spawn = { x: sc.x, y: sc.y, angle: 0 };
    // clear 3x3 around spawn
    for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
      const ix = Math.floor(sc.x) + xx, iy = Math.floor(sc.y) + yy;
      if (ix > 0 && iy > 0 && ix < w - 1 && iy < h - 1) { walls[idx(ix, iy)] = 0; hazard[idx(ix, iy)] = 0; }
    }
    // face toward map center
    spawn.angle = Math.atan2(h / 2 - spawn.y, w / 2 - spawn.x);

    // Exit: farthest room from spawn (or arena for boss)
    let exitRoom = spawnRoom;
    if (arena) exitRoom = rooms.indexOf(arena);
    else {
      let bestD = -1;
      for (let i = 0; i < rooms.length; i++) {
        if (i === spawnRoom) continue;
        const c = center(rooms[i]);
        const d = U.dist(c.x, c.y, spawn.x, spawn.y);
        if (d > bestD) { bestD = d; exitRoom = i; }
      }
    }
    let ec = center(rooms[exitRoom]);
    if (arena) ec = { x: arena.x + arena.w / 2, y: arena.y + 2 };
    const exit = { x: Math.floor(ec.x) + 0.5, y: Math.floor(ec.y) + 0.5 };
    {
      const ix = Math.floor(exit.x), iy = Math.floor(exit.y);
      walls[idx(ix, iy)] = 0; hazard[idx(ix, iy)] = 0;
    }

    // Enemies
    const enemies = [];
    const occupied = [{ x: spawn.x, y: spawn.y }, { x: exit.x, y: exit.y }];
    const mix = cfg.enemyMix;
    const mixKeys = Object.keys(mix);
    function pickType() {
      let r = rng(), acc = 0;
      for (const k of mixKeys) { acc += mix[k]; if (r <= acc) return k; }
      return mixKeys[mixKeys.length - 1];
    }
    const minionRooms = rooms.filter((r, i) => i !== spawnRoom && r !== arena);
    if (arena && cfg.bossType) {
      // The boss itself is spawned by Game.openBossArena() after the BFG pickup.
      occupied.push({ x: arena.x + arena.w / 2, y: arena.y + arena.h / 2 });
    }
    for (let i = 0; i < cfg.enemyCount; i++) {
      const pool = minionRooms.length ? minionRooms : rooms;
      const r = pool[ri(0, pool.length - 1)];
      const p = spotIn(r, occupied);
      occupied.push(p);
      enemies.push({ type: pickType(), x: p.x, y: p.y });
    }

    // Items
    const items = [];
    function addItem(kind, count, pool) {
      for (let i = 0; i < count; i++) {
        const r = pool[ri(0, pool.length - 1)];
        const p = spotIn(r, occupied);
        occupied.push(p);
        items.push({ kind, x: p.x, y: p.y });
      }
    }
    const allRooms = rooms;
    const nonArena = rooms.filter(r => r !== arena);
    // On boss levels the arena is sealed until the BFG is picked up. Make sure
    // the BFG itself never ends up behind the sealed ring, otherwise the level
    // becomes unwinnable (softlock: gate needs BFG, BFG is behind the gate).
    let spawnReach = null;
    if (arena) {
      spawnReach = new Uint8Array(w * h);
      const sx = Math.floor(spawn.x), sy = Math.floor(spawn.y);
      const start = idx(sx, sy);
      const stack = [start];
      spawnReach[start] = 1;
      while (stack.length) {
        const i = stack.pop();
        const x = i % w, y = (i / w) | 0;
        if (x > 0) { const j = i - 1; if (!walls[j] && !spawnReach[j]) { spawnReach[j] = 1; stack.push(j); } }
        if (x < w - 1) { const j = i + 1; if (!walls[j] && !spawnReach[j]) { spawnReach[j] = 1; stack.push(j); } }
        if (y > 0) { const j = i - w; if (!walls[j] && !spawnReach[j]) { spawnReach[j] = 1; stack.push(j); } }
        if (y < h - 1) { const j = i + w; if (!walls[j] && !spawnReach[j]) { spawnReach[j] = 1; stack.push(j); } }
      }
    }
    const roomReachable = (r) => {
      if (!spawnReach) return true;
      for (let yy = r.y; yy < r.y + r.h; yy++) {
        for (let xx = r.x; xx < r.x + r.w; xx++) {
          const i = idx(xx, yy);
          if (!walls[i] && spawnReach[i]) return true;
        }
      }
      return false;
    };
    // weapon pickup
    if (cfg.weapon) {
      let wr = nonArena.length ? nonArena[Math.min(cfg.weaponRoom || 1, nonArena.length - 1)] : rooms[0];
      if (arena && !roomReachable(wr)) {
        const reachable = nonArena.filter(roomReachable);
        if (reachable.length) {
          reachable.sort((a, b) => {
            const ca = center(a), cb = center(b);
            return U.dist(cb.x, cb.y, spawn.x, spawn.y) - U.dist(ca.x, ca.y, spawn.x, spawn.y);
          });
          wr = reachable[0];
        }
      }
      const p = spotIn(wr, occupied);
      occupied.push(p);
      items.push({ kind: 'weapon_' + cfg.weapon, x: p.x, y: p.y });
    }
    const it = cfg.items || {};
    if (it.stim) addItem('stim', it.stim, allRooms);
    if (it.medkit) addItem('medkit', it.medkit, allRooms);
    if (it.armor) addItem('armor', it.armor, allRooms);
    if (it.bullets) addItem('bullets', it.bullets, allRooms);
    if (it.shells) addItem('shells', it.shells, allRooms);
    if (it.rockets) addItem('rockets', it.rockets, allRooms);
    if (it.cells) addItem('cells', it.cells, allRooms);
    if (it.soul) addItem('soul', it.soul, allRooms);
    if (it.bfgcell) {
      const half = Math.ceil(it.bfgcell / 2);
      for (let i = 0; i < it.bfgcell; i++) {
        const r = arena && i < half ? arena : (nonArena.length ? nonArena[i % nonArena.length] : rooms[0]);
        const p = spotIn(r, occupied);
        occupied.push(p);
        items.push({ kind: 'bfgcell', x: p.x, y: p.y });
      }
    }

    return {
      w, h, walls, floor, ceil, hazard, rooms,
      spawn, exit, enemies, items,
      themeName: cfg.themeName,
      arena: arena ? { x: arena.x, y: arena.y, w: arena.w, h: arena.h } : null,
      gateTiles,
      arenaOpen: false,
      spawnRoom, exitRoom
    };
  }

  root.LevelGen = { genLevel };
})(typeof window !== 'undefined' ? window : globalThis);
