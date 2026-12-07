/* =========================================================
   情報戦隊シュンチャマン 電脳バトルゲーム 共通JS
   ========================================================= */

const ShunchaSystem = {
  isMuted: false,
  audioCtx: null,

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

  // 効果音再生（プログラム生成：type = 'type' | 'miss' | 'clear' | 'finish'）
  playSE(type) {
    if (this.isMuted) return;
    this.initAudio();
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    if (type === "type") {
      // 小気味よいタイプ音
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === "miss") {
      // ミス音（低いブザー）
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (type === "clear") {
      // 単語クリア音（ピロリン♪）
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);       // D5
      osc.frequency.setValueAtTime(880, now + 0.06);    // A5
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (type === "finish") {
      // 5分終了ファンファーレ
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);        // C5
      osc.frequency.setValueAtTime(659.25, now + 0.12); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.24); // G5
      osc.frequency.setValueAtTime(1046.5, now + 0.36); // C6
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
