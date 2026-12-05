# おたよりAI：検索流入と運用の確認手順（2026年12月5日）

## Google Search Console（①）
GSC Wizardの外部連携はサブスクリプションが無効で、現在の検索数や登録ページ数は自動取得できませんでした。以下は公式Search Consoleで確認する手順です。

1. https://search.google.com/search-console を開いてプロパティ https://otayori-ai.pages.dev/ を選択
2. 「インデックス作成」→「ページ」で登録済みと未登録のページ数と理由を見る
3. 「サイトマップ」で https://otayori-ai.pages.dev/sitemap.xml が登録済みなら、重複して送信しない
4. 「検索パフォーマンス」→「検索結果」を過去28日間にし、クエリとページ別の表示回数を確認
5. 16ページ全てが登録されるとは限らない。検索順位・登録時期は保証できない

## 無料の週次SEO監査（⑧）
GitHub Actionsの「おたよりAI SEO無料監査」を毎週月曜10:17（日本時間）に実行する設定。GitHub側の遅延・無効化が起こることがあります。手動はActions→ワークフロー→Run workflow。
静的な16 URLの存在・canonical・title・description・見出し・リンク・JS構文・画像と、週次の公開HTTP 200/404をチェック。Googleの順位を自動取得する仕組みではありません。

## 匿名の操作回数（⑤）
Cloudflare D1コンソールでAI_RATE_DBのDBを選び、次のSQLを実行できます。
```sql
SELECT day, event, SUM(total) AS actions
FROM site_usage_daily
WHERE day >= date('now', '-7 days')
GROUP BY day, event
ORDER BY day DESC, event;
```
集計対象はページ種類・固定操作名・日付だけです。本文・検索語・名前・生IPは集計テーブルに保存しません。Do Not Track / GPCを尊重し、APIが失敗しても文章の作成は動きます。

## 成果の検証
過去のスクショは表示8・クリック0・平均38位でしたが、現在の値は未確認です。7日・28日で検索表示、クリック、ページ別流入、操作回数をそれぞれ確認してください。実利用者数と操作回数は同義ではありません。

## 追加のSEO・機能チェック
- https://pagespeed.web.dev/ に `https://otayori-ai.pages.dev/` を入れ、モバイルのLCP/INP/CLSを確認する（改善したと推測せず実測する）。
- `/monthly-examples` と `/annual-schedule` が表示できること、月別リンクが例文フォームに対象月を反映することを確認する。
- 11テーマでPDF印刷（ブラウザ側でPDF保存）、PNG画像保存、自動プレビュー、任意の保存/復元が動くか確認する。
- 利用集計画面は `USAGE_ADMIN_TOKEN` の設定後に `/stats` でアクセス。未設定ではデータを公開しない。
- 「役に立った／改善してほしい」の入力内容は固定の2択。個人情報を送信しない。
