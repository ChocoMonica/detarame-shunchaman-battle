/* =========================================================
   情報戦隊シュンチャマン 電脳バトルゲーム 共通JS（iPad濁点コード＆自動再生ロック解除対応）
   ========================================================= */

const ShunchaSystem = {
  isMuted: false,
  audioCtx: null,

  // BGM管理用
  bgmAudio: null,
  bgmStarted: false,
  bgmUnlocked: false,
  currentTrackIndex: -1,
  bgmBarEl: null,
  bgmTitleEl: null,
  bgmToggleBtnEl: null,

  // 曲リスト（weight の数値が大きいほど選ばれやすい：3 : 1 : 1 : 1 ＝ 50% : 各16.7%）
  BGM_TRACKS: [
    {
      title: "リズムに乗ってタイピング (5分間)",
      src: "assets/audio/リズムに乗ってタイピング (5分間).mp3",
      weight: 3
    },
    {
      title: "必殺のストロングキープレス",
      src: "assets/audio/必殺のストロングキープレス.mp3",
      weight: 1
    },
    {
      title: "ゼロとイチの未来",
      src: "assets/audio/ゼロとイチの未来 (超ハスキー×極キュート2).mp3",
      weight: 1
    },
    {
      title: "情報戦隊シュンチャマン 〜氷上のすべる男、教壇に立つ！〜",
      src: "assets/audio/情報戦隊シュンチャマン 〜氷上のすべる男、教壇に立つ！〜 (平成初期アニソン風 Ver.1) (交換済み).mp3",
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
    this.bgmAudio.volume = 0.35; // タイピング効果音が聞こえやすい音量バランス
    this.bgmAudio.preload = "auto";

    // 1曲終わったら次の曲へ重み付きランダム再生
    this.bgmAudio.addEventListener("ended", () => {
      this.playNextBGM();
    });

    // iPad/Macアップロード特有の濁点分離（NFD）ファイル名へ自動フォールバック
    this.bgmAudio.addEventListener("error", () => {
      const track = this.BGM_TRACKS[this.currentTrackIndex];
      if (!track) return;

      if (!this.bgmAudio.dataset.triedNFD) {
        this.bgmAudio.dataset.triedNFD = "1";
        this.bgmAudio.src = encodeURI(track.src.normalize("NFD"));
        if (!this.isMuted) {
          this.bgmAudio.play().catch(() => {});
        }
      } else if (this.bgmTitleEl) {
        this.bgmTitleEl.textContent = "⚠️ 音源読込エラー";
      }
    });

    this.mountBGMBar();
  },

  // iPad Safari用：スタートボタン等の画面タップ時にBGM再生ロックを事前解除
  unlockBGMOnTap() {
    this.initBGM();
    if (this.bgmUnlocked || !this.bgmAudio) return;
    this.bgmUnlocked = true;

    // まだ再生前なら、タップの瞬間に曲をセットして再生待機状態にする
    if (!this.bgmStarted) {
      this.pickRandomTrack();
      this.bgmAudio.play().then(() => {
        if (!this.bgmStarted) {
          this.bgmAudio.pause();
          this.bgmAudio.currentTime = 0;
        }
      }).catch(() => {
        this.bgmUnlocked = false;
      });
    }
  },

  // 画面右下にBGMミニコントローラーを表示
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
      "display: flex",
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
      this.playNextBGM();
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
    this.bgmToggleBtnEl = muteBtn;
  },

  // 重み付きランダムで次の曲を選んでセット（まだ再生はしない）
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
    this.bgmAudio.dataset.triedNFD = "";
    // iPadアップロード由来のため最初にNFDで試行し、失敗時はNFCにフォールバック
    this.bgmAudio.src = encodeURI(track.src.normalize("NFD"));
    this.bgmAudio.dataset.triedNFD = "1";

    // NFDでも失敗した場合にNFCへ切り替えるためエラーハンドラを再確認
    this.bgmAudio.onerror = () => {
      if (!this.bgmAudio.dataset.triedNFC) {
        this.bgmAudio.dataset.triedNFC = "1";
        this.bgmAudio.src = encodeURI(track.src.normalize("NFC"));
        if (!this.isMuted && this.bgmStarted) {
          this.bgmAudio.play().catch(() => {});
        }
      } else if (this.bgmTitleEl) {
        this.bgmTitleEl.textContent = "⚠️ 音源読込エラー";
      }
    };
    this.bgmAudio.dataset.triedNFC = "";

    if (this.bgmTitleEl) {
      this.bgmTitleEl.textContent = `♪ ${track.title}`;
    }
  },

  // 重み付きランダムで次のBGMを抽選・再生
  playNextBGM() {
    this.pickRandomTrack();
    this.bgmStarted = true;
    if (!this.isMuted && this.bgmAudio) {
      this.bgmAudio.play().catch(() => {});
    }
  },

  // タイピング開始時に自動でBGMをスタートさせる（未再生時のみ）
  ensureBGMPlaying() {
    this.initBGM();
    if (!this.bgmStarted) {
      if (this.currentTrackIndex === -1) {
        this.pickRandomTrack();
      }
      this.bgmStarted = true;
    }
    if (!this.isMuted && this.bgmAudio && this.bgmAudio.paused) {
      this.bgmAudio.play().catch(() => {});
    }
  },

  // BGM一時停止
  stopBGM() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  },

  // 効果音再生（プログラム生成：type = 'type' | 'miss' | 'clear' | 'finish'）
  playSE(type) {
    // タイピング操作が発生したらランダムBGMを自動スタート
    if (type === "type" || type === "miss" || type === "clear") {
      this.ensureBGMPlaying();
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
      } else if (this.bgmStarted) {
        this.bgmAudio.play().catch(() => {});
      }
    }
  },

  // 物理キーコード（e.code）から半角英数字・ハイフンを取得（日本語IME対策）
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

  // クリア状態の保存・取得（今後の全10章でも共通使用）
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

// バトル画面や5分間道場が開かれたら右下にBGMバーを準備＆最初のタップで音声ロック解除
window.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;
  if (path.includes("sec") || path.includes("practice")) {
    ShunchaSystem.initBGM();
    document.addEventListener("pointerdown", () => {
      ShunchaSystem.unlockBGMOnTap();
    }, { once: true });
  }
});
