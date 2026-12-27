# マインクラフト実績画像ジェネレーター

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | **日本語** | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**オンラインデモ**：<https://www.mcneko.com/tools/achievement/>

純フロントエンドのマインクラフト実績画像ジェネレーター：ブラウザでアイテムやモブを検索し、実績のトースト風ポップアップを作成し、色やフォントを調整して、ゲームのスクリーンショットに重ねられる透明背景の実績画像を書き出せます。インストールは不要で、サーバーへのアップロードもありません。

## 機能

- **1685 種類のアイテムと 82 種類のモブ** — ID、英語名、中国語名で内蔵アイテム・モブのアイコンを検索可能。アイテムとモブの画像は jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`）から読み込み、`static/images/` のローカルファイルをフォールバックにします。
- **バニラ実績プリセット** — 127 個のバニラ進捗をストーリー、ネザー、ジ・エンド、冒険、牧畜のグループ別に内蔵。クリックするだけでアイコン、タイトル、説明を自動入力し、チャレンジ進捗のタイトルは淡い紫色（`#ff55ff`）になります。
- **カスタムアイコン** — 自分の画像をアップロード可能。元の解像度を保持して再エンコードせず、アイコンの枠に合わせて等比拡縮します。
- **テキスト編集** — 実績のタイトル（最大 40 文字）と本文（最大 120 文字）の色を自由に設定可能。本文は自動で折り返し、行数に応じてキャンバスの高さが増えます。
- **豊富なフォント** — 13 種類の内蔵フォントに加え、外部フォント URL や端末のフォントファイルにも対応し、太字の切り替えも可能。
- **画像の書き出し** — 1x（幅 320 px）／2x（幅 640 px）／3x（幅 960 px）／4x（幅 1280 px）／5x（幅 1600 px）／6x（幅 1920 px）の透明 PNG に対応し、高さは本文の行数に応じて変化します。
- **12 種類の UI 言語** — 簡体字中国語、ミーム中国語、繁体字中国語、広東語、漢文、日本語、韓国語、English、Русский、Bahasa Indonesia、Deutsch など。`?lang=` パラメータでの切り替えとブラウザ言語の自動認識に対応。
- **AI フレンドリー** — AI スキルドキュメントと `window.mcAchievement` 自動化インターフェースを内蔵し、1 回の呼び出しで実績画像をレンダリングできます。

## 使い方

1. ブラウザでページを開きます（https または localhost 環境を推奨）。
2. アイテムやモブを検索するか、カスタムアイコンをアップロードします。
3. 必要に応じてバニラ実績プリセットをクリックし、アイコン・タイトル・説明を自動入力します。
4. タイトルと本文を編集し、色とフォントを選び、必要なら太字をオンにします。
5. 書き出しサイズ（1x～6x）を選び、実績画像を書き出します。

## ローカル開発

```powershell
node server.js              # https://localhost:58585 と http://localhost:58584 を起動（HTTP はホスト名に応じて HTTPS へリダイレクト）
node --check server.js      # 構文チェック
node server.js --self-test  # 内蔵のオフラインセルフテストを実行
```

ローカル HTTPS には mkcert 証明書 `D:\mkcert\localhost.pem` と `D:\mkcert\localhost-key.pem` を使用します。証明書がない場合、サーバーは自動的に HTTP のみにフォールバックします。その他のスクリプト：

```powershell
node scripts/download-textures.js   # アイテム一覧・CDN マップ・アイテム PNG・モブの顔を更新
node scripts/check-seo.js           # 静的 SEO セルフチェック
node scripts/generate-skill-docs.js # AI スキルドキュメントを再生成
```

## 技術スタック

- [MDUI 2](https://www.mdui.org/) — Material Design 3 UI コンポーネント
- Canvas 2D レンダリングパイプライン — 純フロントエンドで、描画はすべてブラウザ内で完結
- ネイティブ HTML + CSS + JavaScript、ビルド手順なし・ランタイム依存なし。`server.js` は Node.js 標準ライブラリのみ使用
- アイテムデータは `static/data/`、テクスチャは `static/images/` に保存。アイテムとモブの画像は jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`）から読み込み、ローカルファイルをフォールバックにします

## 関連リンク

- リポジトリ：<https://github.com/MCNeko-Forum/mc-achievement-generator>
