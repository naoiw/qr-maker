# QR Maker

任意の文字列をブラウザ内でQRコードに変換するWebツールです。

## 公開URL

公開予定: https://naoiw.github.io/qr-maker/ （本番公開は承認後）

## 主な機能

- 任意のテキスト・URLをリアルタイムでQRコードへ変換
- 格納できる最小バージョンを自動選択（誤り訂正レベルL）
- 容量超過・生成失敗時のエラー表示
- PNG画像としてダウンロード（qr-code.png）
- PC・スマートフォンに対応
- ブラウザ内で処理し、入力内容を外部に送信しない

## QRコードの仕様

誤り訂正レベルL、Version 1〜40からライブラリのセグメント最適化に基づき格納可能な最小バージョンを選択します。日本語・絵文字などのUnicodeはUTF-8で扱い、漢字専用モードは使用しません。格納上限を超えた場合、文字列を切り詰めずエラーを表示します。PNGは512px以上の正方形で、4モジュールの余白を設けます。

QR生成には [node-qrcode](https://github.com/soldair/node-qrcode)（MIT）を利用しています。

## 技術スタック

- React 19 / TypeScript（strict）/ Vite
- Node.js 26 / **pnpm 9.14.2**
- ESLint / GitHub Actions / GitHub Pages

## ローカル開発

```bash
pnpm install --frozen-lockfile
pnpm dev
```

pnpmが未インストールの場合は、最初に `npm install --global pnpm@9.14.2` などで導入してください。

変更時のチェック：

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

依存関係を追加・更新した場合は`pnpm install`を実行し、`pnpm-lock.yaml`もコミットしてください。`package-lock.json`は使用しません。

## 公開と開発フロー

- 原則`main`を本番とし、作業ブランチで開発してPRを作成します。
- `develop`によるプレビューは必要なリポジトリにだけ追加します。
- Pagesを利用する場合は **Settings → Pages → Build and deployment → GitHub Actions** を設定し、Actionsの`Deploy GitHub Pages`を手動実行してください。テンプレート自体は自動公開しません。
- この雛形のCI・Pagesは`naoiw/.github`の共通ワークフローをSHA固定で参照します。
- **main保護、Pagesの自動デプロイ化、developプレビューの追加手順**は [開発・デプロイ](docs/DEVELOPMENT.md#新しいリポジトリを作ったら) に記載しています。詳細なYAML例は [共通セットアップガイド](https://github.com/naoiw/.github/blob/main/standards/NEW_WEB_APP_SETUP.md) を参照してください。

## 依存関係の保守

- `.github/dependabot.yml` でpnpm依存とGitHub Actionsを**月次**確認します（pnpmのエコシステム名は`npm`）。
- minor/patch更新をまとめ、major更新は個別PRで検証します。**自動マージはしません**。
- GitHub側の`Dependency graph`、`Dependabot alerts`、`Dependabot security updates`は各リポジトリのSettingsで別途確認してください。
- 共通workflowのSHA更新は、`naoiw/.github` のリリースを確認したうえでPRで検証します。

## ドキュメント

- [アーキテクチャ](docs/ARCHITECTURE.md)
- [開発・デプロイ](docs/DEVELOPMENT.md)
- [共通開発規約](https://github.com/naoiw/.github)

## ライセンス

[MIT License](LICENSE)。アプリの公開前に著作権者・年と外部素材のライセンスを確認してください。

