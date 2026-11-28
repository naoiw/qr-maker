# QR Maker

任意の文字列をブラウザ内でQRコードに変換し、PNG画像として保存できるWebツールです。

**公開URL:** https://naoiw.github.io/qr-maker/

## Education

[Educationページ](https://naoiw.github.io/qr-maker/education/) では、QR Model 2の構造、符号化、バージョンと容量、誤り訂正、生成・読み取りの流れを学べます。実際のQR行列の領域を強調表示したり、入力と誤り訂正レベルを変えて比較できます。ヘッダーのMaker / Educationでページを移動できます。

## 使い方

1. テキスト入力欄にURLや任意の文字列を入力すると、QRコードがリアルタイムで更新されます。
2. QRコードを読み取るか、必要に応じて「PNGを保存」を押します。
3. 文字列が容量を超えた場合はエラーが表示されます。入力を短くすると再生成されます。

PCでは左にQRコード、右に入力欄を表示します。スマートフォンではQRコードが上、入力欄が下になり、表示可能な高さに応じてQRサイズと入力欄を調整します。通常の縦画面では1画面で操作できる設計です。キーボード表示時や画面が極端に低い場合などはスクロールできます。端末のライト・ダーク設定にも対応します。

## QRコードとPNGの仕様

- QR Model 2（Version 1〜40）、誤り訂正レベルL。
- ライブラリのセグメント最適化に基づいて、格納可能な最小バージョンを選択します。
- 日本語や絵文字などのUnicodeはUTF-8で扱い、漢字専用モードは使いません。入力を切り詰めたりURLを正規化したりしません。
- 空入力・容量超過・生成失敗時はQRを表示せず、PNG保存を無効にします。
- PNGは白背景・黒モジュール、4モジュールの余白、整数ピクセル/モジュールで512px以上の正方形。ファイル名は `qr-code.png` です。
- QR生成と画像保存はブラウザ内で完結し、入力内容を外部へ送信・保存するサーバー処理や解析機能はありません。

QR生成には [node-qrcode](https://github.com/soldair/node-qrcode)（MIT）を使用します。

## 技術スタック

React 19 / TypeScript（strict）/ Vite / Node.js 26 / pnpm 9.14.2 / ESLint / GitHub Actions / GitHub Pages

## ローカル開発

Node.js 26とpnpm 9.14.2を用意してください。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

検証:

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## 開発・公開

本番ブランチは `main` です。変更は作業ブランチからPRを作成し、必須CIを通してマージします。GitHub Pagesはmainへのpushで自動デプロイされ、手動実行も可能です。

- [アーキテクチャ](docs/ARCHITECTURE.md)
- [開発・デプロイ・検証手順](docs/DEVELOPMENT.md)
- [共通開発規約](https://github.com/naoiw/.github)

## ライセンス

[MIT License](LICENSE)
