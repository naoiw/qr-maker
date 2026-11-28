# アーキテクチャ

QR MakerはReactとTypeScriptで実装した、GitHub Pages上の静的Webアプリです。バックエンドや認証、永続ストレージは使用しません。

## ファイル構成

```text
src/
  main.tsx                 Reactのエントリポイント
  App.tsx                  ページ外枠、入力・生成・保存状態の管理
  components/
    SiteLayout.tsx         共通ヘッダー・フッター、ページナビゲーション
    QrPreview.tsx          QRプレビュー、バージョン表示、PNG保存ボタン
    TextInput.tsx          テキスト入力、生成エラー表示
  lib/
    qr.ts                  QR生成、最小バージョン探索、容量・エラー判定
    qr-render.ts           余白を含む寸法とSVG描画パス
    qr-png.ts              PNG寸法、Canvas描画、ブラウザ内ダウンロード
  education/
    main.tsx               Educationのエントリポイント
    Education.tsx          学習本文と目次
    StructureDemo.tsx      Version 2の実行列の領域表示
    CapacityDemo.tsx       入力・誤り訂正レベルの比較
    model.ts               教材データとQR生成
    education.css          教材専用スタイル
  styles.css               共通サイト外枠、PC/スマホ、ライト/ダーク配色
tests/
  education.test.mjs       領域分類・教材QR・UTF-8
  qr.test.mjs              生成・容量境界・復帰
  qr-render.test.mjs       SVGパスと余白
  qr-png.test.mjs          PNG寸法、描画、ローカル保存経路
```

## ページ構成

Viteのマルチページビルドでルートの `index.html`（Maker）と `education/index.html`（Education）を個別のHTMLとして出力します。SiteLayoutのリンクはViteのBASE_URLを使用し、GitHub Pagesの `/qr-maker/` 配下でも直接アクセス・リロードできます。SPAのフォールバックは不要です。通常のページ遷移なので、Makerの未保存入力はページ間で保持しません。

Educationの比較デモは独立してL/M/Q/Hを指定できます。Makerは従来通りL固定で、入力や状態を共有しません。

## データの流れ

1. `TextInput` から入力文字列を `App` に渡す。入力変更時は保存エラーをクリアする。
2. `App` の `useMemo` で `generateQr` を同期実行し、結果を子コンポーネントへ渡す。追加の状態管理ライブラリや非同期生成は不要。
3. `QrPreview` は成功時のモジュール行列からSVGパスを生成する。空入力や生成エラーでは古いQRを残さない。
4. PNG保存時は同じ行列をCanvasに描き、ローカルのPNG data URLを一時的なa要素でダウンロードする。クリックの処理内で同期的に保存を開始し、要素を削除する。

QR生成、描画、保存の経路に外部API呼び出し・フォーム送信・外部送信処理はない。入力をURLパラメータやストレージに保持する処理もない。初期ページ・静的アセットの取得や利用者がGitHubリンクを開く操作は別途通信する。

## QR生成

`generateQr` は `empty` / `success` / `too-long` / `error` の判別可能な結果を返す。成功時はバージョン、モジュール数、行列を保持する。

誤り訂正レベルLで、文字数指示子のビット幅が異なるVersion 1〜9、10〜26、27〜40を順に探索する。各範囲の上限で生成可能か判定し、可能な範囲内で二分探索する。node-qrcodeによるセグメント最適化を利用する。漢字専用モードは使わず、UnicodeはUTF-8で扱う。最大数字容量7,089文字を超える入力は先に除外し、それ以外は実際の符号化容量で判定する。

SVGとPNGは同じ行列・4モジュールの余白を使用する。PNGの倍率は余白込みの寸法で512px以上となる最小整数を選ぶ。

## レイアウト

- 共通外枠は最大幅1180px、PCの左右余白28px・ヘッダー78px・フッター80px以上。
- PC（900px以上、hover可能、fine pointer）ではQR左・入力右。
- モバイルではQR上・入力下。ヘッダー52px、左右余白12px、パネル間隔8px。QR表示幅は画面幅とビューポート高さから112〜320pxを目安に制限し、入力欄が残りの高さを使う。
- 低い画面やキーボード・エラー表示時に操作を妨げないよう、必要に応じてページスクロールを許容する。長文は入力欄内でスクロールする。
- `prefers-color-scheme` に従い配色を切り替える。QR自体は常に白背景・黒モジュールとする。

## テスト

Node標準のテストランナーで生成・最小バージョンの境界、SVG/PNGの描画寸法と保存経路を確認する。ブラウザの実表示・読み取り・端末依存の保存動作は [開発手順](DEVELOPMENT.md) の確認手順で検証する。
