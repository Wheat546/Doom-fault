(function (root) {
  'use strict';
  const U = root.Util, D = root.GameData, G = root.Game, Audio = root.AudioSys;

  const SAVE_KEY = 'doom_rift_save_v2';
  const SET_KEY = 'doom_rift_settings_v1';
  const UNLOCK_KEY = 'doom_rift_chapter2_v1';

  const Settings = { volume: 0.6, sens: 1, sound: true };

  function readSave() {
    try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function writeSave(data) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
  function chapter2Unlocked() { try { return localStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) { return false; } }
  function unlockChapter2() { try { localStorage.setItem(UNLOCK_KEY, '1'); } catch (e) {} }
  function readSettings() {
    try { const s = localStorage.getItem(SET_KEY); if (s) Object.assign(Settings, JSON.parse(s)); } catch (e) {}
  }
  function writeSettings() {
    try { localStorage.setItem(SET_KEY, JSON.stringify(Settings)); } catch (e) {}
  }

  const UI = {
    currentScreen: 'screen-title',
    returnScreen: 'screen-title',
    upgradesReturn: 'screen-pause',
    helpReturn: 'screen-title',
    settingsReturn: 'screen-pause',
    lastStats: null,
    pendingChapter: 1,

    init() {
      readSettings();
      this.bind();
      G.init(U.$('game'));
      G.onLevelComplete = (stats) => this.showComplete(stats);
      G.onDeath = (stats) => this.showDead(stats);
      G.onSave = () => writeSave(G.getSaveData());
      Audio.setVolume(Settings.volume);
      Audio.setEnabled(Settings.sound);
      G.sensitivity = Settings.sens;
      this.applySettingsUI();
      this.updateContinueButton();
      this.updateChapter2Button();
      this.updateFullscreenButtons();
      this.showTitle();
      window.addEventListener('error', (e) => {
        const f = U.$('fatal'), t = U.$('fatalText');
        if (f && t) { f.classList.remove('hidden'); t.textContent = (e.message || 'Ошибка') + '\n' + (e.filename || '') + ':' + (e.lineno || ''); }
      });
    },

    bind() {
      document.addEventListener('click', (e) => {
        const diff = e.target.closest('[data-diff]');
        if (diff) { Audio.resume(); this.startNewGame(diff.dataset.diff); return; }
        const up = e.target.closest('[data-up]');
        if (up) { this.buyUpgrade(up.dataset.up); return; }
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        Audio.resume();
        this.action(btn.dataset.action);
      });

      const vol = U.$('setVolume'), sens = U.$('setSens');
      if (vol) vol.addEventListener('input', () => {
        Settings.volume = parseInt(vol.value, 10) / 100;
        Audio.setVolume(Settings.volume);
        U.$('setVolumeVal').textContent = vol.value;
        writeSettings();
      });
      if (sens) sens.addEventListener('input', () => {
        Settings.sens = parseInt(sens.value, 10) / 100;
        G.sensitivity = Settings.sens;
        U.$('setSensVal').textContent = sens.value;
        writeSettings();
      });

      window.addEventListener('keydown', (e) => {
        const k = e.key;
        if (k === 'Escape') {
          if (this.currentScreen === 'screen-upgrades') { this.closeUpgrades(); e.preventDefault(); }
          else if (this.currentScreen === 'screen-help') { this.backFromHelp(); }
          else if (this.currentScreen === 'screen-settings') { this.backFromSettings(); }
          else if (this.currentScreen === 'screen-difficulty') { this.showTitle(); }
          else if (this.currentScreen === 'screen-intro') { this.showTitle(); }
        }
        if (k === 'Tab' && this.currentScreen === 'screen-upgrades') {
          this.closeUpgrades(); e.preventDefault();
        }
      });

      const fsChange = () => this.updateFullscreenButtons();
      document.addEventListener('fullscreenchange', fsChange);
      document.addEventListener('webkitfullscreenchange', fsChange);
      document.addEventListener('msfullscreenchange', fsChange);
    },

    action(a) {
      switch (a) {
        case 'newgame':
          this.pendingChapter = 1;
          U.$('diffTag').textContent = 'ГЛАВА I · ПРИЗЫВ';
          this.showScreen('screen-difficulty');
          break;
        case 'chapter2':
          if (!chapter2Unlocked()) { Audio.play('denied'); return; }
          this.pendingChapter = 2;
          U.$('diffTag').textContent = 'ГЛАВА II · ПОСЛЕДНИЙ КРУГ';
          this.showScreen('screen-difficulty');
          break;
        case 'continue': this.continueGame(); break;
        case 'help': this.openHelp(this.currentScreen); break;
        case 'toggle-sound': this.toggleSound(); break;
        case 'fullscreen': this.toggleFullscreen(); break;
        case 'title':
          if (G.state === 'playing' || G.state === 'paused' || G.state === 'complete' || G.state === 'dead') G.toMenu();
          else this.showTitle();
          break;
        case 'start-run':
          G.loadLevel(G.levelIndex, false);
          writeSave(G.getSaveData());
          this.showBriefing();
          break;
        case 'deploy': G.beginPlay(); break;
        case 'open-upgrades-brief': this.openUpgrades('screen-briefing'); break;
        case 'resume': G.resume(); break;
        case 'open-upgrades': this.openUpgrades('screen-pause'); break;
        case 'settings': this.openSettings(); break;
        case 'quit-level':
          if (G.state === 'playing' || G.state === 'paused') { writeSave(G.getSaveData()); }
          G.toMenu();
          break;
        case 'close-upgrades': this.closeUpgrades(); break;
        case 'close-help': this.backFromHelp(); break;
        case 'settings-back': this.backFromSettings(); break;
        case 'respawn': G.restartLevel(); this.hideScreens(); break;
        case 'next-level': this.nextLevel(); break;
      }
    },

    startNewGame(diff) {
      const chapter = this.pendingChapter || 1;
      this.pendingChapter = 1;
      G.newRun(diff, chapter);
      this.showIntro(chapter);
      this.showScreen('screen-intro');
      this.hideBossBar();
      U.$('hud').classList.add('hidden');
    },

    continueGame() {
      const save = readSave();
      if (!save) return;
      G.loadSave(save);
      G.loadLevel(G.levelIndex, false);
      writeSave(G.getSaveData());
      this.showBriefing();
    },

    showIntro(chapter) {
      const s = chapter === 2 ? D.STORY.intro2 : D.STORY.intro1;
      if (!s) return;
      U.$('introTag').textContent = s.tag;
      U.$('introTitle').textContent = s.title;
      U.$('introBody').innerHTML = s.body.map(t => '<p>' + t + '</p>').join('') +
        '<p class="accent">' + s.accent + '</p>';
    },

    updateChapter2Button() {
      const unlocked = chapter2Unlocked();
      const btn = U.$('btnChapter2');
      if (btn) btn.classList.toggle('hidden', !unlocked);
      const hint = U.$('chapterHint');
      if (hint) hint.classList.toggle('hidden', unlocked);
    },

    nextLevel() {
      const ch = D.chapterForLevel(G.levelIndex);
      if (G.levelIndex >= ch.end) { this.showVictory(ch.id); return; }
      G.loadLevel(G.levelIndex + 1, false);
      writeSave(G.getSaveData());
      this.showBriefing();
    },

    showScreen(id) {
      document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
      this.currentScreen = id;
      document.body.classList.remove('playing');
      if (id === 'screen-title') U.$('hud').classList.add('hidden');
    },

    hideScreens() {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      this.currentScreen = null;
      document.body.classList.toggle('playing', G.state === 'playing');
    },

    showTitle() {
      Audio.stopAmbient();
      U.$('hud').classList.add('hidden');
      this.hideBossBar();
      this.updateContinueButton();
      this.updateChapter2Button();
      this.showScreen('screen-title');
      this.currentScreen = 'screen-title';
    },

    updateContinueButton() {
      const btn = U.$('btnContinue');
      if (!btn) return;
      const save = readSave();
      if (save) {
        btn.disabled = false;
        const cfg = D.LEVELS[save.levelIndex];
        btn.textContent = 'ПРОДОЛЖИТЬ · ' + (cfg ? cfg.short : 'УРОВЕНЬ ' + (save.levelIndex + 1));
      } else {
        btn.disabled = true;
        btn.textContent = 'ПРОДОЛЖИТЬ';
      }
    },

    showBriefing() {
      const cfg = D.LEVELS[G.levelIndex];
      const p = G.player;
      const diff = D.DIFFICULTY[G.difficulty];
      const ch = D.chapterForLevel(G.levelIndex);
      const n = G.levelIndex - ch.start + 1;
      const total = ch.end - ch.start + 1;
      U.$('briefTag').textContent = ch.name + ' · УРОВЕНЬ ' + n + ' / ' + total + ' · ' + diff.name;
      U.$('briefTitle').textContent = cfg.name;
      U.$('briefText').textContent = cfg.brief;
      U.$('briefObjective').textContent = cfg.objective;
      U.$('briefThreats').textContent = cfg.threats;
      const loadout = D.WEAPON_SLOTS.filter(w => p.weapons[w]).map(w => D.WEAPONS[w].name).join(' · ');
      U.$('briefLoadout').textContent = loadout || 'ПИСТОЛЕТ';
      this.updatePointsBadges();
      U.$('hud').classList.add('hidden');
      this.hideBossBar();
      this.showScreen('screen-briefing');
    },

    showPause() {
      this.updatePointsBadges();
      this.showScreen('screen-pause');
    },

    showComplete(stats) {
      this.lastStats = stats;
      const p = G.player;
      U.$('completeTitle').textContent = 'УРОВЕНЬ ПРОЙДЕН';
      U.$('completeStats').innerHTML =
        this.statBox('УБИТО', stats.kills + ' / ' + stats.totalKills) +
        this.statBox('ВРЕМЯ', U.fmtTime(stats.time)) +
        this.statBox('ОПЫТ', '+' + stats.xp) +
        this.statBox('УРОВЕНЬ ПАЛАЧА', String(p.level));
      U.$('completeText').textContent = D.COMPLETE_TEXT[G.levelIndex] || '';
      const btn = document.querySelector('[data-action="next-level"]');
      const ch = D.chapterForLevel(G.levelIndex);
      if (btn) btn.textContent = G.levelIndex >= ch.end ? 'К ФИНАЛУ' : 'ДАЛЬШЕ';
      this.hideBossBar();
      this.showScreen('screen-complete');
      this.updatePointsBadges();
    },

    showDead(stats) {
      const cfg = D.LEVELS[G.levelIndex];
      U.$('deadText').textContent = '«' + cfg.short + '» · убито ' + stats.kills + ' из ' + stats.totalKills + '. Разлом забрал ещё одного.';
      this.hideBossBar();
      this.showScreen('screen-dead');
    },

    showVictory(chapter) {
      const p = G.player;
      const chId = chapter || G.chapter || 1;
      const ch = D.CHAPTERS[chId - 1] || D.CHAPTERS[0];
      const text = chId === 2 ? D.STORY.victory2 : D.STORY.victory;
      let html = text.map(t => '<p>' + U.esc(t) + '</p>').join('');
      if (chId === 1) {
        if (G.difficulty === 'nightmare') {
          unlockChapter2();
          this.updateChapter2Button();
          html += '<p class="victoryUnlock">ГЛАВА II ОТКРЫТА. Она доступна в главном меню.</p>';
        } else {
          html += '<p class="hint">Глава II откроется после прохождения главы I на сложности «Кошмар».</p>';
        }
      }
      const wrap = U.$('victoryText');
      wrap.innerHTML = html;
      const tag = U.$('victoryTag'), title = U.$('victoryTitle');
      if (tag) tag.textContent = ch.tag;
      if (title) title.textContent = ch.victoryTitle;
      U.$('victoryStats').innerHTML =
        this.statBox('СЛОЖНОСТЬ', D.DIFFICULTY[G.difficulty].name) +
        this.statBox('УРОВЕНЬ ПАЛАЧА', String(p.level)) +
        this.statBox('ВСЕГО УБИЙСТВ', String(p.kills)) +
        this.statBox('ВРЕМЯ В АДУ', U.fmtTime(p.totalTime));
      clearSave();
      this.updateContinueButton();
      U.$('hud').classList.add('hidden');
      this.hideBossBar();
      this.showScreen('screen-victory');
    },

    statBox(label, val) {
      return '<div class="statBox"><span>' + U.esc(label) + '</span><b>' + U.esc(val) + '</b></div>';
    },

    openUpgrades(from) {
      this.upgradesReturn = from;
      if (G.state === 'playing') G.pause();
      this.renderUpgrades();
      this.showScreen('screen-upgrades');
    },

    closeUpgrades() {
      this.updatePointsBadges();
      if (this.upgradesReturn === 'screen-pause') this.showScreen('screen-pause');
      else if (this.upgradesReturn === 'screen-briefing') this.showBriefing();
      else this.hideScreens();
    },

    toggleUpgrades() {
      if (this.currentScreen === 'screen-upgrades') { this.closeUpgrades(); return; }
      if (G.state === 'playing' || G.state === 'paused') this.openUpgrades('screen-pause');
      else if (G.state === 'ready' && this.currentScreen === 'screen-briefing') this.openUpgrades('screen-briefing');
    },

    renderUpgrades() {
      const p = G.player;
      if (!p) return;
      U.$('upPoints').textContent = String(p.points);
      const grid = U.$('upgradeGrid');
      grid.innerHTML = D.UPGRADES.map(u => {
        const rank = p.upgrades[u.id] || 0;
        const maxed = rank >= u.max;
        const can = p.points > 0 && !maxed;
        const pips = Array.from({ length: u.max }, (_, i) => '<span class="pip ' + (i < rank ? 'on' : '') + '"></span>').join('');
        return '<div class="upCard ' + (maxed ? 'max' : '') + '">' +
          '<div class="rankTag">' + rank + ' / ' + u.max + '</div>' +
          '<h3>' + u.glyph + ' ' + u.name + '</h3>' +
          '<p>' + u.desc + '</p>' +
          '<div class="pips">' + pips + '</div>' +
          '<button class="buy" data-up="' + u.id + '" ' + (can ? '' : 'disabled') + '>' +
          (maxed ? 'МАКСИМУМ' : 'УЛУЧШИТЬ · 1 ОЧКО') + '</button>' +
          '</div>';
      }).join('');
      this.updatePointsBadges();
    },

    buyUpgrade(id) {
      if (G.buyUpgrade(id)) {
        this.renderUpgrades();
        this.updatePointsBadges();
      }
    },

    updatePointsBadges() {
      const p = G.player;
      const pts = p ? p.points : 0;
      const b1 = U.$('briefPoints'), b2 = U.$('pausePoints'), b3 = U.$('upPoints');
      if (b1) b1.textContent = String(pts);
      if (b2) b2.textContent = String(pts);
      if (b3) b3.textContent = String(pts);
    },

    openHelp(from) {
      this.helpReturn = from;
      this.showScreen('screen-help');
    },
    backFromHelp() {
      if (this.helpReturn === 'screen-pause') this.showScreen('screen-pause');
      else if (this.helpReturn === 'screen-title') this.showTitle();
      else this.showTitle();
    },
    openSettings() {
      this.settingsReturn = this.currentScreen;
      this.applySettingsUI();
      this.showScreen('screen-settings');
    },
    backFromSettings() {
      if (this.settingsReturn === 'screen-pause') this.showScreen('screen-pause');
      else this.showTitle();
    },

    applySettingsUI() {
      const vol = U.$('setVolume'), sens = U.$('setSens');
      if (vol) { vol.value = Math.round(Settings.volume * 100); U.$('setVolumeVal').textContent = vol.value; }
      if (sens) { sens.value = Math.round(Settings.sens * 100); U.$('setSensVal').textContent = sens.value; }
      this.updateSoundButtons();
    },

    toggleSound() {
      Settings.sound = !Settings.sound;
      Audio.setEnabled(Settings.sound);
      writeSettings();
      this.updateSoundButtons();
    },

    updateSoundButtons() {
      const t = 'ЗВУК: ' + (Settings.sound ? 'ВКЛ' : 'ВЫКЛ');
      const b1 = U.$('btnSound'), b2 = U.$('btnSound2');
      if (b1) b1.textContent = t;
      if (b2) b2.textContent = t;
    },

    isFullscreen() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    },

    toggleFullscreen() {
      try {
        if (this.isFullscreen()) {
          const ex = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
          if (ex) { const pr = ex.call(document); if (pr && pr.catch) pr.catch(() => {}); }
        } else {
          const el = U.$('stage') || document.documentElement;
          const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
          if (req) { const pr = req.call(el); if (pr && pr.catch) pr.catch(() => {}); }
        }
      } catch (e) {}
    },

    updateFullscreenButtons() {
      const t = 'ПОЛНЫЙ ЭКРАН: ' + (this.isFullscreen() ? 'ВКЛ' : 'ВЫКЛ');
      const b1 = U.$('btnFullscreen'), b2 = U.$('btnFullscreen2');
      if (b1) b1.textContent = t;
      if (b2) b2.textContent = t;
    },

    onLevelStarted() {
      this.hideScreens();
      U.$('hud').classList.remove('hidden');
      this.hideBossBar();
    },

    showBossBar(show, pct, state, name) {
      const el = U.$('bossBar');
      if (!el) return;
      el.classList.toggle('hidden', !show);
      el.classList.toggle('vulnerable', show && state === 'vulnerable');
      el.classList.toggle('invuln', show && state === 'invuln');
      const nm = U.$('bossName');
      if (nm) {
        const base = name || 'ВЛАДЫКА РАЗЛОМА';
        nm.textContent = !show ? base
          : state === 'invuln' ? base + ' — НЕУЯЗВИМ'
          : state === 'vulnerable' ? base + ' — БРОНЯ ПРОБИТА'
          : base + ' — БРОНЯ АКТИВНА';
      }
      if (show && pct != null) {
        const f = U.$('bossFill');
        if (f) f.style.width = Math.max(0, Math.min(100, pct * 100)).toFixed(1) + '%';
      }
    },
    hideBossBar() { this.showBossBar(false); },

    blockGameKeys() {
      return this.currentScreen === 'screen-upgrades' ||
        this.currentScreen === 'screen-help' ||
        this.currentScreen === 'screen-settings';
    }
  };

  root.UI = UI;
  UI.init();
})(typeof window !== 'undefined' ? window : globalThis);
