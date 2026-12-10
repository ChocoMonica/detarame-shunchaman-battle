/* =========================================================
   情報戦隊シュンチャマン サイバーバトルゲーム 共通JS（選択画面固定BGM対応版）
   ========================================================= */

const ShunchaSystem = {
  isMuted: false,
  audioCtx: null,

  // BGM管理用
  bgmAudio: null,
  bgmStarted: false,
  isPlayingGame: false,
  bgmMode: "none", // "none" | "menu" | "game"
  currentTrackIndex: -1,
  bgmBarEl: null,
  bgmTitleEl: null,
  bgmNextBtnEl: null,
  bgmToggleBtnEl: null,

  // ゲーム選択画面（ホーム）用の固定BGM（あとから assets/audio/menu.mp3 を配置）
  MENU_BGM: {
    title: "出撃待機・メニューBGM",
    src: "assets/audio/menu.mp3"
  },

  // バトル・道場用の曲リスト（weight の数値が大きいほど選ばれやすい）
  BGM_TRACKS: [
    {
      title: "リズムに乗ってタイピング (5分間)",
      src: "assets/audio/typing.mp3",
      weight: 3
    },
    {
      title: "必殺のストロングキープレス",
      src: "assets/audio/keypress.mp3",
      weight: 1
    },
    {
      title: "ゼロとイチの未来",
      src: "assets/audio/zeroichi.mp3",
      weight: 1
    },
    {
      title: "情報戦隊シュンチャマン 〜氷上のすべる男、教壇に立つ！〜",
      src: "assets/audio/shunchamanop.mp3",
      weight: 1
    }
  ],

  // AudioContext初期化（ユーザー操作時に呼ぶ）
  initAudio() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  },

  // BGMプレイヤーの初期化
  initBGM() {
    if (this.bgmAudio) return;

    this.bgmAudio = new Audio();
    this.bgmAudio.volume = 0.35;
    this.bgmAudio.preload = "auto";

    // 1曲終わったときの挙動（メニューならループ、ゲーム中なら次の曲へランダム再生）
    this.bgmAudio.addEventListener("ended", () => {
      if (this.bgmMode === "menu") {
        this.bgmAudio.currentTime = 0;
        if (!this.isMuted) {
          this.bgmAudio.play().catch(() => {});
        }
      } else if (this.isPlayingGame && this.bgmMode === "game") {
        this.playNextBGM();
      }
    });

    this.bgmAudio.addEventListener("error", () => {
      if (this.bgmMode === "menu") {
        // まだ menu.mp3 が未作成のときはバーを静かに隠す
        if (this.bgmBarEl) this.bgmBarEl.style.display = "none";
      } else if (this.bgmTitleEl) {
        this.bgmTitleEl.textContent = "⚠️ 音源読込エラー";
      }
    });

    this.mountBGMBar();
  },

  // 画面右下にBGMミニコントローラーを作成
  mountBGMBar() {
    if (this.bgmBarEl || !document.body) return;

    const bar = document.createElement("div");
    bar.id = "shuncha-bgm-bar";
    bar.style.cssText = [
      "position: fixed",
      "right: 14px",
      "bottom: 14px",
      "z-index: 950",
      "background: rgba(26, 18, 38, 0.92)",
      "border: 1px solid rgba(255, 42, 133, 0.65)",
      "border-radius: 999px",
      "padding: 6px 12px",
      "display: none",
      "align-items: center",
      "gap: 8px",
      "box-shadow: 0 4px 16px rgba(0, 0, 0, 0.55)",
      "font-size: 0.78rem",
      "color: #fff",
      "max-width: calc(100vw - 28px)"
    ].join(";");

    const titleSpan = document.createElement("span");
    titleSpan.textContent = "♪ BGM待機中";
    titleSpan.style.cssText = [
      "color: #ff7ab8",
      "font-weight: bold",
      "white-space: nowrap",
      "overflow: hidden",
      "text-overflow: ellipsis",
      "max-width: 190px"
    ].join(";");

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.textContent = "⏭ 曲変更";
    nextBtn.style.cssText = [
      "background: #281d38",
      "color: #00f0ff",
      "border: 1px solid #00f0ff",
      "border-radius: 999px",
      "padding: 3px 9px",
      "font-size: 0.74rem",
      "font-weight: bold",
      "cursor: pointer",
      "white-space: nowrap"
    ].join(";");
    nextBtn.addEventListener("click", () => {
      if (this.bgmMode === "game") {
        this.playNextBGM();
      }
    });

    const muteBtn = document.createElement("button");
    muteBtn.type = "button";
    muteBtn.textContent = this.isMuted ? "🔇 OFF" : "🔊 ON";
    muteBtn.style.cssText = [
      "background: #ff2a85",
      "color: #fff",
      "border: none",
      "border-radius: 999px",
      "padding: 3px 9px",
      "font-size: 0.74rem",
      "font-weight: bold",
      "cursor: pointer",
      "white-space: nowrap"
    ].join(";");
    muteBtn.addEventListener("click", () => {
      this.toggleMute();
    });

    bar.appendChild(titleSpan);
    bar.appendChild(nextBtn);
    bar.appendChild(muteBtn);
    document.body.appendChild(bar);

    this.bgmBarEl = bar;
    this.bgmTitleEl = titleSpan;
    this.bgmNextBtnEl = nextBtn;
    this.bgmToggleBtnEl = muteBtn;
  },

  // ゲーム選択画面（ホーム）用の固定BGMを再生（曲変更ボタンは非表示）
  startMenuBGM() {
    this.initBGM();
    if (!this.bgmAudio) return;

    this.bgmMode = "menu";
    this.isPlayingGame = false;
    this.bgmStarted = true;
    this.currentTrackIndex = -1;

    if (this.bgmNextBtnEl) {
      this.bgmNextBtnEl.style.display = "none";
    }
    if (this.bgmTitleEl) {
      this.bgmTitleEl.textContent = `♪ ${this.MENU_BGM.title}`;
    }
    if (this.bgmBarEl) {
      this.bgmBarEl.style.display = "flex";
    }

    if (!this.bgmAudio.src.endsWith(this.MENU_BGM.src)) {
      this.bgmAudio.src = this.MENU_BGM.src;
    }
    this.bgmAudio.loop = true;

    if (!this.isMuted) {
      this.bgmAudio.play().catch(() => {});
    }
  },

  // 重み付きランダムで次の曲を選んでセット
  pickRandomTrack() {
    this.initBGM();
    if (!this.bgmAudio || this.BGM_TRACKS.length === 0) return;

    const candidates = this.BGM_TRACKS
      .map((track, idx) => ({ track, idx }))
      .filter(item => this.BGM_TRACKS.length === 1 || item.idx !== this.currentTrackIndex);

    const totalWeight = candidates.reduce((sum, item) => sum + (item.track.weight || 1), 0);
    let rand = Math.random() * totalWeight;
    let nextIndex = candidates[0].idx;

    for (const item of candidates) {
      rand -= (item.track.weight || 1);
      if (rand <= 0) {
        nextIndex = item.idx;
        break;
      }
    }

    this.currentTrackIndex = nextIndex;
    const track = this.BGM_TRACKS[nextIndex];
    this.bgmAudio.loop = false;
    this.bgmAudio.src = track.src;

    if (this.bgmTitleEl) {
      this.bgmTitleEl.textContent = `♪ ${track.title}`;
    }
  },

  // 重み付きランダムで次のBGMを抽選・再生
  playNextBGM() {
    this.bgmMode = "game";
    if (this.bgmNextBtnEl) {
      this.bgmNextBtnEl.style.display = "inline-block";
    }
    this.pickRandomTrack();
    this.bgmStarted = true;
    this.isPlayingGame = true;
    if (this.bgmBarEl) {
      this.bgmBarEl.style.display = "flex";
    }
    if (!this.isMuted && this.bgmAudio) {
      this.bgmAudio.play().catch(() => {});
    }
  },

  // バトル・道場開始時にランダムBGMをスタート＆ミニバー表示
  startGameBGM() {
    this.initBGM();
    this.bgmMode = "game";
    this.isPlayingGame = true;
    if (this.bgmNextBtnEl) {
      this.bgmNextBtnEl.style.display = "inline-block";
    }
    if (this.bgmBarEl) {
      this.bgmBarEl.style.display = "flex";
    }
    if (!this.bgmStarted || this.currentTrackIndex === -1) {
      this.playNextBGM();
    } else if (!this.isMuted && this.bgmAudio && this.bgmAudio.paused) {
      this.bgmAudio.play().catch(() => {});
    }
  },

  // 終了・クリア画面などでBGMを完全停止＆ミニバー非表示
  stopBGM() {
    this.bgmMode = "none";
    this.isPlayingGame = false;
    this.bgmStarted = false;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
    }
    if (this.bgmBarEl) {
      this.bgmBarEl.style.display = "none";
    }
  },

  // 効果音再生
  playSE(type) {
    if (type === "type" || type === "miss" || type === "clear") {
      if (this.bgmMode === "game" && !this.isPlayingGame) {
        this.startGameBGM();
      }
    }

    if (this.isMuted) return;
    this.initAudio();
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    if (type === "type") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === "miss") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (type === "clear") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (type === "finish") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.12);
      osc.frequency.setValueAtTime(783.99, now + 0.24);
      osc.frequency.setValueAtTime(1046.5, now + 0.36);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.start(now);
      osc.stop(now + 0.66);
    }
  },

  // ミュート切り替え
  toggleMute(btnElement) {
    this.isMuted = !this.isMuted;
    if (btnElement) {
      btnElement.textContent = this.isMuted ? "🔇 サウンドOFF" : "🔊 サウンドON";
    }
    if (this.bgmToggleBtnEl) {
      this.bgmToggleBtnEl.textContent = this.isMuted ? "🔇 OFF" : "🔊 ON";
    }
    if (this.bgmAudio) {
      if (this.isMuted) {
        this.bgmAudio.pause();
      } else if ((this.bgmMode === "menu" || this.isPlayingGame) && this.bgmStarted) {
        this.bgmAudio.play().catch(() => {});
      }
    }
  },

  // 物理キーコード（e.code）から半角英数字・ハイフンを取得
  getCharFromKeyEvent(e) {
    if (e.code && e.code.startsWith("Key")) {
      return e.code.slice(3).toLowerCase();
    }
    if (e.code && e.code.startsWith("Digit")) {
      return e.code.slice(5);
    }
    if (e.code === "Minus" || e.key === "-" || e.key === "ー") {
      return "-";
    }
    if (e.key && e.key.length === 1 && /^[a-zA-Z0-9-]$/.test(e.key)) {
      return e.key.toLowerCase();
    }
    return null;
  },

  // クリア状態の保存・取得
  saveClear(chapterId) {
    try {
      const data = JSON.parse(localStorage.getItem("shunchaman_progress") || "{}");
      data[chapterId] = true;
      localStorage.setItem("shunchaman_progress", JSON.stringify(data));
    } catch (err) {
      console.warn("Save failed:", err);
    }
  },

  isCleared(chapterId) {
    try {
      const data = JSON.parse(localStorage.getItem("shunchaman_progress") || "{}");
      return !!data[chapterId];
    } catch (err) {
      return false;
    }
  }
};

// バトル画面や道場で「スタート」系ボタンが押された瞬間にランダムBGMを開始し、「戻る/選択画面」系で停止する
window.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;
  if (path.includes("sec") || path.includes("practice")) {
    ShunchaSystem.initBGM();
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("button, a");
      if (!btn) return;
      const text = (btn.textContent || "").trim();
      const id = (btn.id || "").toLowerCase();
      if (text.includes("スタート") || text.includes("開始") || text.includes("リトライ") || text.includes("もう一度") || id.includes("start") || id.includes("retry")) {
        ShunchaSystem.startGameBGM();
      } else if (text.includes("選択") || text.includes("戻る") || text.includes("トップ") || text.includes("ステージ")) {
        ShunchaSystem.stopBGM();
      }
    });
  }
});
