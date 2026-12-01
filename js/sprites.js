(function (root) {
  'use strict';
  const U = root.Util, A = root.Assets;
  const R = A.R, cv = A.cv;

  function whiteVersion(canvas) {
    const c = cv(canvas.width, canvas.height), g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(canvas, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function glowCircle(g, x, y, r, c1, c2) {
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, c1);
    grd.addColorStop(0.55, c2);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.beginPath(); g.arc(x, y, r, 0, U.TAU); g.fill();
  }

  /* ============ ZOMBIE MARINE ============ */
  function drawZombie(g, f) {
    const bob = f === 1 ? 1 : 0;
    // legs
    R(g, 16, 46 + bob, 7, 16, '#3c452c');
    R(g, 25, 46 - bob, 7, 16, '#333c26');
    R(g, 15, 60, 9, 4, '#181b15');
    R(g, 24, 60, 9, 4, '#181b15');
    R(g, 16, 46 + bob, 7, 2, '#55603a');
    // torso
    R(g, 13, 26, 22, 22, '#4f5a38');
    R(g, 15, 28, 18, 16, '#68754a');
    R(g, 17, 31, 14, 3, '#7e8c58');
    R(g, 13, 26, 22, 2, '#808f5c');
    R(g, 13, 44, 22, 4, '#2a2b22');
    R(g, 22, 44, 4, 4, '#c2a24c');
    // arms
    R(g, 8, 28, 6, 17, '#485233');
    R(g, 34, 28, 6, 17, '#485233');
    R(g, 8, 43, 6, 5, '#b98b6a');
    // head
    R(g, 18, 13, 13, 14, '#b98b6a');
    R(g, 18, 13, 13, 3, '#8c654c');
    R(g, 17, 9, 15, 7, '#3a472c');
    R(g, 18, 9, 13, 2, '#55663f');
    R(g, 20, 18, 3, 2, '#ff3b1e');
    R(g, 27, 18, 3, 2, '#ff3b1e');
    R(g, 22, 24, 6, 2, '#3a1d16');
    R(g, 19, 26, 12, 1, '#2a1a14');
    // weapon
    if (f === 2) {
      R(g, 32, 32, 14, 4, '#23262a');
      R(g, 33, 31, 3, 2, '#4a515a');
      R(g, 44, 31, 5, 6, '#3a3f45');
      R(g, 46, 32, 5, 4, '#ffd27a');
      R(g, 48, 33, 2, 2, '#fff6d8');
      R(g, 10, 29, 6, 4, '#b98b6a');
    } else {
      R(g, 33, 35, 4, 15, '#23262a');
      R(g, 36, 47, 6, 3, '#3a3f45');
      R(g, 34, 40, 3, 2, '#4a515a');
    }
  }

  /* ============ IMP ============ */
  function drawImp(g, f) {
    const bob = f === 1 ? 1 : 0;
    // legs (digitigrade)
    R(g, 15, 44, 8, 12, '#7a3f2a');
    R(g, 25, 44, 8, 12, '#6b3624');
    R(g, 12, 55, 10, 5, '#5a2c1e');
    R(g, 26, 55, 10, 5, '#4e2519');
    R(g, 15, 44 + bob, 8, 3, '#9a5236');
    // torso
    R(g, 13, 24, 22, 22, '#8a4a30');
    R(g, 16, 27, 16, 14, '#a55c3b');
    R(g, 18, 30, 12, 3, '#c0744c');
    R(g, 13, 43, 22, 3, '#5c2d1e');
    // spikes
    R(g, 11, 26, 4, 3, '#d8c9a8');
    R(g, 33, 26, 4, 3, '#d8c9a8');
    R(g, 12, 33, 3, 2, '#d8c9a8');
    R(g, 33, 33, 3, 2, '#d8c9a8');
    // arms
    R(g, 7, 27, 7, 16, '#7a3f2a');
    R(g, 34, 27, 7, 16, '#7a3f2a');
    R(g, 7, 42, 7, 5, '#b06a45');
    R(g, 34, 42, 7, 5, '#b06a45');
    // claws
    R(g, 6, 46, 2, 3, '#e8dcc0'); R(g, 9, 47, 2, 3, '#e8dcc0'); R(g, 12, 46, 2, 3, '#e8dcc0');
    // head
    R(g, 17, 12, 15, 13, '#96502f');
    R(g, 19, 9, 11, 4, '#7a3f2a');
    // horns
    R(g, 14, 6, 4, 8, '#d8c9a8');
    R(g, 31, 6, 4, 8, '#d8c9a8');
    R(g, 12, 4, 4, 4, '#e8dcc0');
    R(g, 33, 4, 4, 4, '#e8dcc0');
    // eyes
    R(g, 20, 16, 4, 3, '#ff7a1e');
    R(g, 26, 16, 4, 3, '#ff7a1e');
    R(g, 21, 17, 2, 1, '#ffe6a0');
    R(g, 27, 17, 2, 1, '#ffe6a0');
    // mouth / teeth
    R(g, 21, 21, 8, 2, '#3a1410');
    R(g, 22, 21, 1, 2, '#e8dcc0'); R(g, 25, 21, 1, 2, '#e8dcc0'); R(g, 28, 21, 1, 2, '#e8dcc0');
    // fireball hand
    if (f === 2) {
      glowCircle(g, 41, 32, 11, 'rgba(255,240,170,.95)', 'rgba(255,90,20,.55)');
      R(g, 38, 29, 6, 6, '#ffcf5a');
      R(g, 40, 31, 3, 3, '#fff6d8');
      R(g, 34, 38, 7, 4, '#b06a45');
    }
  }

  /* ============ PINKY ============ */
  function drawPinky(g, f) {
    const bob = f === 1 ? 1 : 0;
    // legs
    R(g, 14, 40, 8, 12, '#a34a54');
    R(g, 42, 40, 8, 12, '#93424c');
    R(g, 10, 49, 10, 5, '#7d333c');
    R(g, 44, 49, 10, 5, '#7d333c');
    // body
    R(g, 12, 22 + bob, 40, 22, '#b75561');
    R(g, 16, 24 + bob, 32, 14, '#c96a73');
    R(g, 12, 22 + bob, 40, 3, '#d67f86');
    // back spikes
    R(g, 18, 17 + bob, 4, 6, '#e0c9a8');
    R(g, 28, 15 + bob, 4, 8, '#e0c9a8');
    R(g, 38, 18 + bob, 4, 5, '#e0c9a8');
    // head
    R(g, 40, 20 + bob, 18, 18, '#c05e68');
    R(g, 42, 22 + bob, 14, 4, '#d67f86');
    // horns
    R(g, 44, 15 + bob, 4, 7, '#e8dcc0');
    R(g, 52, 15 + bob, 4, 7, '#e8dcc0');
    // eyes
    R(g, 46, 26 + bob, 4, 3, '#ffe14a');
    R(g, 53, 26 + bob, 3, 3, '#ffe14a');
    // mouth
    if (f === 2) {
      R(g, 44, 32 + bob, 16, 8, '#4a1014');
      R(g, 45, 33 + bob, 14, 2, '#e8dcc0');
      R(g, 45, 38 + bob, 14, 2, '#e8dcc0');
      R(g, 46, 34 + bob, 2, 4, '#e8dcc0'); R(g, 50, 34 + bob, 2, 4, '#e8dcc0'); R(g, 54, 34 + bob, 2, 4, '#e8dcc0');
    } else {
      R(g, 46, 33 + bob, 12, 3, '#4a1014');
      R(g, 47, 33 + bob, 1, 3, '#e8dcc0'); R(g, 50, 33 + bob, 1, 3, '#e8dcc0'); R(g, 53, 33 + bob, 1, 3, '#e8dcc0'); R(g, 56, 33 + bob, 1, 3, '#e8dcc0');
    }
    // tail
    R(g, 8, 26 + bob, 5, 3, '#a34a54');
    R(g, 5, 23 + bob, 4, 4, '#b75561');
  }

  /* ============ CACODEMON ============ */
  function drawCaco(g, f) {
    const bob = f === 1 ? 2 : 0;
    // spikes
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * U.TAU;
      R(g, 32 + Math.cos(a) * 24 - 2, 30 + Math.sin(a) * 22 - 2 + bob, 4, 4, '#e8dcc0');
    }
    // body
    glowCircle(g, 32, 30 + bob, 28, 'rgba(190,60,50,.35)', 'rgba(120,20,20,0)');
    R(g, 12, 12 + bob, 40, 38, '#8f2f2c');
    R(g, 15, 15 + bob, 34, 30, '#a83c37');
    R(g, 18, 18 + bob, 28, 12, '#bd4c45');
    // eye
    R(g, 24, 22 + bob, 17, 12, '#e8e0c8');
    R(g, 27, 24 + bob, 11, 8, '#3f8a3a');
    R(g, 31, 26 + bob, 4, 4, '#0c0c0c');
    R(g, 32, 27 + bob, 2, 2, '#ffffff');
    // brow
    R(g, 22, 20 + bob, 21, 3, '#6d1f1d');
    // mouth
    if (f === 2) {
      R(g, 20, 38 + bob, 25, 9, '#3a0c0c');
      R(g, 21, 39 + bob, 23, 2, '#e8dcc0');
      R(g, 21, 44 + bob, 23, 2, '#e8dcc0');
      R(g, 25, 41 + bob, 2, 3, '#e8dcc0'); R(g, 31, 41 + bob, 2, 3, '#e8dcc0'); R(g, 37, 41 + bob, 2, 3, '#e8dcc0');
      glowCircle(g, 32, 42 + bob, 9, 'rgba(120,255,140,.5)', 'rgba(30,120,40,0)');
    } else {
      R(g, 23, 40 + bob, 19, 3, '#3a0c0c');
      R(g, 25, 40 + bob, 1, 3, '#e8dcc0'); R(g, 29, 40 + bob, 1, 3, '#e8dcc0'); R(g, 33, 40 + bob, 1, 3, '#e8dcc0'); R(g, 37, 40 + bob, 1, 3, '#e8dcc0'); R(g, 40, 40 + bob, 1, 3, '#e8dcc0');
    }
  }

  /* ============ LOST SOUL ============ */
  function drawLost(g, f) {
    const fl = f === 1 ? 2 : 0;
    // flames
    glowCircle(g, 24, 26, 22, 'rgba(255,170,40,.5)', 'rgba(180,40,0,0)');
    R(g, 12, 18 + fl, 5, 14, '#ff7a1e');
    R(g, 30, 14 + fl, 5, 18, '#ff9a2e');
    R(g, 18, 8 + fl, 4, 10, '#ffb347');
    R(g, 27, 9 - fl, 4, 9, '#ff6a1e');
    R(g, 9, 26, 4, 8, '#d8480e');
    R(g, 36, 24, 4, 9, '#d8480e');
    // skull
    R(g, 16, 16, 17, 15, '#ded6c2');
    R(g, 18, 31, 13, 7, '#c9c0aa');
    R(g, 19, 20, 5, 5, '#1a1414');
    R(g, 26, 20, 5, 5, '#1a1414');
    R(g, 20, 21, 2, 2, '#ff5a1e');
    R(g, 27, 21, 2, 2, '#ff5a1e');
    R(g, 22, 28, 6, 3, '#1a1414');
    R(g, 19, 33, 2, 5, '#b0a690'); R(g, 23, 33, 2, 5, '#b0a690'); R(g, 27, 33, 2, 5, '#b0a690'); R(g, 31, 33, 2, 5, '#b0a690');
    // horns
    R(g, 13, 12, 4, 7, '#b8ae98');
    R(g, 33, 12, 4, 7, '#b8ae98');
  }

  /* ============ BARON ============ */
  function drawBaron(g, f) {
    const bob = f === 1 ? 1 : 0;
    // hooves / legs
    R(g, 20, 58, 10, 16, '#8a6a4a');
    R(g, 36, 58, 10, 16, '#7a5c40');
    R(g, 17, 71, 14, 6, '#3a2a1e');
    R(g, 35, 71, 14, 6, '#3a2a1e');
    // torso
    R(g, 16, 30, 34, 30, '#9a7a52');
    R(g, 20, 34, 26, 20, '#b08a5c');
    R(g, 16, 30, 34, 3, '#c09a68');
    // armor
    R(g, 19, 36, 28, 10, '#3f5c38');
    R(g, 22, 38, 22, 3, '#5d7a4a');
    R(g, 30, 40, 6, 6, '#c2a24c');
    // shoulders
    R(g, 10, 30, 10, 14, '#6b4c34');
    R(g, 46, 30, 10, 14, '#6b4c34');
    // arms
    R(g, 8, 40, 8, 20, '#8a6a4a');
    R(g, 50, 40, 8, 20, '#8a6a4a');
    R(g, 7, 58, 10, 6, '#b08a5c');
    R(g, 49, 58, 10, 6, '#b08a5c');
    // claws
    R(g, 7, 62, 2, 4, '#e8dcc0'); R(g, 11, 63, 2, 4, '#e8dcc0'); R(g, 15, 62, 2, 4, '#e8dcc0');
    // head
    R(g, 26, 14, 18, 16, '#a07a50');
    R(g, 29, 10, 12, 6, '#8a6a4a');
    // horns
    R(g, 18, 4, 7, 14, '#d8c9a8');
    R(g, 45, 4, 7, 14, '#d8c9a8');
    R(g, 14, 2, 7, 6, '#e8dcc0');
    R(g, 49, 2, 7, 6, '#e8dcc0');
    // eyes
    R(g, 29, 19, 5, 3, '#ff2a10');
    R(g, 37, 19, 5, 3, '#ff2a10');
    // mouth
    R(g, 30, 26, 11, 3, '#2a1410');
    R(g, 31, 26, 1, 3, '#e8dcc0'); R(g, 35, 26, 1, 3, '#e8dcc0'); R(g, 39, 26, 1, 3, '#e8dcc0');
    if (f === 2) {
      glowCircle(g, 54, 36, 12, 'rgba(150,255,120,.95)', 'rgba(40,160,40,.5)');
      R(g, 50, 32, 8, 8, '#b6ff7a');
      R(g, 52, 34, 4, 4, '#f0ffe0');
    }
  }

  /* ============ BOSS: RIFT LORD ============ */
  function drawBoss(g, f) {
    const bob = f === 1 ? 2 : 0;
    // legs
    R(g, 24, 66, 16, 24, '#5c2a24');
    R(g, 56, 66, 16, 24, '#4e221e');
    R(g, 18, 86, 22, 8, '#2a1614');
    R(g, 54, 86, 22, 8, '#2a1614');
    // torso
    R(g, 22, 34 + bob, 52, 36, '#6d3028');
    R(g, 28, 38 + bob, 40, 26, '#8a3a2e');
    R(g, 22, 34 + bob, 52, 4, '#a84a38');
    // metal chest armor
    R(g, 26, 44 + bob, 44, 12, '#3a3f46');
    R(g, 30, 46 + bob, 36, 3, '#5d6672');
    R(g, 44, 48 + bob, 8, 6, '#c2a24c');
    // shoulders
    R(g, 10, 32 + bob, 16, 20, '#33383e');
    R(g, 70, 32 + bob, 16, 20, '#33383e');
    R(g, 8, 28 + bob, 12, 8, '#4a515a');
    R(g, 76, 28 + bob, 12, 8, '#4a515a');
    // left arm + claws
    R(g, 12, 50 + bob, 12, 26, '#5c2a24');
    R(g, 8, 74 + bob, 18, 8, '#7a3a2e');
    R(g, 6, 80 + bob, 3, 8, '#e8dcc0'); R(g, 12, 81 + bob, 3, 8, '#e8dcc0'); R(g, 18, 80 + bob, 3, 8, '#e8dcc0'); R(g, 23, 81 + bob, 3, 8, '#e8dcc0');
    // right arm cannon
    R(g, 70, 50 + bob, 14, 20, '#3a3f46');
    R(g, 74, 68 + bob, 18, 10, '#23272c');
    R(g, 78, 70 + bob, 14, 6, '#4a515a');
    R(g, 90, 71 + bob, 4, 4, '#ff5a1e');
    // head
    R(g, 38, 14 + bob, 22, 20, '#7a3428');
    R(g, 42, 18 + bob, 14, 12, '#9a4434');
    // horns
    R(g, 28, 4 + bob, 9, 18, '#d8c9a8');
    R(g, 61, 4 + bob, 9, 18, '#d8c9a8');
    R(g, 22, 0 + bob, 9, 8, '#e8dcc0');
    R(g, 67, 0 + bob, 9, 8, '#e8dcc0');
    // eyes
    R(g, 42, 20 + bob, 6, 4, '#ff2a10');
    R(g, 52, 20 + bob, 6, 4, '#ff2a10');
    R(g, 43, 21 + bob, 2, 2, '#ffd27a');
    R(g, 53, 21 + bob, 2, 2, '#ffd27a');
    // mouth
    R(g, 44, 28 + bob, 11, 4, '#2a0e0a');
    R(g, 45, 28 + bob, 1, 4, '#e8dcc0'); R(g, 49, 28 + bob, 1, 4, '#e8dcc0'); R(g, 53, 28 + bob, 1, 4, '#e8dcc0');
    // rocket glow
    if (f === 2) {
      glowCircle(g, 94, 73 + bob, 14, 'rgba(255,190,80,.95)', 'rgba(200,40,0,.55)');
      R(g, 90, 69 + bob, 8, 8, '#ffcf5a');
      R(g, 92, 71 + bob, 4, 4, '#fff6d8');
    }
  }

  /* ============ SENTINEL UAC ============ */
  function drawSentinel(g, f) {
    const bob = f === 1 ? 1 : 0;
    // legs
    R(g, 16, 45 + bob, 7, 16, '#232c36');
    R(g, 25, 45 - bob, 7, 16, '#1c242d');
    R(g, 14, 60, 10, 4, '#101418');
    R(g, 24, 60, 10, 4, '#101418');
    R(g, 16, 45 + bob, 7, 2, '#3b4a58');
    // torso armor
    R(g, 13, 25, 22, 21, '#2a333d');
    R(g, 15, 27, 18, 15, '#364250');
    R(g, 13, 25, 22, 2, '#4c5b69');
    R(g, 17, 31, 14, 3, '#57b6ff');
    R(g, 22, 30, 4, 5, '#c8f0ff');
    R(g, 13, 43, 22, 4, '#171d24');
    R(g, 21, 43, 6, 4, '#c2a24c');
    // shoulders
    R(g, 8, 27, 7, 12, '#1c242d');
    R(g, 34, 27, 7, 12, '#1c242d');
    // arms
    R(g, 9, 38, 6, 13, '#232c36');
    R(g, 34, 38, 6, 13, '#232c36');
    // helmet
    R(g, 17, 11, 15, 14, '#333d49');
    R(g, 16, 9, 17, 5, '#242d37');
    R(g, 19, 16, 11, 4, '#0b1a22');
    R(g, 20, 17, 9, 2, '#57e0ff');
    R(g, 21, 17, 3, 1, '#e8ffff');
    R(g, 20, 24, 9, 2, '#171d24');
    // rifle
    if (f === 2) {
      R(g, 32, 33, 15, 4, '#20262c');
      R(g, 45, 32, 6, 6, '#3a444e');
      R(g, 50, 33, 5, 4, '#ffcf5a');
      R(g, 52, 34, 3, 2, '#fff6d8');
      R(g, 9, 30, 6, 4, '#4b5a68');
    } else {
      R(g, 32, 37, 14, 4, '#20262c');
      R(g, 45, 36, 5, 6, '#3a444e');
      R(g, 31, 42, 5, 4, '#4b5a68');
    }
    // UAC stripe
    R(g, 15, 36, 3, 7, '#b63326');
  }

  /* ============ WRAITH ============ */
  function drawWraith(g, f) {
    const bob = f === 1 ? 2 : 0;
    // aura
    glowCircle(g, 24, 32 + bob, 24, 'rgba(150,110,255,.35)', 'rgba(50,20,110,0)');
    // tattered robe
    R(g, 15, 34 + bob, 18, 22, '#241a3d');
    R(g, 12, 46 + bob, 7, 13, '#1b1230');
    R(g, 29, 44 + bob, 7, 15, '#1b1230');
    R(g, 18, 52 + bob, 5, 9, '#150e27');
    R(g, 25, 54 + bob, 5, 8, '#150e27');
    R(g, 15, 34 + bob, 18, 3, '#3d2a66');
    // torso hint
    R(g, 18, 30 + bob, 12, 8, '#35235c');
    // hood
    R(g, 16, 14 + bob, 16, 17, '#1c1333');
    R(g, 14, 18 + bob, 4, 13, '#2a1b4a');
    R(g, 30, 18 + bob, 4, 13, '#2a1b4a');
    R(g, 19, 18 + bob, 10, 10, '#080510');
    R(g, 20, 21 + bob, 3, 3, '#a8ff9a');
    R(g, 26, 21 + bob, 3, 3, '#a8ff9a');
    R(g, 21, 22 + bob, 1, 1, '#eaffd8');
    R(g, 27, 22 + bob, 1, 1, '#eaffd8');
    // claw arms
    R(g, 8, 34 + bob, 6, 14, '#2a1b4a');
    R(g, 34, 34 + bob, 6, 14, '#2a1b4a');
    R(g, 6, 46 + bob, 2, 5, '#c8b8ff'); R(g, 10, 47 + bob, 2, 5, '#c8b8ff');
    R(g, 36, 47 + bob, 2, 5, '#c8b8ff'); R(g, 40, 46 + bob, 2, 5, '#c8b8ff');
    if (f === 2) {
      glowCircle(g, 40, 38 + bob, 12, 'rgba(190,150,255,.95)', 'rgba(80,40,180,.4)');
      R(g, 37, 35 + bob, 7, 7, '#b788ff');
      R(g, 39, 37 + bob, 3, 3, '#f0e2ff');
    }
  }

  /* ============ BRUTE ============ */
  function drawBrute(g, f) {
    const bob = f === 1 ? 2 : 0;
    // legs
    R(g, 18, 62, 14, 20, '#6a3a2c');
    R(g, 42, 62, 14, 20, '#5c3024');
    R(g, 13, 79, 20, 7, '#2a1712');
    R(g, 42, 79, 20, 7, '#2a1712');
    R(g, 18, 62 + bob, 14, 3, '#8a4a36');
    // massive torso
    R(g, 14, 26 + bob, 44, 38, '#7a3f2e');
    R(g, 19, 30 + bob, 34, 28, '#94503a');
    R(g, 22, 34 + bob, 28, 5, '#a86248');
    // welded armor plates
    R(g, 20, 42 + bob, 32, 12, '#3a4148');
    R(g, 23, 44 + bob, 26, 3, '#5d6672');
    R(g, 32, 46 + bob, 8, 5, '#c2a24c');
    // shoulder plates
    R(g, 6, 28 + bob, 12, 17, '#333a42');
    R(g, 54, 28 + bob, 12, 17, '#333a42');
    R(g, 5, 24 + bob, 12, 7, '#4a535c');
    R(g, 55, 24 + bob, 12, 7, '#4a535c');
    // arms
    R(g, 7, 45 + bob, 12, 20, '#6a3a2c');
    R(g, 53, 45 + bob, 12, 20, '#6a3a2c');
    if (f === 2) {
      R(g, 2, 61 + bob, 19, 16, '#9a543c');
      R(g, 51, 61 + bob, 19, 16, '#9a543c');
      R(g, 2, 61 + bob, 19, 3, '#b86a4e');
      R(g, 51, 61 + bob, 19, 3, '#b86a4e');
      R(g, 4, 74 + bob, 4, 7, '#e8dcc0'); R(g, 11, 75 + bob, 4, 7, '#e8dcc0'); R(g, 17, 74 + bob, 4, 7, '#e8dcc0');
      R(g, 52, 74 + bob, 4, 7, '#e8dcc0'); R(g, 58, 75 + bob, 4, 7, '#e8dcc0'); R(g, 65, 74 + bob, 4, 7, '#e8dcc0');
    } else {
      R(g, 2, 62 + bob, 15, 13, '#8a4a36');
      R(g, 55, 62 + bob, 15, 13, '#8a4a36');
    }
    // small head
    R(g, 29, 10 + bob, 16, 15, '#7a3f2e');
    R(g, 27, 8 + bob, 20, 5, '#5c3024');
    R(g, 29, 22 + bob, 16, 5, '#4a281e');
    R(g, 32, 16 + bob, 4, 3, '#ff6a2a');
    R(g, 39, 16 + bob, 4, 3, '#ff6a2a');
    R(g, 33, 22 + bob, 9, 2, '#1a0d0a');
    R(g, 34, 22 + bob, 1, 4, '#e8dcc0'); R(g, 38, 22 + bob, 1, 4, '#e8dcc0');
    // stitches
    R(g, 20, 56 + bob, 12, 1, '#3a1d16');
    for (let i = 0; i < 4; i++) R(g, 21 + i * 3, 55 + bob, 1, 3, '#e8dcc0');
  }

  /* ============ SEER ============ */
  function drawSeer(g, f) {
    const bob = f === 1 ? 2 : 0;
    glowCircle(g, 32, 34 + bob, 28, 'rgba(170,80,255,.35)', 'rgba(60,10,90,0)');
    // tentacles
    for (let i = 0; i < 5; i++) {
      const x = 18 + i * 7;
      R(g, x, 48 + bob, 5, 14 + (i % 2) * 5, '#2a1440');
      R(g, x + 1, 60 + bob + (i % 2) * 5, 3, 8, '#4a2470');
      R(g, x + 1, 67 + bob + (i % 2) * 5, 2, 3, '#d8b8ff');
    }
    // orb body
    R(g, 14, 18 + bob, 36, 32, '#2a1440');
    R(g, 18, 22 + bob, 28, 24, '#46246a');
    R(g, 20, 24 + bob, 24, 8, '#6a3a96');
    // central eye
    R(g, 23, 28 + bob, 18, 13, '#e8e0f4');
    R(g, 26, 30 + bob, 12, 9, '#7aff9a');
    R(g, 29, 32 + bob, 6, 5, '#0a1208');
    R(g, 31, 33 + bob, 2, 2, '#ffffff');
    // brow / runes
    R(g, 22, 26 + bob, 20, 2, '#1a0c28');
    R(g, 15, 38 + bob, 5, 2, '#b788ff');
    R(g, 44, 38 + bob, 5, 2, '#b788ff');
    if (f === 2) {
      glowCircle(g, 32, 34 + bob, 18, 'rgba(180,255,190,.7)', 'rgba(40,180,90,0)');
      R(g, 28, 30 + bob, 8, 8, '#d8ffe0');
      R(g, 30, 32 + bob, 4, 4, '#ffffff');
    }
  }

  /* ============ BOSS: AVATAR OF THE RIFT ============ */
  function drawAvatar(g, f) {
    const bob = f === 1 ? 3 : 0;
    // legs
    R(g, 26, 76, 20, 28, '#3a2248');
    R(g, 66, 76, 20, 28, '#2e1a3a');
    R(g, 18, 99, 28, 9, '#160c1e');
    R(g, 64, 99, 28, 9, '#160c1e');
    // torso
    R(g, 24, 38 + bob, 64, 44, '#3a2248');
    R(g, 32, 44 + bob, 48, 32, '#4c2c60');
    R(g, 24, 38 + bob, 64, 4, '#6a3a86');
    // void core
    glowCircle(g, 56, 58 + bob, 26, 'rgba(130,255,150,.55)', 'rgba(120,40,220,.25)');
    R(g, 44, 48 + bob, 24, 22, '#1a0e28');
    R(g, 48, 52 + bob, 16, 14, '#57d16b');
    R(g, 52, 55 + bob, 8, 8, '#e8ffe0');
    // armor ribs
    for (let i = 0; i < 4; i++) {
      R(g, 30 + i * 15, 40 + bob, 4, 38, '#2a1836');
      R(g, 31 + i * 15, 42 + bob, 2, 9, '#7a4aa0');
    }
    // shoulders
    R(g, 8, 36 + bob, 20, 24, '#241430');
    R(g, 84, 36 + bob, 20, 24, '#241430');
    R(g, 6, 30 + bob, 16, 10, '#3a2248');
    R(g, 90, 30 + bob, 16, 10, '#3a2248');
    // left arm + claws
    R(g, 10, 58 + bob, 14, 30, '#3a2248');
    R(g, 4, 85 + bob, 22, 10, '#4c2c60');
    R(g, 2, 92 + bob, 4, 10, '#d8b8ff'); R(g, 10, 93 + bob, 4, 10, '#d8b8ff'); R(g, 18, 92 + bob, 4, 10, '#d8b8ff'); R(g, 24, 93 + bob, 4, 10, '#d8b8ff');
    // right arm + void cannon
    R(g, 88, 58 + bob, 16, 24, '#241430');
    R(g, 92, 78 + bob, 20, 12, '#1a0e28');
    R(g, 96, 80 + bob, 16, 8, '#57d16b');
    R(g, 106, 81 + bob, 5, 6, '#e8ffe0');
    // head
    R(g, 42, 14 + bob, 28, 24, '#3a2248');
    R(g, 47, 18 + bob, 18, 15, '#4c2c60');
    // four horns
    R(g, 30, 4 + bob, 10, 22, '#d8b8ff');
    R(g, 72, 4 + bob, 10, 22, '#d8b8ff');
    R(g, 24, 0 + bob, 8, 10, '#f0e2ff');
    R(g, 80, 0 + bob, 8, 10, '#f0e2ff');
    R(g, 40, 8 + bob, 6, 12, '#a87ad0');
    R(g, 66, 8 + bob, 6, 12, '#a87ad0');
    // eyes
    R(g, 46, 22 + bob, 7, 4, '#a8ff9a');
    R(g, 59, 22 + bob, 7, 4, '#a8ff9a');
    R(g, 48, 23 + bob, 2, 2, '#ffffff');
    R(g, 61, 23 + bob, 2, 2, '#ffffff');
    R(g, 54, 19 + bob, 4, 3, '#ff6a2a');
    // mouth
    R(g, 48, 32 + bob, 16, 4, '#160a1e');
    R(g, 49, 32 + bob, 2, 5, '#d8b8ff'); R(g, 54, 32 + bob, 2, 5, '#d8b8ff'); R(g, 59, 32 + bob, 2, 5, '#d8b8ff');
    // core blast
    if (f === 2) {
      glowCircle(g, 110, 84 + bob, 16, 'rgba(190,255,200,.95)', 'rgba(80,220,120,.5)');
      R(g, 104, 78 + bob, 10, 10, '#b8ffc0');
      R(g, 107, 81 + bob, 4, 4, '#ffffff');
    }
  }

  const DRAW = {
    zombie: { fn: drawZombie, w: 48, h: 64 },
    imp: { fn: drawImp, w: 48, h: 64 },
    pinky: { fn: drawPinky, w: 64, h: 56 },
    caco: { fn: drawCaco, w: 64, h: 64 },
    lost: { fn: drawLost, w: 48, h: 48 },
    baron: { fn: drawBaron, w: 64, h: 80 },
    sentinel: { fn: drawSentinel, w: 48, h: 64 },
    wraith: { fn: drawWraith, w: 48, h: 64 },
    brute: { fn: drawBrute, w: 72, h: 88 },
    seer: { fn: drawSeer, w: 64, h: 72 },
    avatar: { fn: drawAvatar, w: 112, h: 112 },
    boss: { fn: drawBoss, w: 96, h: 96 }
  };

  function goreTex(color) {
    const c = cv(48, 20), g = c.getContext('2d');
    g.fillStyle = 'rgba(60,6,6,.85)';
    g.beginPath(); g.ellipse(24, 14, 20, 6, 0, 0, U.TAU); g.fill();
    g.fillStyle = color;
    g.beginPath(); g.ellipse(24, 12, 12, 4, 0, 0, U.TAU); g.fill();
    g.fillStyle = '#d8c9a8';
    R(g, 10, 12, 7, 2, '#d8c9a8'); R(g, 30, 10, 6, 2, '#d8c9a8');
    R(g, 20, 8, 3, 3, '#e8dcc0');
    g.fillStyle = 'rgba(120,10,8,.5)';
    for (let i = 0; i < 6; i++) g.fillRect(4 + Math.random() * 40, 10 + Math.random() * 7, 2 + Math.random() * 5, 1 + Math.random() * 2);
    return A.texFrom(c);
  }

  /* ============ ITEM SPRITES ============ */
  function itemCanvas(kind) {
    const c = cv(32, 32), g = c.getContext('2d');
    switch (kind) {
      case 'stim':
        R(g, 8, 10, 16, 16, '#e8e8e0'); R(g, 8, 10, 16, 3, '#ffffff');
        R(g, 14, 13, 4, 10, '#d83020'); R(g, 11, 16, 10, 4, '#d83020');
        R(g, 8, 24, 16, 2, '#a8a8a0');
        break;
      case 'medkit':
        R(g, 4, 8, 24, 20, '#dcdcd2'); R(g, 4, 8, 24, 3, '#ffffff');
        R(g, 14, 12, 4, 12, '#c82818'); R(g, 10, 16, 12, 4, '#c82818');
        R(g, 4, 26, 24, 2, '#9a9a92');
        R(g, 20, 11, 6, 3, '#b03020');
        break;
      case 'armor':
        R(g, 8, 6, 16, 22, '#3f8a4a'); R(g, 10, 8, 12, 16, '#58a862');
        R(g, 12, 10, 8, 8, '#78c882');
        R(g, 8, 6, 16, 3, '#8fe098'); R(g, 13, 24, 6, 4, '#2a5c32');
        break;
      case 'bullets':
        R(g, 5, 12, 22, 14, '#5a4326'); R(g, 5, 12, 22, 3, '#7a5c34');
        for (let i = 0; i < 5; i++) { R(g, 8 + i * 4, 16, 2, 7, '#c9a24a'); R(g, 8 + i * 4, 14, 2, 2, '#e8c86a'); }
        R(g, 8, 9, 16, 3, '#3a2c18');
        break;
      case 'shells':
        R(g, 5, 12, 22, 13, '#6a2a20'); R(g, 5, 12, 22, 3, '#8a3a2a');
        for (let i = 0; i < 4; i++) { R(g, 8 + i * 5, 15, 3, 8, '#c0392b'); R(g, 8 + i * 5, 15, 3, 2, '#e8c86a'); }
        break;
      case 'rockets':
        R(g, 4, 13, 24, 12, '#3a4a3a'); R(g, 4, 13, 24, 3, '#5a6a52');
        R(g, 8, 16, 5, 6, '#8a8a80'); R(g, 15, 16, 5, 6, '#8a8a80'); R(g, 22, 16, 5, 6, '#8a8a80');
        R(g, 10, 14, 1, 2, '#c04020'); R(g, 17, 14, 1, 2, '#c04020'); R(g, 24, 14, 1, 2, '#c04020');
        break;
      case 'cells':
        R(g, 7, 8, 18, 20, '#1e3a5c'); R(g, 9, 10, 14, 16, '#2e5a8c');
        R(g, 12, 12, 8, 12, '#57b6ff'); R(g, 14, 14, 4, 8, '#a8e0ff');
        R(g, 7, 8, 18, 2, '#6ac0ff');
        break;
      case 'bfgcell':
        glowCircle(g, 16, 16, 15, 'rgba(140,255,120,.9)', 'rgba(30,180,70,0)');
        R(g, 10, 7, 12, 20, '#1f3a24'); R(g, 12, 9, 8, 16, '#57d16b');
        R(g, 14, 11, 4, 12, '#e8ffe0'); R(g, 10, 7, 12, 2, '#8dff7a');
        break;
      case 'soul':
        glowCircle(g, 16, 16, 15, 'rgba(120,220,255,.9)', 'rgba(40,100,200,0)');
        R(g, 10, 10, 12, 10, '#d8f0ff'); R(g, 12, 20, 8, 5, '#b0d8f0');
        R(g, 12, 13, 3, 3, '#1a2a40'); R(g, 17, 13, 3, 3, '#1a2a40');
        R(g, 14, 19, 4, 2, '#1a2a40');
        break;
      case 'weapon_shotgun':
        R(g, 3, 14, 26, 4, '#3a3f45'); R(g, 3, 12, 26, 2, '#5a636d');
        R(g, 2, 18, 10, 6, '#6b4a2a'); R(g, 12, 17, 6, 4, '#8a5a32');
        R(g, 24, 18, 6, 3, '#2a2e33');
        break;
      case 'weapon_chaingun':
        R(g, 4, 10, 24, 14, '#33383e'); R(g, 6, 12, 8, 10, '#4a515a');
        R(g, 14, 12, 14, 3, '#23272c'); R(g, 14, 17, 14, 3, '#23272c'); R(g, 14, 22, 14, 3, '#23272c');
        R(g, 26, 11, 3, 13, '#5a636d');
        break;
      case 'weapon_rocket':
        R(g, 2, 12, 28, 8, '#3a4a3a'); R(g, 2, 12, 28, 2, '#5a6a52');
        R(g, 4, 20, 6, 5, '#2a352a'); R(g, 14, 20, 6, 5, '#2a352a');
        R(g, 24, 14, 5, 4, '#8a8a80');
        break;
      case 'weapon_plasma':
        R(g, 3, 12, 26, 9, '#243a4a'); R(g, 3, 12, 26, 2, '#3a5a6a');
        R(g, 10, 14, 12, 5, '#57b6ff'); R(g, 12, 15, 8, 3, '#a8e0ff');
        R(g, 24, 17, 6, 4, '#1a2a35');
        break;
      case 'weapon_railgun':
        R(g, 2, 13, 28, 7, '#2a3440'); R(g, 2, 13, 28, 2, '#4a5a6a');
        R(g, 5, 15, 18, 3, '#57b6ff'); R(g, 8, 16, 12, 1, '#d8f4ff');
        R(g, 22, 11, 7, 11, '#3a4854');
        R(g, 4, 20, 8, 4, '#1a2229'); R(g, 14, 20, 8, 4, '#1a2229');
        break;
      case 'weapon_bfg':
        R(g, 2, 10, 28, 14, '#243a2a'); R(g, 2, 10, 28, 3, '#3a5a42');
        glowCircle(g, 18, 17, 12, 'rgba(140,255,120,.8)', 'rgba(30,120,40,0)');
        R(g, 13, 13, 10, 9, '#57d16b'); R(g, 15, 15, 6, 5, '#c8ffc0');
        break;
      default:
        R(g, 8, 8, 16, 16, '#ff00ff');
    }
    return c;
  }

  function projectileCanvas(kind) {
    let w = 24, h = 24;
    if (kind === 'rocket') { w = 16; h = 28; }
    if (kind === 'bfg') { w = 48; h = 48; }
    const c = cv(w, h), g = c.getContext('2d');
    if (kind === 'fireball') {
      glowCircle(g, 12, 12, 12, 'rgba(255,240,170,1)', 'rgba(255,70,10,.5)');
      R(g, 8, 8, 8, 8, '#ffcf5a'); R(g, 10, 10, 4, 4, '#fff6d8');
    } else if (kind === 'plasma') {
      glowCircle(g, 10, 10, 10, 'rgba(200,250,255,1)', 'rgba(40,140,255,.5)');
      R(g, 7, 7, 6, 6, '#8ad8ff'); R(g, 8, 8, 4, 4, '#ffffff');
    } else if (kind === 'rocket') {
      R(g, 5, 4, 6, 16, '#5a636d'); R(g, 6, 3, 4, 3, '#c0392b');
      R(g, 4, 20, 8, 3, '#3a3f45');
      R(g, 4, 23, 8, 4, '#ff9a2e'); R(g, 6, 25, 4, 3, '#ffd27a');
    } else if (kind === 'bfg') {
      glowCircle(g, 24, 24, 24, 'rgba(220,255,190,1)', 'rgba(30,200,80,.55)');
      R(g, 16, 16, 16, 16, '#7af08a'); R(g, 20, 20, 8, 8, '#e8ffe0');
      g.strokeStyle = 'rgba(180,255,180,.8)'; g.lineWidth = 1;
      for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(24, 24, 8 + i * 3, Math.random() * 6, Math.random() * 6 + 2); g.stroke(); }
    }
    return c;
  }

  const ITEM_TEX = {};

  A.initSprites = function () {
    this.enemyFrames = {};
    for (const key in DRAW) {
      const d = DRAW[key];
      const walk = [], white = [], atk = [];
      for (let f = 0; f < 3; f++) {
        const c = cv(d.w, d.h);
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        d.fn(g, f);
        if (f === 2) atk.push(this.texFrom(c)); else walk.push(this.texFrom(c));
        white.push(this.texFrom(whiteVersion(c)));
      }
      const goreColors = { zombie: '#4a2a24', imp: '#6a2a1c', pinky: '#8a2a34', caco: '#7a1a1a', lost: '#8a3a1a', baron: '#6a3a1c', boss: '#5a1a16', sentinel: '#26313c', wraith: '#3a2458', brute: '#7a3a28', seer: '#43205c', avatar: '#3a1e4a' };
      this.enemyFrames[key] = { walk, attack: atk[0], white, gore: goreTex(goreColors[key] || '#6a2020') };
    }

    const items = ['stim', 'medkit', 'armor', 'bullets', 'shells', 'rockets', 'cells', 'bfgcell', 'soul',
      'weapon_shotgun', 'weapon_chaingun', 'weapon_rocket', 'weapon_plasma', 'weapon_bfg', 'weapon_railgun'];
    this.itemTex = {};
    for (const k of items) this.itemTex[k] = this.texFrom(itemCanvas(k));

    this.projTex = {
      fireball: this.texFrom(projectileCanvas('fireball')),
      plasma: this.texFrom(projectileCanvas('plasma')),
      rocket: this.texFrom(projectileCanvas('rocket')),
      bfg: this.texFrom(projectileCanvas('bfg'))
    };

    // exit portal
    const pc = cv(64, 80), pg = pc.getContext('2d');
    glowCircle(pg, 32, 40, 30, 'rgba(120,255,180,.7)', 'rgba(20,120,80,0)');
    pg.strokeStyle = '#7affb0'; pg.lineWidth = 3;
    pg.beginPath(); pg.ellipse(32, 40, 16, 28, 0, 0, U.TAU); pg.stroke();
    pg.strokeStyle = 'rgba(200,255,220,.8)'; pg.lineWidth = 1;
    pg.beginPath(); pg.ellipse(32, 40, 11, 22, 0, 0, U.TAU); pg.stroke();
    this.exitTex = this.texFrom(pc);

    this.ready = true;
  };

  root.Assets = A;
})(typeof window !== 'undefined' ? window : globalThis);
