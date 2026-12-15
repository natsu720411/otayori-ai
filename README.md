# まいにちシート

無料で使える5つの表・チェックリスト作成ツール。2026年12月15日にVercelで初版を公開しました。

公開サイト： https://mainichi-sheet-jp.vercel.app/

## 収録ツール

- `toban.html` 掃除・ゴミ当番表：回数を公平に割り当てる
- `packing.html` 旅行・日帰り・防災用の持ち物チェックリスト
- `attendance.html` イベント・PTA出欠確認表
- `calendar.html` 月間カレンダー
- `submission.html` 提出物・持ち物の確認表

ブラウザ内だけで処理し、個人情報をサーバーへ送信しません。印刷・PDF保存はブラウザの印刷画面から行い、CSVはExcelの数式注入対策をしています。外部依存パッケージはありません。

## ソースの保管とデプロイ

このGitHubリポジトリの `mainichi-sheet-site` ブランチが**まいにちシート専用のソース**です。既存のおたよりAIの `main` ブランチは変更しません。

Vercelのプロジェクトはチーム `kimikey` 内の `mainichi-sheet-jp`（`prj_zuBIBMIuPIAbOYHLdFMZdGbvGqG1`）。初版はVercel APIへのファイル送信で公開しました。**現在はGitHubとの自動デプロイ連携を設定していないため、以後のGitHub編集が自動で本番反映されるわけではありません。** デプロイ時はこのブランチの12ファイル（READMEやtestsなどを除く）をVercelへアップロードし、production READYを確認してください。

## SEO・比較

サイトマップは https://mainichi-sheet-jp.vercel.app/sitemap.xml にトップ＋5ツールの合計6URLを記載。構造化データ・canonical・robots.txt・404ページを設定済み。

Google Search Consoleのプロパティを新規登録して所有権確認を行ってください。Search Consoleの表示回数・クリック数はこのリポジトリやVercelからは直接取得できません。

28日後（2027-01-12）と60日後（2027-02-13）に、元の「おたよりAI」と別々の指標として比較します。登録ページ数、表示回数、クリック、上位クエリ、実用性を確認します。閲覧者が増える保証はありません。

## 開発確認

`node tests/smoke.cjs` でHTML/JS/SEOの静的検査と当番ローテーション、月間カレンダー、CSVエスケープの基本チェックができます。
