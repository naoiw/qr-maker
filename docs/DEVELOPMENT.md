# 開発手順

## 基本

Node.js 26 / pnpm 9.14.2 を使用します。pnpmが未導入の場合は `npm install --global pnpm@9.14.2` などで導入後、`pnpm install --frozen-lockfile` を実行してください。
`naoiw/.github` の共通規約に従い、ユーザーの個別指示と本リポジトリの設計を優先します。

- `main` を本番ブランチにします。
- 短命ブランチを作り、PRでmainへ統合します。
- 必要な場合だけ `develop` を導入し、本番/プレビューを分離します。
- PR前に `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build` を実行します。
- 依存変更後にはlockfileを更新し、CIでは `pnpm install --frozen-lockfile` を使用します。

## リポジトリ設定

GitHub PagesのSourceはGitHub Actions。Protect main（PR必須、`shared-check / validate`必須、force push・削除禁止）を設定済みです。初回手動公開と基本動作・PNG保存の確認は完了しています。

## GitHub Pages

`.github/workflows/deploy-pages.yml` からSHA固定の共有 `reusable-vite-pages.yml` を呼び出します。mainへのpushで自動公開し、手動実行も可能です。PRの作成だけでは本番公開されません。

公開先: https://naoiw.github.io/qr-maker/

### developプレビューを追加する

1. 本当に必要な場合だけ `develop` ブランチを作成します。
2. `.github/workflows/ci.yml` の `push.branches` と `pull_request.branches` をどちらも `[main, develop]` にします。workflow名の **`CI` を変えない**でください。
3. `.github/workflows/deploy-pages.yml` を、共有Pagesの `publish-preview: true` と、developのCI成功時のみ発火する `workflow_run` 構成へ変更します。**単にdevelop用の別Pagesデプロイを追加してはいけません。** 1つの成果物に本番とプレビューをまとめる必要があります。
4. 呼び出し側は `package-manager: pnpm`、`node-version: "26"`、`pnpm-version: "9.14.2"` を維持し、`preview-branch: develop`、`preview-subpath: develop` を設定します。
5. **Pagesワークフローはmainにも配置**します（`workflow_run` はデフォルトブランチに定義が必要）。main/develop両方のCIと、`/<repo>/`、`/<repo>/develop/` の表示を確認します。必要に応じてdevelopにもRulesetを設定します。

コピー可能な **pnpm対応の完全なYAML例** と安全条件（`workflow_run`の同一リポジトリ判定を含む）は [共通セットアップガイド](https://github.com/naoiw/.github/blob/main/standards/NEW_WEB_APP_SETUP.md#c-main本番--developプレビュー両方を同時公開) を参照してください。古いv1.0.0の例を使用せず、[推奨Workflow SHA](https://github.com/naoiw/.github/blob/main/versions/workflows.json) を確認してください。

### 公開時の注意

- 共通Pages Workflowは `vite build --base=/<repo>/` に相当する処理を行います。通常のProject Pagesでは `vite.config.ts` のbase変更は不要ですが、アプリが記述した絶対アセットパスには注意してください。
- rootサイトや独自ドメインでは `base-path` 入力とPagesドメイン設定を公開先に合わせてください。
- PRで非公開の構成検証をする場合は `dry-run: true` を使用します。dry-runでも呼び出し側にPages用権限の宣言が必要です。
- SPAの直リンク/リロード、PWAキャッシュ、静的公開物への個人情報混入を個別に検証してください。

## AI指示

`AGENTS.md` などのAIルールを `naoiw/.github` の同期テンプレートから導入します。プロジェクト固有の指示は管理領域の外に記述します。

## Dependabot

`.github/dependabot.yml` はこのテンプレートから作成した新規リポジトリにも複製されます。pnpm管理の依存は `package-ecosystem: npm` で更新確認し、minor/patchのみグループ化、majorは個別PRにします。GitHub Actionsも月次確認します。**自動マージはしません**。

GitHub Settings → Advanced Security で `Dependency graph`、`Dependabot alerts`、`Dependabot security updates` が有効か確認します。共通workflowの参照SHA変更は、`naoiw/.github` の新しいリリースと動作検証を確認してから採用します。

## QR Makerのリリース検証

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm dev
```

| 確認項目 | 期待結果 |
| --- | --- |
| 空文字 | QRを表示せずPNG保存は無効 |
| hello | Version 1、21 × 21 |
| URL、日本語、絵文字、改行、前後の空白 | 入力を変更せず生成し、読み取り結果が一致 |
| a を18文字 | Version 2以上の最小バージョン |
| a を2,953文字 / 2,954文字 | Version 40 / 容量超過エラー |
| 1 を7,089文字 / 7,090文字 | Version 40 / 容量超過エラー |
| 容量超過後に短い文字列に変更 | エラーが消え、正しいQRが再表示される |
| PNG保存 | qr-code.png、512px以上の正方形、4モジュール以上の余白、実際に読み取り可能 |
| PC幅（900px以上・マウス操作） | 左にQRとPNG保存、右に入力欄。横スクロールなし |
| スマートフォン縦画面（320×568、360×640、375×667、390×844、414×736 CSS px） | 上にQRとPNG保存、下に入力欄。通常状態ではヘッダーからフッターまで1画面に収まり、長文は入力欄内でスクロール |
| スマホ横向き・キーボード表示・容量超過 | 操作・エラー表示を隠さず、必要なら縦スクロールを許容。横スクロールなし |
| iOS Safari・Android Chrome | 実機で入力、表示、保存、保存画像の読み取りを確認 |
| DevTools Network | 初期静的アセット取得後、入力・生成・保存で入力データの通信なし |

公開用のサブパスをローカルで確認する場合:

```sh
pnpm exec vite build --base=/qr-maker/
pnpm exec vite preview --base=/qr-maker/
```

プレビューURLの /qr-maker/ を開き、画面・静的アセット・QR生成・PNG保存を確認する。
検証結果は実施環境とともにPRに記録し、未実施の実機検証は未確認と明記する。
mainにマージした後、Deploy GitHub Pagesの実行結果と公開URLを確認する。必要に応じてmainから手動実行できる。
