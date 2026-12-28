# 日本妖怪学体系の計測と公開手順

フッターの「アクセス解析の設定」で許可を得てから GTM-5C8NB8QH を読み込み、MINA 共通の G-H8FLV1B8H1 に送ります。サイトは youkai、分類は culture、コンテンツ群は encyclopedia です。対象はサイトマップにある本番ページで、404、プレビュー、制作・検査用のアクセスを除外します。

| イベント | 条件と送信項目 |
| --- | --- |
| page_view | 同一ページの表示につき一度。公開パスから固定の content_id を生成 |
| youkai_category_select | カテゴリ選択、索引リンク、分類図の移動。固定の category_id と selection_source |
| encyclopedia_navigate | 別の公開ページへ移動。移動先は target_content_id、導線は navigation または content |
| encyclopedia_expand | 都道府県パネルを開いた操作。追加項目なし |
| reading_mode_select | プロフィールの読書表示。定義済みの reading_mode |
| map_filter | 地図の絞り込み。選択欄の固定名 filter_key のみ |
| share | リンクのコピー成功。copy_link と page |
| youkai_search_no_result / youkai_source_reader / youkai_source_open | [地図・原典リンクの集計条件](yokai-measurement.md)を参照 |

カテゴリの選択と通常のページ間移動は重複計上しません。本文、入力、検索語、検索語を変換したID、回答、個人情報、任意のリンク先、クエリ、フラグメントは送りません。公開前に GTM の自動ページビューと GA4 拡張計測の検索、フォーム、リンク先、履歴変更が停止しているか確認してください。

## 記事更新時の作業

1. 新規ページでは同じ階層の掲載済みページに合わせ、head の mina-measure.js と mina-consent.css、フッターの data-mina-consent を各一つだけ配置します。404 は対象外です。
2. 近現代妖怪は gendai-yokai.html と build-gendai-categories.py、紫波異聞は index.html と build-shin-tono.cjs、地図は build-yokai-registry.cjs の生成手順を守ります。
3. 公開URLを追加・削除したら sitemap.xml を更新し、python3 tools/sync-mina-pages.py を実行して mina-measure.js の許可リストを同期します。
4. python3 tests/launch-metadata.py と node tests/youkai-reader-metrics.cjs を実行し、各生成元の検査も行います。Pages の公開後は同意状態と転送先を確認し、GA4 の受信確認は別に記録します。
