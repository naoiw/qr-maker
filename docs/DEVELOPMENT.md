# 開発・デプロイ・検証

## 開発環境

- Node.js 26（`.nvmrc`）
- pnpm 9.14.2（`package.json` の packageManager）

```sh
npm install --global pnpm@9.14.2
pnpm install --frozen-lockfile
pnpm dev
```

pnpmが導入済みの場合、最初のコマンドは不要です。依存変更時のみ `pnpm install` でlockfileを更新します。`package-lock.json` は使用しません。

## GitHub FlowとCI

- `main` が唯一の本番ブランチです。作業ブランチからmainへのPRを作成します。
- Protect mainはPR必須、必須チェック `shared-check / validate`、force push・削除禁止です。
- `.github/workflows/ci.yml` はmain向けPR・mainへのpushで、SHA固定の共有Node CIを実行します。

PR作成前の確認コマンド:

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## GitHub Pages

- 公開URL: https://naoiw.github.io/qr-maker/
- Settings → Pages → Build and deployment → Source: GitHub Actions
- `.github/workflows/deploy-pages.yml` はmainへのpushで共有Vite Pagesワークフローを実行します。
- PRを開いただけでは公開しません。必要に応じて Actions → Deploy GitHub Pages → Run workflow → main で手動再実行できます。
- 共通ワークフローが公開用のVite base `/qr-maker/` を設定するため、通常は `vite.config.ts` にbaseを追加する必要はありません。
- マージ後はCI・デプロイの成功と公開URLを確認します。

公開サブパスでのローカル確認:

```sh
pnpm exec vite build --base=/qr-maker/
pnpm exec vite preview --base=/qr-maker/
```

プレビューの `/qr-maker/`（Maker）と `/qr-maker/education/`（Education）を開きます。Viteは両方のHTMLを出力します。共通ワークフローの運用変更が必要な場合は [共通セットアップガイド](https://github.com/naoiw/.github/blob/main/standards/NEW_WEB_APP_SETUP.md) を参照してください。現状developプレビューはありません。

## 回帰検証

| 確認項目 | 期待結果 |
| --- | --- |
| 空文字 | QR非表示、PNG保存無効 |
| hello | Version 1、21 × 21 |
| URL、日本語、絵文字、改行、空白 | 表示・保存QRを読み取ると入力と一致 |
| aを18文字 | Version 2 |
| aを2,953文字 / 2,954文字 | Version 40 / 容量超過エラー |
| 1を7,089文字 / 7,090文字 | Version 40 / 容量超過エラー |
| 容量超過後に短くする | エラーが消え、QRと保存ボタンが復帰 |
| PNG保存 | qr-code.png、512px以上、整数px/モジュール、4モジュール余白、読み取り可能 |
| PC（900px以上・hover可能・fine pointer） | QR左、入力右。横スクロールなし |
| スマホ縦画面（320×568、360×640、375×667、390×844、414×736 CSS px） | QR上、入力下。通常は1画面内。長文は入力欄内スクロール |
| スマホ横向き、キーボード表示、エラー | 必要な縦スクロールを許容し、操作・エラーが隠れない |
| Maker / Educationナビゲーション、Education直接アクセス・リロード | 正しいページ表示、現在位置の表示、Makerへ戻れる |
| Educationの領域選択・入力・L/M/Q/Hの切り替え | 色分け領域、実際のQRと数値が更新される。Makerの設定には影響しない |
| Educationのスマホ表示 | 目次・教材・表・演習が縦スクロールで利用可能 |
| ライト/ダーク設定 | UI配色が切り替わり、QRは白背景・黒モジュール |
| iOS Safari・Android Chrome | 入力、表示、保存、読み取りを確認 |
| DevTools Network | 初期アセット読込後、テキスト入力・生成・PNG保存で入力データの外部送信がない |

Networkの確認時はページを読み込んだ後、ログをクリアし、入力・QR生成・PNG保存を操作して新規通信を確認します。ソースレビューは通信機能が実装されていないことを確認する手段ですが、実ブラウザでの通信観測とは区別します。

実施した検証の環境・結果はPRまたはIssueに記録し、未確認のブラウザ・実機テストを成功として扱わないでください。

## 依存関係・開発規約

`.github/dependabot.yml` でnpm（pnpm）依存とGitHub Actionsを月次確認します。minor/patchはグループ化し、major更新は個別PRで検証します。自動マージはしません。GitHub側のDependency graph、Dependabot alerts、Dependabot security updatesはSettingsで確認してください。

CI・Pagesの共通ワークフロー参照SHAを更新する場合は、[naoiw/.github](https://github.com/naoiw/.github) のリリースを確認しPRで検証します。共通開発規約とAI向け指示は `AGENTS.md` を参照してください。
