(function (root) {
  'use strict';
  const A = root.Assets;
  const cv = A.cv, R = A.R;

  function poly(g, pts, fill, stroke) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
  }

  function hand(g, x, y, w, h) {
    R(g, x, y, w, h, '#8f6048');
    R(g, x + 3, y + 3, w - 6, h - 6, '#b98360');
    R(g, x + 6, y + 2, w - 12, h * 0.28, '#c99674');
    for (let i = 0; i < 3; i++) {
      R(g, x + 5 + i * (w / 3.6), y + h * 0.5, w / 4.6, h * 0.42, '#9c6a4e');
    }
    R(g, x + 2, y + h - 5, w - 4, 5, '#6f4634');
  }

  const WEAPON_ART = {
    pistol() {
      const c = cv(300, 220), g = c.getContext('2d');
      // grip
      poly(g, [[136, 118], [170, 118], [184, 198], [120, 198]], '#23272c', '#121417');
      R(g, 132, 126, 30, 64, '#2e343a');
      // hand around grip
      hand(g, 110, 134, 80, 66);
      R(g, 178, 138, 12, 30, '#a9765a');
      // slide
      R(g, 122, 46, 58, 84, '#3a4148');
      R(g, 122, 46, 58, 5, '#5c6771');
      R(g, 128, 54, 46, 6, '#4a535c');
      R(g, 128, 62, 46, 2, '#2a2f35');
      // serrations
      for (let i = 0; i < 4; i++) R(g, 130 + i * 11, 100, 6, 22, '#2a2f35');
      // trigger guard
      R(g, 138, 122, 26, 4, '#1a1e22');
      R(g, 138, 122, 4, 12, '#1a1e22');
      R(g, 160, 122, 4, 12, '#1a1e22');
      // barrel
      R(g, 134, 22, 34, 30, '#2f353b');
      R(g, 134, 22, 34, 3, '#6a7480');
      R(g, 134, 22, 5, 28, '#3d444b');
      R(g, 140, 13, 22, 11, '#14171a');
      // sights
      R(g, 128, 38, 7, 9, '#4a535c');
      R(g, 168, 38, 7, 9, '#4a535c');
      // side detail
      R(g, 176, 58, 10, 24, '#252a30');
      return { c, muzzle: [150, 12] };
    },

    shotgun() {
      const c = cv(300, 220), g = c.getContext('2d');
      // stock
      poly(g, [[174, 148], [250, 172], [262, 220], [184, 220]], '#6b4a2a', '#2e1f12');
      R(g, 188, 166, 52, 7, '#8a5f36');
      R(g, 194, 182, 46, 6, '#7a522e');
      // receiver
      R(g, 116, 126, 72, 54, '#3a3f45');
      R(g, 116, 126, 72, 5, '#5a636d');
      R(g, 122, 136, 60, 6, '#2a2f35');
      // barrels
      R(g, 121, 26, 27, 112, '#4a515a');
      R(g, 152, 26, 27, 112, '#4a515a');
      R(g, 124, 30, 6, 104, '#6a7480');
      R(g, 155, 30, 6, 104, '#6a7480');
      R(g, 142, 26, 6, 108, '#2a2f35');
      // muzzles
      R(g, 120, 17, 29, 12, '#14171a');
      R(g, 151, 17, 29, 12, '#14171a');
      R(g, 120, 17, 60, 3, '#59636d');
      // rib
      R(g, 119, 24, 63, 4, '#2a2f35');
      // pump
      R(g, 106, 96, 90, 30, '#5a3c24');
      R(g, 106, 96, 90, 4, '#7a5230');
      for (let i = 0; i < 6; i++) R(g, 112 + i * 14, 102, 4, 20, '#3f2817');
      // hands
      hand(g, 88, 102, 40, 36);
      hand(g, 196, 174, 58, 44);
      return { c, muzzle: [150, 18] };
    },

    chaingun() {
      const c = cv(300, 220), g = c.getContext('2d');
      // barrels
      for (let i = 0; i < 3; i++) {
        const x = 117 + i * 23;
        R(g, x, 26, 18, 104, i === 1 ? '#4a515a' : '#3a4148');
        R(g, x + 2, 30, 5, 96, '#6a7480');
        for (let j = 0; j < 4; j++) R(g, x, 42 + j * 24, 18, 4, '#2a2f35');
      }
      R(g, 110, 18, 82, 12, '#0f1114');
      R(g, 110, 18, 82, 3, '#59636d');
      // housing
      poly(g, [[102, 120], [200, 120], [210, 198], [92, 198]], '#33383e', '#16191d');
      R(g, 104, 126, 92, 5, '#4a515a');
      R(g, 112, 134, 74, 22, '#2a2f35');
      R(g, 118, 140, 62, 8, '#3a4148');
      // ammo belt
      R(g, 112, 164, 78, 12, '#6b4a20');
      for (let i = 0; i < 8; i++) R(g, 116 + i * 9, 162, 4, 8, '#c2a24c');
      // hands
      hand(g, 200, 158, 56, 44);
      hand(g, 86, 148, 34, 42);
      return { c, muzzle: [150, 24] };
    },

    rocket() {
      const c = cv(300, 220), g = c.getContext('2d');
      // tube
      R(g, 103, 42, 94, 152, '#3f4a3a');
      R(g, 103, 42, 94, 6, '#5a6a52');
      R(g, 109, 48, 12, 140, '#5a6a52');
      R(g, 180, 48, 11, 140, '#2a3326');
      // muzzle
      R(g, 99, 28, 102, 18, '#2a3326');
      R(g, 111, 26, 78, 9, '#0d0f0b');
      R(g, 99, 28, 102, 3, '#6a7a5e');
      // bands
      R(g, 103, 92, 94, 8, '#2a3326');
      R(g, 103, 148, 94, 8, '#2a3326');
      // warning stripe
      R(g, 110, 118, 80, 6, '#c9a22a');
      // sight
      R(g, 197, 70, 10, 42, '#2a2f35');
      R(g, 188, 64, 26, 6, '#4a515a');
      R(g, 199, 58, 6, 8, '#c2a24c');
      // grip + hand
      R(g, 168, 186, 24, 34, '#2a2f35');
      hand(g, 124, 178, 70, 42);
      return { c, muzzle: [150, 34] };
    },

    plasma() {
      const c = cv(300, 220), g = c.getContext('2d');
      // body
      poly(g, [[102, 70], [198, 70], [206, 192], [94, 192]], '#243440', '#0f181e');
      R(g, 104, 76, 92, 5, '#3a5a6a');
      // coils
      for (let i = 0; i < 5; i++) {
        const y = 84 + i * 20;
        R(g, 112, y, 76, 9, '#1a2a35');
        R(g, 116, y + 1, 68, 7, '#57b6ff');
        R(g, 124, y + 3, 52, 3, '#a8e0ff');
      }
      // barrel
      R(g, 128, 26, 44, 50, '#2f3a44');
      R(g, 132, 30, 8, 40, '#57b6ff');
      R(g, 160, 30, 8, 40, '#57b6ff');
      R(g, 128, 26, 44, 3, '#3d4c58');
      // muzzle
      R(g, 124, 17, 52, 12, '#0b0f13');
      R(g, 132, 20, 36, 5, '#57b6ff');
      // core
      R(g, 132, 148, 36, 22, '#1a2a35');
      R(g, 138, 152, 24, 14, '#57b6ff');
      R(g, 144, 155, 12, 8, '#d8f4ff');
      // hands
      hand(g, 190, 158, 58, 44);
      hand(g, 86, 148, 36, 40);
      return { c, muzzle: [150, 26] };
    },

    bfg() {
      const c = cv(300, 220), g = c.getContext('2d');
      // body
      poly(g, [[94, 66], [206, 66], [214, 194], [86, 194]], '#243a2a', '#0d1710');
      R(g, 96, 72, 108, 5, '#3a5a42');
      // barrel
      R(g, 124, 24, 52, 50, '#2a3a2e');
      R(g, 124, 24, 52, 3, '#3d5a44');
      R(g, 130, 30, 40, 8, '#57d16b');
      // muzzle
      R(g, 120, 15, 60, 12, '#0b120c');
      R(g, 126, 18, 48, 4, '#57d16b');
      // core
      const grd = g.createRadialGradient(150, 128, 3, 150, 128, 38);
      grd.addColorStop(0, '#e8ffe0'); grd.addColorStop(0.45, '#57d16b'); grd.addColorStop(1, 'rgba(30,120,40,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(150, 128, 38, 0, Math.PI * 2); g.fill();
      R(g, 132, 110, 36, 36, '#3a8a4a');
      R(g, 139, 117, 22, 22, '#b8ffb0');
      // vents
      for (let i = 0; i < 4; i++) R(g, 110 + i * 22, 170, 10, 10, '#57d16b');
      // hands
      hand(g, 198, 166, 58, 44);
      hand(g, 82, 156, 36, 40);
      return { c, muzzle: [150, 22] };
    },

    railgun() {
      const c = cv(300, 220), g = c.getContext('2d');
      // long receiver
      poly(g, [[88, 92], [212, 92], [220, 196], [78, 196]], '#26323e', '#0e161e');
      R(g, 90, 98, 120, 4, '#3a5266');
      // twin rails
      R(g, 112, 22, 10, 76, '#4a5f72');
      R(g, 128, 22, 10, 76, '#4a5f72');
      R(g, 114, 26, 4, 68, '#8fc9ff');
      R(g, 130, 26, 4, 68, '#8fc9ff');
      R(g, 112, 22, 10, 3, '#b8e0ff');
      R(g, 128, 22, 10, 3, '#b8e0ff');
      // capacitor coils
      for (let i = 0; i < 4; i++) {
        const y = 42 + i * 15;
        R(g, 106, y, 38, 8, '#1a2a35');
        R(g, 110, y + 1, 30, 6, '#57b6ff');
        R(g, 118, y + 3, 14, 2, '#d8f4ff');
      }
      // muzzle array
      R(g, 104, 12, 42, 12, '#101820');
      R(g, 114, 15, 22, 6, '#57b6ff');
      R(g, 120, 17, 10, 3, '#ffffff');
      // side vents + core
      R(g, 94, 116, 8, 60, '#1a232c');
      R(g, 198, 116, 8, 60, '#1a232c');
      R(g, 124, 132, 42, 26, '#1a2a35');
      R(g, 130, 136, 30, 18, '#57b6ff');
      R(g, 138, 140, 14, 10, '#e8f8ff');
      // hands
      hand(g, 208, 160, 56, 44);
      hand(g, 74, 150, 36, 40);
      return { c, muzzle: [125, 18] };
    }
  };

  function meleeArt() {
    const c = cv(300, 220), g = c.getContext('2d');
    // forearm
    poly(g, [[150, 118], [236, 148], [226, 220], [140, 220]], '#7a4f38', '#2a1a12');
    R(g, 158, 126, 64, 10, '#a9765a');
    // fist
    R(g, 118, 68, 76, 68, '#a9765a');
    R(g, 122, 72, 68, 20, '#c08a68');
    for (let i = 0; i < 4; i++) R(g, 124 + i * 16, 76, 13, 40, '#b98360');
    R(g, 120, 118, 72, 16, '#8f6048');
    // knuckle blade
    poly(g, [[108, 58], [140, 44], [152, 78], [120, 90]], '#59636d', '#1a1e22');
    R(g, 122, 54, 8, 26, '#8a949f');
    // blood
    R(g, 132, 60, 7, 5, '#8a1a10');
    return { canvas: c, muzzle: [148, 60] };
  }

  A.initWeapons = function () {
    this.weaponArt = {};
    for (const k in WEAPON_ART) {
      const a = WEAPON_ART[k]();
      this.weaponArt[k] = { canvas: a.c, muzzle: a.muzzle };
    }
    this.meleeArt = meleeArt();
    this.readyWeapons = true;
  };

  root.Assets = A;
})(typeof window !== 'undefined' ? window : globalThis);
