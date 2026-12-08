# Project memory

## Product intent & audience

- ワークアウト記録・習慣化を支援する Expo（React Native）製モバイルアプリ
- ユーザーは自身のワークアウト履歴を端末内で完結して管理することを希望（プライバシー重視）

## Brand personality & voice

- 開発・やり取りは日本語で実施
- 完了報告は要点を箇条書きで簡潔にまとめる文体

## Visual design & UX direction

- 履歴タブ：新しい順に最大50件表示、グラフ併設
- 通知機能あり（「今日すでにワークアウトしたか」を判定して表示）
- バナー広告は absolute でなく通常フロー配置。コンテンツ・タブバーと重ならず、広告分のレイアウト余白を確保
- バナー読み込み失敗時は余白ごと非表示
- 広告読み込みエラーはエラーコード・メッセージを警告ログ（console.warn）に出力

## Decisions, constraints & rationale

- 履歴の保存先は `@react-native-async-storage/async-storage`（端末内）に完全移行済み
  - レコード項目：`id`（アプリ側ランダム生成）, `date`, `completed`, `duration_seconds`, `exercises_completed`
- Supabase は完全削除済み。履歴データの外部送信なし
- リワード広告は不要と判断し、関連コード・ファイルを完全削除
- 本番広告ユニットID（パブリッシャー `ca-app-pub-2463212937075161`）：
  - バナー `/1456159262`：ホームタブ下端
  - インタースティシャル `/2371609511`：ワークアウト完了時（2回に1回）
- テスト広告IDへの切替は環境変数 `EXPO_PUBLIC_USE_TEST_ADS=true` のときのみ
- `eas.json` にテスト広告用ビルドプロファイル `testads` を追加済み（`production` を extends、env で `EXPO_PUBLIC_USE_TEST_ADS: "true"`）。production プロファイルと `.env` には当該変数を設定しない運用
- `.env` に削除済み Supabase の古い設定が残存している可能性があり、次回作業時に整理推奨（アシスタントから指摘済み）
- ATT：`requestTrackingPermissionsAsync()` の結果を await してから `mobileAds().initialize()` を呼ぶ順序を確認済み
- デバッグ用スタイル（赤背景等）と `console.log` は一掃済み。残るログはエラー診断用警告のみ
- 型チェック・ビルドはエラーなし

## Open questions & assumptions

- AsyncStorage のキー名・JSON 構造の詳細仕様は実装に準拠（文脈上未確認）
- app.json の Android 用 AdMob アプリ ID が Google テスト用（`ca-app-pub-3940256099942544~3347511713`）のまま。Android 実機で本番広告を出すにはユーザー自身の Android アプリ ID への差し替えが必要（iOS は本番アプリ ID 済み）
- クラウド同期・バックアップが必要になった場合の方針は未定