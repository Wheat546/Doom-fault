(function (root) {
  'use strict';
  const U = root.Util, A = root.Assets;

  const Engine = {
    W: 480, H: 270,
    canvas: null, ctx: null,
    img: null, buf: null, zbuf: null,
    map: null,
    fov: 0.8,

    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.img = this.ctx.createImageData(this.W, this.H);
      this.buf = new Uint32Array(this.img.data.buffer);
      this.zbuf = new Float32Array(this.W);
    },

    setLevel(map) {
      this.map = map;
    },

    isWall(x, y) {
      const m = this.map;
      if (!m) return true;
      const ix = Math.floor(x), iy = Math.floor(y);
      if (ix < 0 || iy < 0 || ix >= m.w || iy >= m.h) return true;
      return m.walls[iy * m.w + ix] > 0;
    },

    hazardAt(x, y) {
      const m = this.map;
      const ix = Math.floor(x), iy = Math.floor(y);
      if (ix < 0 || iy < 0 || ix >= m.w || iy >= m.h) return 0;
      return m.hazard[iy * m.w + ix];
    },

    castRay(ox, oy, dx, dy, maxDist) {
      const m = this.map;
      if (!m) return maxDist;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      let mapX = Math.floor(ox), mapY = Math.floor(oy);
      const deltaX = dx === 0 ? 1e30 : Math.abs(1 / dx);
      const deltaY = dy === 0 ? 1e30 : Math.abs(1 / dy);
      let stepX, stepY, sideDistX, sideDistY;
      if (dx < 0) { stepX = -1; sideDistX = (ox - mapX) * deltaX; }
      else { stepX = 1; sideDistX = (mapX + 1 - ox) * deltaX; }
      if (dy < 0) { stepY = -1; sideDistY = (oy - mapY) * deltaY; }
      else { stepY = 1; sideDistY = (mapY + 1 - oy) * deltaY; }
      let dist = 0, side = 0;
      for (let i = 0; i < 256; i++) {
        if (sideDistX < sideDistY) { sideDistX += deltaX; mapX += stepX; dist = sideDistX - deltaX; side = 0; }
        else { sideDistY += deltaY; mapY += stepY; dist = sideDistY - deltaY; side = 1; }
        if (dist > maxDist) return maxDist;
        if (mapX < 0 || mapY < 0 || mapX >= m.w || mapY >= m.h) return dist;
        if (m.walls[mapY * m.w + mapX] > 0) return dist;
      }
      return maxDist;
    },

    hasLOS(x1, y1, x2, y2) {
      const d = U.dist(x1, y1, x2, y2);
      if (d < 0.001) return true;
      return this.castRay(x1, y1, x2 - x1, y2 - y1, d) >= d - 0.05;
    },

    shadeIndex(dist, boost) {
      let d = dist * (boost ? 0.68 : 1);
      let b = 1 - d / 17;
      if (b < 0.07) b = 0.07;
      let s = (b * 15.99) | 0;
      if (s > 15) s = 15; if (s < 0) s = 0;
      return s;
    },

    render(game) {
      const m = this.map;
      if (!m) return;
      const p = game.player;
      const W = this.W, H = this.H, buf = this.buf, zbuf = this.zbuf;
      const halfH = H / 2;
      const dirX = Math.cos(p.angle), dirY = Math.sin(p.angle);
      const planeX = -dirY * this.fov, planeY = dirX * this.fov;
      const px = p.x, py = p.y;
      const boost = !!p.flashlight;

      buf.fill(0xFF000000);

      /* -------- floor & ceiling -------- */
      const rdx0 = dirX - planeX, rdy0 = dirY - planeY;
      const rdx1 = dirX + planeX, rdy1 = dirY + planeY;
      const ftex = A.floorTex, ctex = A.ceilTex;
      const themeFloor = m.floor[0] || 1;
      for (let y = (halfH | 0) + 1; y < H; y++) {
        const rowDist = (0.5 * H) / (y - halfH);
        const stepX = rowDist * (rdx1 - rdx0) / W;
        const stepY = rowDist * (rdy1 - rdy0) / W;
        let fx = px + rowDist * rdx0;
        let fy = py + rowDist * rdy0;
        const shadeBase = this.shadeIndex(rowDist, boost);
        const yc = H - 1 - y;
        const rowOff = y * W, rowOffC = yc * W;
        for (let x = 0; x < W; x++) {
          const cx = Math.floor(fx), cy = Math.floor(fy);
          if (cx >= 0 && cy >= 0 && cx < m.w && cy < m.h) {
            const ci = cy * m.w + cx;
            const fid = m.floor[ci] || themeFloor;
            const cid = m.ceil[ci] || m.ceil[0] || 1;
            let sh = shadeBase;
            const hz = m.hazard[ci];
            if (hz === 2) sh = Math.max(sh, 12);
            else if (hz === 1) sh = Math.max(sh, 7);
            const t = ftex[fid] || ftex[1];
            const tc = ctex[cid] || ctex[1];
            const tx = ((fx - cx) * 64) | 0, ty = ((fy - cy) * 64) | 0;
            buf[rowOff + x] = t.shades[sh][(ty & 63) * 64 + (tx & 63)];
            buf[rowOffC + x] = tc.shades[sh][(ty & 63) * 64 + (tx & 63)];
          }
          fx += stepX; fy += stepY;
        }
      }

      /* -------- walls -------- */
      const wallTex = A.wallTex;
      for (let x = 0; x < W; x++) {
        const cameraX = 2 * x / W - 1;
        const rayX = dirX + planeX * cameraX;
        const rayY = dirY + planeY * cameraX;
        let mapX = Math.floor(px), mapY = Math.floor(py);
        const deltaX = rayX === 0 ? 1e30 : Math.abs(1 / rayX);
        const deltaY = rayY === 0 ? 1e30 : Math.abs(1 / rayY);
        let stepX, stepY, sideDistX, sideDistY;
        if (rayX < 0) { stepX = -1; sideDistX = (px - mapX) * deltaX; }
        else { stepX = 1; sideDistX = (mapX + 1 - px) * deltaX; }
        if (rayY < 0) { stepY = -1; sideDistY = (py - mapY) * deltaY; }
        else { stepY = 1; sideDistY = (mapY + 1 - py) * deltaY; }
        let hit = 0, side = 0, wallId = 0, dist = 0;
        for (let i = 0; i < 200; i++) {
          if (sideDistX < sideDistY) { sideDistX += deltaX; mapX += stepX; dist = sideDistX - deltaX; side = 0; }
          else { sideDistY += deltaY; mapY += stepY; dist = sideDistY - deltaY; side = 1; }
          if (mapX < 0 || mapY < 0 || mapX >= m.w || mapY >= m.h) { hit = 1; wallId = 1; break; }
          const wid = m.walls[mapY * m.w + mapX];
          if (wid > 0) { hit = 1; wallId = wid; break; }
        }
        if (!hit || dist <= 0.0001) { zbuf[x] = 1e9; continue; }
        zbuf[x] = dist;
        const lineH = H / dist;
        let start = (halfH - lineH / 2) | 0;
        let end = (halfH + lineH / 2) | 0;
        const drawStart = Math.max(0, start), drawEnd = Math.min(H, end);
        let wallX;
        if (side === 0) wallX = py + dist * rayY;
        else wallX = px + dist * rayX;
        wallX -= Math.floor(wallX);
        const tex = wallTex[wallId] || wallTex[1];
        let texX = (wallX * tex.w) | 0;
        if (side === 0 && rayX > 0) texX = tex.w - texX - 1;
        if (side === 1 && rayY < 0) texX = tex.w - texX - 1;
        if (texX < 0) texX = 0; if (texX >= tex.w) texX = tex.w - 1;
        let sh = this.shadeIndex(dist, boost);
        if (side === 1) sh = Math.max(0, sh - 1);
        const tdata = tex.shades[sh];
        const stepT = tex.h / lineH;
        let texPos = (drawStart - halfH + lineH / 2) * stepT;
        for (let y = drawStart; y < drawEnd; y++) {
          let ty = texPos | 0;
          if (ty < 0) ty = 0; if (ty >= tex.h) ty = tex.h - 1;
          buf[y * W + x] = tdata[ty * tex.w + texX];
          texPos += stepT;
        }
      }

      /* -------- sprites -------- */
      const sprites = [];
      const add = (x, y, elev, height, tex, opt) => {
        if (!tex) return;
        const dx = x - px, dy = y - py;
        sprites.push({ x, y, dx, dy, d2: dx * dx + dy * dy, elev: elev || 0, height, tex, opt: opt || {} });
      };

      for (const e of game.enemies) {
        const frames = A.enemyFrames[e.type];
        if (!frames) continue;
        if (e.dead) {
          if (e.deathT < 0.65) {
            add(e.x, e.y, 0, e.def.height * (1 - e.deathT * 1.1), frames.walk[0], { squash: true, alpha: 1 });
          } else {
            add(e.x, e.y, 0, 0.24, frames.gore, {});
          }
        } else {
          let tex = frames.walk[(e.animFrame || 0) % frames.walk.length];
          if (e.attackT > 0) tex = frames.attack;
          if (e.painT > 0) tex = frames.white[0];
          add(e.x, e.y, e.def.elev, e.def.height, tex, {});
        }
      }
      for (const it of game.items) {
        if (it.taken) continue;
        const tex = A.itemTex[it.kind];
        if (tex) add(it.x, it.y, 0, 0.34, tex, { bob: true });
      }
      for (const pr of game.projectiles) {
        const tex = A.projTex[pr.tex] || A.projTex.fireball;
        add(pr.x, pr.y, pr.elev || 0.45, pr.size || 0.3, tex, { additive: true, glow: true });
      }
      const ex = game.level.exit;
      add(ex.x, ex.y, 0, 1.55, A.exitTex, { glow: true, pulse: true });

      sprites.sort((a, b) => b.d2 - a.d2);

      const invDet = 1 / (planeX * dirY - dirX * planeY);
      for (const s of sprites) {
        const tX = invDet * (dirY * s.dx - dirX * s.dy);
        const tY = invDet * (-planeY * s.dx + planeX * s.dy);
        if (tY <= 0.12) continue;
        let height = s.height;
        if (s.opt.pulse) height *= 1 + Math.sin(game.time * 3) * 0.04;
        if (s.opt.bob) height *= 1 + Math.sin(game.time * 2 + s.x) * 0.03;
        const spriteH = height * H / tY;
        const spriteW = spriteH * (s.tex.w / s.tex.h);
        if (spriteW < 0.5) continue;
        const screenX = (W / 2) * (1 + tX / tY);
        const floorLine = halfH + (0.5 * H) / tY;
        let bottom = floorLine - s.elev * H / tY;
        if (s.opt.bob) bottom -= Math.sin(game.time * 2.5 + s.x * 2) * 1.5;
        let top = bottom - spriteH;
        if (s.opt.squash) top = bottom - spriteH;
        const x0 = Math.max(0, Math.floor(screenX - spriteW / 2));
        const x1 = Math.min(W - 1, Math.floor(screenX + spriteW / 2));
        const y0 = Math.max(0, Math.floor(top));
        const y1 = Math.min(H - 1, Math.floor(bottom));
        if (x1 < x0 || y1 < y0) continue;
        let sh = this.shadeIndex(tY, boost);
        if (s.opt.glow) sh = Math.max(sh, 11);
        const tdata = s.tex.shades[sh];
        const tw = s.tex.w, th = s.tex.h;
        for (let x = x0; x <= x1; x++) {
          if (tY >= zbuf[x]) continue;
          const u = (x - (screenX - spriteW / 2)) / spriteW;
          let tx = (u * tw) | 0;
          if (tx < 0) tx = 0; if (tx >= tw) tx = tw - 1;
          for (let y = y0; y <= y1; y++) {
            const v = (y - top) / spriteH;
            let ty = (v * th) | 0;
            if (ty < 0) ty = 0; if (ty >= th) ty = th - 1;
            const c = tdata[ty * tw + tx];
            const a = (c >>> 24) & 255;
            if (!a) continue;
            const idx = y * W + x;
            if (a === 255 && !s.opt.additive) { buf[idx] = c; continue; }
            const d = buf[idx];
            const af = a / 255;
            if (s.opt.additive) {
              const r = Math.min(255, (d & 255) + ((c & 255) * af));
              const g = Math.min(255, ((d >>> 8) & 255) + (((c >>> 8) & 255) * af));
              const b = Math.min(255, ((d >>> 16) & 255) + (((c >>> 16) & 255) * af));
              buf[idx] = 0xFF000000 | (b << 16) | (g << 8) | r;
            } else {
              const r = ((c & 255) * af + (d & 255) * (1 - af)) | 0;
              const g = (((c >>> 8) & 255) * af + ((d >>> 8) & 255) * (1 - af)) | 0;
              const b = (((c >>> 16) & 255) * af + ((d >>> 16) & 255) * (1 - af)) | 0;
              buf[idx] = 0xFF000000 | (b << 16) | (g << 8) | r;
            }
          }
        }
      }

      /* -------- particles -------- */
      for (const pa of game.particles) {
        const dx = pa.x - px, dy = pa.y - py;
        const tX = invDet * (dirY * dx - dirX * dy);
        const tY = invDet * (-planeY * dx + planeX * dy);
        if (tY <= 0.15) continue;
        const sx = (W / 2) * (1 + tX / tY);
        if (sx < -20 || sx > W + 20) continue;
        const sy = halfH + (0.5 * H) / tY - (pa.z || 0.3) * H / tY;
        const size = Math.max(1, (pa.size || 0.06) * H / tY);
        const x0 = Math.max(0, Math.floor(sx - size / 2)), x1 = Math.min(W - 1, Math.floor(sx + size / 2));
        const y0 = Math.max(0, Math.floor(sy - size / 2)), y1 = Math.min(H - 1, Math.floor(sy + size / 2));
        const lifeF = U.clamp(pa.life / pa.maxLife, 0, 1);
        const alpha = pa.alpha == null ? 1 : pa.alpha;
        const a = lifeF * alpha;
        const col = pa.color;
        const sr = col[0], sg = col[1], sb = col[2];
        for (let x = x0; x <= x1; x++) {
          if (tY >= zbuf[x]) continue;
          for (let y = y0; y <= y1; y++) {
            const idx = y * W + x;
            const d = buf[idx];
            const r = Math.min(255, (d & 255) + sr * a) | 0;
            const g = Math.min(255, ((d >>> 8) & 255) + sg * a) | 0;
            const b = Math.min(255, ((d >>> 16) & 255) + sb * a) | 0;
            buf[idx] = 0xFF000000 | (b << 16) | (g << 8) | r;
          }
        }
      }

      this.ctx.putImageData(this.img, 0, 0);
      this.drawWeapon(game);
      this.drawScreenFx(game);
    },

    drawWeapon(game) {
      const p = game.player;
      const ctx = this.ctx, W = this.W, H = this.H;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.filter = 'brightness(1.16) contrast(1.04)';
      if (p.meleeT > 0) {
        const t = 1 - p.meleeT / 0.32;
        const swing = Math.sin(t * Math.PI);
        const art = A.meleeArt;
        const s = 0.70;
        const dw = art.canvas.width * s, dh = art.canvas.height * s;
        ctx.drawImage(art.canvas, 240 - dw / 2 + 10 - swing * 74, 270 - dh - 8 + swing * 14, dw, dh);
      } else {
        const art = A.weaponArt[p.weapon];
        if (art) {
          const bobX = Math.sin(p.bobPhase) * 5 * p.moveAmount;
          const bobY = Math.abs(Math.cos(p.bobPhase)) * 4 * p.moveAmount;
          const rec = p.recoil * 15;
          const s = 0.70;
          const dw = art.canvas.width * s, dh = art.canvas.height * s;
          const dx = 240 - dw / 2 + 10 + bobX;
          const dy = 270 - dh - 8 + bobY + rec;
          ctx.drawImage(art.canvas, dx, dy, dw, dh);
          if (p.flashT > 0) {
            const mx = dx + art.muzzle[0] * s, my = dy + art.muzzle[1] * s;
            this.drawMuzzleFlash(mx, my, p.weapon, p.flashT);
          }
        }
      }
      ctx.restore();
    },

    drawMuzzleFlash(mx, my, weapon, t) {
      const ctx = this.ctx;
      const k = U.clamp(t / 0.09, 0, 1);
      const size = (weapon === 'shotgun' ? 30 : weapon === 'rocket' ? 26 : weapon === 'bfg' ? 44 : weapon === 'chaingun' ? 18 : 20) * (0.7 + k * 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grd = ctx.createRadialGradient(mx, my, 0, mx, my, size);
      grd.addColorStop(0, 'rgba(255,250,220,' + (0.95 * k) + ')');
      grd.addColorStop(0.35, 'rgba(255,190,80,' + (0.7 * k) + ')');
      grd.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(mx, my, size, 0, U.TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,160,' + (0.8 * k) + ')';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * U.TAU, l = size * (0.7 + Math.random() * 0.9);
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * l, my + Math.sin(a) * l); ctx.stroke();
      }
      ctx.restore();
    },

    drawScreenFx(game) {
      const ctx = this.ctx, W = this.W, H = this.H;
      if (game.player.fireFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,160,60,' + (game.player.fireFlash * 0.09) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (game.player.hurtT > 0) {
        const a = U.clamp(game.player.hurtT, 0, 0.5) * 0.7;
        const grd = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
        grd.addColorStop(0, 'rgba(255,0,0,0)');
        grd.addColorStop(1, 'rgba(180,0,0,' + a + ')');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      }
      if (game.player.healT > 0) {
        ctx.fillStyle = 'rgba(60,255,150,' + (game.player.healT * 0.15) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    }
  };

  root.Engine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
