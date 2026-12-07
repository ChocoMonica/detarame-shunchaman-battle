/* =========================================================
   タイピングワード辞書 ＆ シュンチャマンセリフ設定
   ※後から単語やコメントを自由に追加・編集できます！
   ========================================================= */

const WORD_LISTS = {
  // コース1：初級（ホームポジション＆身近な基本単語）
  beginner: [
    { jp: "パソコン", roma: "pasokon" },
    { jp: "キーボード", roma: "ki-bo-do" },
    { jp: "マウス", roma: "mausu" },
    { jp: "インターネット", roma: "inta-netto" },
    { jp: "画面（がめん）", roma: "gamen" },
    { jp: "入力（にゅうりょく）", roma: "nyuuryoku" },
    { jp: "文字（もじ）", roma: "moji" },
    { jp: "保存（ほぞん）", roma: "hozon" },
    { jp: "検索（けんさく）", roma: "kensaku" },
    { jp: "学校（がっこう）", roma: "gakkou" },
    { jp: "情報（じょうほう）", roma: "jouhou" },
    { jp: "電源（でんげん）", roma: "dengen" },
    { jp: "充電（じゅうでん）", roma: "juuden" },
    { jp: "動画（どうが）", roma: "douga" },
    { jp: "画像（がぞう）", roma: "gazou" },
    { jp: "音楽（おんがく）", roma: "ongaku" },
    { jp: "送信（そうしん）", roma: "soushin" },
    { jp: "受信（じゅしん）", roma: "jushin" },
    { jp: "設定（せってい）", roma: "settei" },
    { jp: "シュンチャマン", roma: "shunchaman" }
  ],

  // コース2：中級（身近なIT・スマホ・PC用語）
  intermediate: [
    { jp: "パスワード", roma: "pasuwa-do" },
    { jp: "ダウンロード", roma: "daunro-do" },
    { jp: "アップロード", roma: "appuro-do" },
    { jp: "スマートフォン", roma: "suma-tofon" },
    { jp: "ブラウザ", roma: "burauza" },
    { jp: "ログイン", roma: "roguin" },
    { jp: "ログアウト", roma: "roguauto" },
    { jp: "アカウント", roma: "akaunto" },
    { jp: "ウイルス対策", roma: "uirusutaisaku" },
    { jp: "バックアップ", roma: "bakkuappu" },
    { jp: "フォルダ", roma: "foruda" },
    { jp: "ファイル", roma: "fairu" },
    { jp: "ショートカット", roma: "sho-tokatto" },
    { jp: "コピーアンドペースト", roma: "kopi-andope-suto" },
    { jp: "スクリーンショット", roma: "sukuri-nshotto" },
    { jp: "クラウド", roma: "kuraudo" },
    { jp: "ネットワーク", roma: "nettowa-ku" },
    { jp: "システム", roma: "shisutemu" },
    { jp: "データ", roma: "de-ta" },
    { jp: "うえおぱっど", roma: "ueopaddo" }
  ],

  // コース3：上級（「情報Ⅰ」先取り重要ワード）
  advanced: [
    { jp: "デジタル", roma: "dejitaru" },
    { jp: "アナログ", roma: "anarogu" },
    { jp: "二進法（にしんほう）", roma: "nishinhou" },
    { jp: "文字化け（もじばけ）", roma: "mojibake" },
    { jp: "アルゴリズム", roma: "arugorizumu" },
    { jp: "プログラミング", roma: "puroguramingu" },
    { jp: "著作権（ちょさくけん）", roma: "chosakuken" },
    { jp: "肖像権（しょうぞうけん）", roma: "shouzouken" },
    { jp: "個人情報", roma: "kojinjouhou" },
    { jp: "セキュリティ", roma: "sekyuriti" },
    { jp: "フィッシング詐欺", roma: "fisshingusagi" },
    { jp: "ワンタイムパスワード", roma: "wantaimupasuwa-do" },
    { jp: "二段階認証", roma: "nidankaininshou" },
    { jp: "プロトコル", roma: "purotokoru" },
    { jp: "パケット通信", roma: "pakettotsuushin" },
    { jp: "IPアドレス", roma: "ai-pi-adoresu" },
    { jp: "ユーザビリティ", roma: "yu-zabiriti" },
    { jp: "アクセシビリティ", roma: "akuseshibiriti" },
    { jp: "シミュレーション", roma: "shimyure-shon" },
    { jp: "ストロングキープレス", roma: "sutoronguki-puresu" }
  ]
};

// 5分間リザルトのランク基準（総打鍵数）とシュンチャマンコメント
const RESULT_COMMENTS = {
  S: {
    minKeys: 600, // 5分で600打鍵以上（毎秒2.0打鍵以上）
    title: "RANK S：電脳の超新星（ハイパータイパー）！",
    message: "すごすぎるぞ新入生！君の打鍵エネルギーでUeo padがオーバーヒート寸前だ！……あ、熱くなりすぎて学校のWi-Fiルーターの電源が落ちたかも！？"
  },
  A: {
    minKeys: 400, // 5分で400打鍵以上
    title: "RANK A：シュンチャマン公認エリート戦士！",
    message: "ナイスタイピング！そのスピードならスペース魔人とも互角に戦えるぞ！この調子で必殺技『ストロングキープレス』の極意をマスターしよう！"
  },
  B: {
    minKeys: 200, // 5分で200打鍵以上
    title: "RANK B：一人前の電脳サポーター！",
    message: "5分間よく頑張った！焦らずホームポジションを意識すれば、スピードはまだまだ伸びるぞ！さあ、もう1セットダウンロードだ！"
  },
  C: {
    minKeys: 0,
    title: "RANK C：伸びしろ無限大のルーキー！",
    message: "ナイスファイト！最初はキーボードの場所を探しながらでOKだ！……俺も急ぎすぎてEnterキーを叩き割りかけたから、おあいこだな！"
  }
};
