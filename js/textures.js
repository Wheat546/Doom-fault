(function (root) {
  'use strict';
  const U = root.Util;

  function cv(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return c;
  }
  function R(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function noise(g, w, h, amt, alpha) {
    for (let i = 0; i < w * h * 0.55; i++) {
      const x = (Math.random() * w) | 0, y = (Math.random() * h) | 0;
      const v = (Math.random() * 2 - 1) * amt | 0;
      g.fillStyle = 'rgba(' + (v > 0 ? '255,255,255,' : '0,0,0,') + (Math.abs(v) / 255 * (alpha || 0.5)) + ')';
      g.fillRect(x, y, 1, 1);
    }
  }
  function cracks(g, n, col) {
    g.strokeStyle = col; g.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      let x = Math.random() * 64, y = Math.random() * 64;
      g.beginPath(); g.moveTo(x, y);
      const steps = 2 + (Math.random() * 4 | 0);
      for (let s = 0; s < steps; s++) {
        x += (Math.random() * 2 - 1) * 9; y += (Math.random() * 2 - 1) * 9;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }

  function texFrom(canvas, shadeLevels) {
    const w = canvas.width, h = canvas.height;
    const g = canvas.getContext('2d');
    const img = g.getImageData(0, 0, w, h);
    const data = new Uint32Array(img.data.buffer.slice(0));
    const levels = shadeLevels || 16;
    const shades = [];
    for (let l = 0; l < levels; l++) {
      const f = (l + 1) / levels;
      const arr = new Uint32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const c = data[i];
        const a = (c >>> 24) & 255;
        if (!a) { arr[i] = 0; continue; }
        const r = ((c & 255) * f) | 0;
        const gg = (((c >>> 8) & 255) * f) | 0;
        const b = (((c >>> 16) & 255) * f) | 0;
        arr[i] = (a << 24) | (b << 16) | (gg << 8) | r;
      }
      shades.push(arr);
    }
    return { w, h, data, shades, levels };
  }

  /* ---------------- WALLS ---------------- */
  function wallTech() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#3a4048');
    R(g, 0, 0, 64, 3, '#22272d');
    R(g, 0, 61, 64, 3, '#1d2227');
    R(g, 2, 4, 28, 56, '#424a53');
    R(g, 34, 4, 28, 56, '#363d45');
    R(g, 2, 4, 28, 2, '#59626d');
    R(g, 34, 4, 28, 2, '#4c545e');
    R(g, 0, 30, 64, 2, '#22272d');
    for (let i = 0; i < 6; i++) {
      R(g, 6 + i * 5, 9, 2, 2, '#6c7682');
      R(g, 6 + i * 5, 52, 2, 2, '#5b646f');
      R(g, 38 + i * 4, 38, 2, 2, '#5b646f');
    }
    R(g, 12, 16, 8, 3, '#8a5a2a');
    R(g, 12, 16, 8, 1, '#c98a44');
    R(g, 44, 48, 10, 2, '#2b3138');
    noise(g, 64, 64, 26, 0.35);
    cracks(g, 2, 'rgba(20,24,28,.55)');
    return texFrom(c);
  }

  function wallTechLight() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#343a42');
    R(g, 0, 0, 64, 6, '#23282e');
    R(g, 0, 58, 64, 6, '#1c2126');
    R(g, 3, 8, 58, 48, '#2c323a');
    R(g, 6, 11, 52, 10, '#1b1f24');
    const grd = g.createLinearGradient(0, 12, 0, 20);
    grd.addColorStop(0, '#ffd27a'); grd.addColorStop(0.5, '#ff9d2e'); grd.addColorStop(1, '#c25a10');
    g.fillStyle = grd; g.fillRect(7, 12, 50, 8);
    R(g, 7, 12, 50, 1, '#fff0c8');
    R(g, 4, 26, 56, 2, '#1d2227');
    for (let i = 0; i < 5; i++) { R(g, 8 + i * 11, 34, 6, 14, '#262c33'); R(g, 9 + i * 11, 35, 4, 1, '#3d454f'); }
    R(g, 26, 52, 12, 4, '#b8862e');
    noise(g, 64, 64, 22, 0.3);
    return texFrom(c);
  }

  function wallMetal() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#2f3841');
    for (let y = 0; y < 64; y += 2) R(g, 0, y, 64, 1, 'rgba(255,255,255,.035)');
    for (let x = 0; x < 64; x += 16) {
      R(g, x, 0, 1, 64, '#1c2329');
      R(g, x + 1, 0, 1, 64, '#3d4853');
    }
    for (let x = 6; x < 64; x += 16) {
      for (let y = 7; y < 64; y += 16) {
        R(g, x, y, 3, 3, '#56616d');
        R(g, x + 1, y + 1, 1, 1, '#8d99a6');
      }
    }
    R(g, 0, 30, 64, 3, '#1a2026');
    R(g, 0, 33, 64, 1, '#46515c');
    noise(g, 64, 64, 30, 0.35);
    cracks(g, 1, 'rgba(15,18,22,.6)');
    return texFrom(c);
  }

  function wallHellBrick() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#2a1512');
    const bw = 16, bh = 10;
    for (let row = 0; row < 7; row++) {
      const off = (row % 2) * 8;
      for (let col = -1; col < 5; col++) {
        const x = col * bw + off, y = row * bh;
        const shade = 0.75 + Math.random() * 0.35;
        const r = (90 * shade) | 0, gg = (44 * shade) | 0, b = (34 * shade) | 0;
        R(g, x + 1, y + 1, bw - 2, bh - 2, 'rgb(' + r + ',' + gg + ',' + b + ')');
        R(g, x + 1, y + 1, bw - 2, 1, 'rgba(255,160,120,.12)');
        R(g, x + 1, y + bh - 2, bw - 2, 1, 'rgba(0,0,0,.35)');
      }
    }
    R(g, 0, 0, 64, 2, '#180b09');
    R(g, 0, 62, 64, 2, '#120807');
    noise(g, 64, 64, 40, 0.4);
    cracks(g, 5, 'rgba(12,5,4,.8)');
    g.fillStyle = 'rgba(90,10,6,.35)';
    for (let i = 0; i < 4; i++) g.fillRect(6 + Math.random() * 52, 6 + Math.random() * 40, 2 + Math.random() * 3, 10 + Math.random() * 18);
    return texFrom(c);
  }

  function wallFlesh() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#5c1e1c');
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, r = 3 + Math.random() * 10;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(150,55,50,.5)'); grd.addColorStop(1, 'rgba(90,20,18,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }
    g.strokeStyle = 'rgba(40,8,8,.75)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      let x = Math.random() * 64, y = 0;
      g.moveTo(x, y);
      for (let s = 0; s < 6; s++) { x += (Math.random() * 2 - 1) * 12; y += 10 + Math.random() * 4; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 8; i++) {
      R(g, Math.random() * 60, Math.random() * 60, 2 + Math.random() * 3, 2 + Math.random() * 3, '#c98a6a');
    }
    noise(g, 64, 64, 30, 0.45);
    return texFrom(c);
  }

  function wallStone() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#26282b');
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const off = (row % 2) * 8;
        const x = col * 16 + off - 8, y = row * 16;
        const s = 0.8 + Math.random() * 0.3;
        R(g, x + 1, y + 1, 15, 15, 'rgb(' + (58 * s | 0) + ',' + (60 * s | 0) + ',' + (64 * s | 0) + ')');
        R(g, x + 1, y + 1, 15, 1, 'rgba(255,255,255,.06)');
      }
    }
    noise(g, 64, 64, 34, 0.4);
    cracks(g, 4, 'rgba(12,14,16,.7)');
    g.fillStyle = 'rgba(70,90,60,.18)';
    for (let i = 0; i < 12; i++) g.fillRect(Math.random() * 64, 30 + Math.random() * 34, 1 + Math.random() * 3, 1 + Math.random() * 3);
    return texFrom(c);
  }

  function wallHazard() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#2c2f34');
    R(g, 0, 0, 64, 8, '#171a1e');
    R(g, 0, 56, 64, 8, '#171a1e');
    g.save();
    g.beginPath(); g.rect(0, 24, 64, 16); g.clip();
    for (let i = -8; i < 80; i += 12) {
      g.fillStyle = '#c99a22';
      g.beginPath(); g.moveTo(i, 24); g.lineTo(i + 6, 24); g.lineTo(i + 14, 40); g.lineTo(i + 8, 40); g.closePath(); g.fill();
    }
    g.restore();
    R(g, 0, 22, 64, 2, '#0f1114');
    R(g, 0, 40, 64, 2, '#0f1114');
    R(g, 0, 10, 64, 10, '#23272c');
    R(g, 6, 13, 52, 4, '#3a4149');
    R(g, 6, 13, 52, 1, '#5a636d');
    R(g, 0, 44, 64, 12, '#23272c');
    R(g, 8, 47, 48, 6, '#1a1e22');
    noise(g, 64, 64, 22, 0.3);
    return texFrom(c);
  }

  function wallSkull() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#1d1a20');
    for (let y = 0; y < 64; y += 8) R(g, 0, y, 64, 1, '#2b2731');
    for (let x = 0; x < 64; x += 8) R(g, x, 0, 1, 64, '#2b2731');
    // skull motif
    R(g, 20, 18, 24, 22, '#b9b2a4');
    R(g, 23, 40, 18, 12, '#9c9486');
    R(g, 23, 22, 7, 8, '#17141a');
    R(g, 34, 22, 7, 8, '#17141a');
    R(g, 23, 24, 3, 3, '#ff5a2a');
    R(g, 38, 24, 3, 3, '#ff5a2a');
    R(g, 29, 33, 6, 4, '#17141a');
    R(g, 26, 44, 2, 8, '#6b655b');
    R(g, 30, 44, 2, 8, '#6b655b');
    R(g, 34, 44, 2, 8, '#6b655b');
    R(g, 38, 44, 2, 8, '#6b655b');
    noise(g, 64, 64, 26, 0.35);
    cracks(g, 2, 'rgba(10,8,12,.6)');
    return texFrom(c);
  }

  function wallGate() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#182420');
    R(g, 0, 0, 64, 7, '#2c3a34');
    R(g, 0, 57, 64, 7, '#2c3a34');
    for (let x = 5; x < 64; x += 14) {
      R(g, x, 7, 5, 50, '#33453d');
      R(g, x + 1, 9, 2, 46, '#7f948a');
    }
    R(g, 0, 24, 64, 16, '#123a26');
    R(g, 0, 28, 64, 8, '#25e07a');
    R(g, 0, 30, 64, 4, '#c8ffd8');
    for (let i = 0; i < 9; i++) {
      const y = 8 + i * 6;
      R(g, 0, y, 64, 1, 'rgba(60,255,140,.28)');
    }
    noise(g, 64, 64, 20, 0.25);
    return texFrom(c);
  }

  function wallVoid() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#120d1a');
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const off = (row % 2) * 8;
        const x = col * 16 + off - 8, y = row * 16;
        const s = 0.8 + Math.random() * 0.35;
        R(g, x + 1, y + 1, 15, 15, 'rgb(' + (30 * s | 0) + ',' + (22 * s | 0) + ',' + (42 * s | 0) + ')');
        R(g, x + 1, y + 1, 15, 1, 'rgba(180,140,255,.08)');
        R(g, x + 1, y + 15, 15, 1, 'rgba(0,0,0,.5)');
      }
    }
    // glowing void veins
    g.strokeStyle = 'rgba(170,110,255,.55)'; g.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      let x = Math.random() * 64, y = Math.random() * 64;
      g.moveTo(x, y);
      for (let s = 0; s < 4; s++) { x += (Math.random() * 2 - 1) * 14; y += (Math.random() * 2 - 1) * 14; g.lineTo(x, y); }
      g.stroke();
    }
    R(g, 28, 30, 9, 9, '#2a1d3d');
    R(g, 30, 32, 5, 5, '#b788ff');
    R(g, 31, 33, 3, 3, '#f0e2ff');
    noise(g, 64, 64, 22, 0.4);
    cracks(g, 3, 'rgba(8,4,14,.8)');
    return texFrom(c);
  }

  function wallIce() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#3d5264');
    for (let row = 0; row < 4; row++) for (let col = 0; col < 2; col++) {
      const x = col * 32, y = row * 16;
      R(g, x + 1, y + 1, 30, 14, '#4b6376');
      R(g, x + 1, y + 1, 30, 1, '#7d98ab');
      R(g, x + 1, y + 14, 30, 1, '#2b3b49');
      R(g, x + 3, y + 4, 6, 2, '#93b0c2');
      R(g, x + 3, y + 8, 12, 1, '#5f7c8f');
    }
    // frost patches
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, r = 2 + Math.random() * 7;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(210,240,255,.55)'); grd.addColorStop(1, 'rgba(180,220,255,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }
    // icicles
    for (let i = 0; i < 7; i++) {
      const x = 3 + Math.random() * 58;
      R(g, x, 0, 2, 6 + Math.random() * 9, '#bfe6ff');
    }
    noise(g, 64, 64, 20, 0.3);
    return texFrom(c);
  }

  function wallBone() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#221c18');
    for (let i = 0; i < 8; i++) {
      const y = i * 8;
      R(g, 0, y, 64, 6, i % 2 ? '#b8ad96' : '#c9c0aa');
      R(g, 0, y, 64, 2, '#e0d8c4');
      R(g, 0, y + 5, 64, 1, '#6d6558');
    }
    // rib-like arches
    g.strokeStyle = 'rgba(80,70,58,.7)'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.arc(8 + i * 16, 20 + (i % 2) * 18, 13, 0.15, Math.PI - 0.15); g.stroke();
    }
    // sockets
    R(g, 26, 24, 5, 4, '#171310'); R(g, 34, 24, 5, 4, '#171310');
    R(g, 27, 25, 2, 2, '#ff6a2a'); R(g, 35, 25, 2, 2, '#ff6a2a');
    noise(g, 64, 64, 26, 0.45);
    cracks(g, 3, 'rgba(30,24,20,.7)');
    return texFrom(c);
  }

  /* ---------------- FLOORS ---------------- */
  function floorTech() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#33383e');
    for (let x = 0; x < 64; x += 32) for (let y = 0; y < 64; y += 32) {
      R(g, x + 1, y + 1, 30, 30, '#3b4148');
      R(g, x + 1, y + 1, 30, 1, '#4a515a');
      R(g, x + 1, y + 30, 30, 1, '#252a2f');
      R(g, x + 1, y + 1, 1, 30, '#4a515a');
      R(g, x + 30, y + 1, 1, 30, '#252a2f');
    }
    R(g, 0, 31, 64, 2, '#20252a');
    R(g, 31, 0, 2, 64, '#20252a');
    for (let i = 0; i < 4; i++) { R(g, 6 + i * 16, 6, 2, 2, '#5d6672'); R(g, 6 + i * 16, 56, 2, 2, '#5d6672'); }
    g.fillStyle = 'rgba(20,16,10,.25)';
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(Math.random() * 64, Math.random() * 64, 3 + Math.random() * 7, 2 + Math.random() * 4, Math.random() * 3, 0, U.TAU); g.fill(); }
    noise(g, 64, 64, 22, 0.3);
    return texFrom(c);
  }

  function floorGrate() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#24292e');
    for (let x = 0; x < 64; x += 8) R(g, x, 0, 5, 64, '#394049');
    for (let y = 0; y < 64; y += 16) R(g, 0, y, 64, 3, '#434b55');
    for (let x = 0; x < 64; x += 16) for (let y = 0; y < 64; y += 16) R(g, x + 1, y + 1, 2, 2, '#6a7480');
    noise(g, 64, 64, 24, 0.35);
    return texFrom(c);
  }

  function floorHell() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#22191a');
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, s = 4 + Math.random() * 14;
      R(g, x, y, s, s * 0.6, 'rgba(' + (48 + Math.random() * 25 | 0) + ',' + (32 + Math.random() * 18 | 0) + ',' + (30 + Math.random() * 15 | 0) + ',.6)');
    }
    cracks(g, 9, 'rgba(140,40,20,.35)');
    cracks(g, 5, 'rgba(8,4,4,.8)');
    g.fillStyle = 'rgba(120,20,10,.22)';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(Math.random() * 64, Math.random() * 64, 4 + Math.random() * 8, 2 + Math.random() * 5, 0, 0, U.TAU); g.fill(); }
    noise(g, 64, 64, 30, 0.4);
    return texFrom(c);
  }

  function floorNukage() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#2b5c1c');
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, r = 2 + Math.random() * 9;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(140,230,70,.45)'); grd.addColorStop(1, 'rgba(30,90,20,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }
    for (let i = 0; i < 12; i++) {
      g.strokeStyle = 'rgba(180,255,110,.35)'; g.lineWidth = 1;
      g.beginPath(); g.arc(Math.random() * 64, Math.random() * 64, 1 + Math.random() * 3, 0, U.TAU); g.stroke();
    }
    noise(g, 64, 64, 24, 0.35);
    return texFrom(c);
  }

  function floorLava() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#2a0b06');
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, r = 2 + Math.random() * 7;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(255,190,60,.8)'); grd.addColorStop(0.5, 'rgba(220,70,10,.5)'); grd.addColorStop(1, 'rgba(80,10,0,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }
    g.strokeStyle = 'rgba(255,120,30,.5)'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      g.beginPath(); let x = Math.random() * 64, y = Math.random() * 64; g.moveTo(x, y);
      for (let s = 0; s < 5; s++) { x += (Math.random() * 2 - 1) * 14; y += (Math.random() * 2 - 1) * 14; g.lineTo(x, y); }
      g.stroke();
    }
    return texFrom(c);
  }

  function floorRust() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#3b2c22');
    for (let i = 0; i < 60; i++) {
      R(g, Math.random() * 64, Math.random() * 64, 1 + Math.random() * 5, 1 + Math.random() * 4, 'rgba(' + (90 + Math.random() * 60 | 0) + ',' + (50 + Math.random() * 30 | 0) + ',' + (25 + Math.random() * 20 | 0) + ',.5)');
    }
    for (let x = 0; x < 64; x += 16) R(g, x, 0, 1, 64, '#241a14');
    for (let y = 0; y < 64; y += 16) R(g, 0, y, 64, 1, '#241a14');
    noise(g, 64, 64, 30, 0.4);
    return texFrom(c);
  }

  function floorVoid() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#0f0b16');
    for (let x = 0; x < 64; x += 32) for (let y = 0; y < 64; y += 32) {
      R(g, x + 1, y + 1, 30, 30, '#191224');
      R(g, x + 1, y + 1, 30, 1, '#2b2140');
      R(g, x + 1, y + 30, 30, 1, '#090610');
    }
    // starfield / void motes
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 64, y = Math.random() * 64;
      R(g, x, y, 1, 1, Math.random() < 0.5 ? 'rgba(190,150,255,.7)' : 'rgba(255,255,255,.45)');
    }
    g.strokeStyle = 'rgba(160,100,255,.35)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      g.beginPath(); let x = Math.random() * 64, y = Math.random() * 64; g.moveTo(x, y);
      for (let s = 0; s < 4; s++) { x += (Math.random() * 2 - 1) * 12; y += (Math.random() * 2 - 1) * 12; g.lineTo(x, y); }
      g.stroke();
    }
    noise(g, 64, 64, 24, 0.4);
    return texFrom(c);
  }

  function floorCryo() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#2c4050');
    for (let x = 0; x < 64; x += 16) for (let y = 0; y < 64; y += 16) {
      R(g, x + 1, y + 1, 14, 14, '#3e586b');
      R(g, x + 1, y + 1, 14, 1, '#6f8fa4');
      R(g, x + 1, y + 14, 14, 1, '#1d2c37');
    }
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, r = 2 + Math.random() * 8;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(180,235,255,.4)'); grd.addColorStop(1, 'rgba(120,190,230,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }
    noise(g, 64, 64, 24, 0.35);
    return texFrom(c);
  }

  /* ---------------- CEILINGS ---------------- */
  function ceilTech() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#22262b');
    R(g, 8, 8, 48, 48, '#2a2f35');
    R(g, 8, 8, 48, 2, '#3a4149');
    R(g, 8, 54, 48, 2, '#171b1f');
    R(g, 26, 26, 12, 12, '#3a4149');
    R(g, 28, 28, 8, 8, '#ffe3a0');
    R(g, 29, 29, 6, 6, '#fff6d8');
    for (let i = 0; i < 4; i++) { R(g, 12 + i * 12, 12, 2, 2, '#454d57'); R(g, 12 + i * 12, 50, 2, 2, '#454d57'); }
    noise(g, 64, 64, 16, 0.25);
    return texFrom(c);
  }

  function ceilHell() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#160e10');
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 64, y = Math.random() * 64, r = 3 + Math.random() * 10;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(70,25,25,.5)'); grd.addColorStop(1, 'rgba(20,10,12,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
    }
    cracks(g, 7, 'rgba(150,35,20,.3)');
    noise(g, 64, 64, 20, 0.35);
    return texFrom(c);
  }

  function ceilDark() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#0d0f12');
    noise(g, 64, 64, 18, 0.4);
    return texFrom(c);
  }

  function ceilVoid() {
    const c = cv(64, 64), g = c.getContext('2d');
    R(g, 0, 0, 64, 64, '#08060d');
    for (let i = 0; i < 34; i++) {
      const x = Math.random() * 64, y = Math.random() * 64;
      R(g, x, y, 1, 1, Math.random() < 0.45 ? 'rgba(190,150,255,.6)' : 'rgba(255,255,255,.3)');
    }
    const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grd.addColorStop(0, 'rgba(120,70,220,.28)'); grd.addColorStop(1, 'rgba(20,10,40,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(32, 32, 30, 0, U.TAU); g.fill();
    noise(g, 64, 64, 16, 0.35);
    return texFrom(c);
  }

  const Assets = {
    wallTex: [null],
    floorTex: [null],
    ceilTex: [null],
    ready: false,
    texFrom, cv, R, noise, cracks,

    init() {
      if (this.ready) return;
      this.wallTex = [null,
        wallTech(),        // 1
        wallTechLight(),   // 2
        wallMetal(),       // 3
        wallHellBrick(),   // 4
        wallFlesh(),       // 5
        wallStone(),       // 6
        wallHazard(),      // 7
        wallSkull(),       // 8
        wallGate(),        // 9
        wallVoid(),        // 10
        wallIce(),         // 11
        wallBone()         // 12
      ];
      this.floorTex = [null,
        floorTech(),  // 1
        floorGrate(), // 2
        floorHell(),  // 3
        floorNukage(),// 4
        floorLava(),  // 5
        floorRust(),  // 6
        floorVoid(),  // 7
        floorCryo()   // 8
      ];
      this.ceilTex = [null,
        ceilTech(), // 1
        ceilHell(), // 2
        ceilDark(), // 3
        ceilVoid()  // 4
      ];
      this.ready = true;
    }
  };

  root.Assets = Assets;
})(typeof window !== 'undefined' ? window : globalThis);
