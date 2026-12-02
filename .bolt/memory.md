# Project memory

## Product intent & audience

- ワークアウト記録・習慣化を支援する Expo（React Native）製モバイルアプリ
- ユーザーは自身のワークアウト履歴を端末内で完結して管理することを希望（プライバシー重視）

## Brand personality & voice

- 開発・やり取りは日本語で実施
- 完了報告は要点を箇条書きで簡潔にまとめる文体

## Visual design & UX direction

- 履歴タブ：新しい順に最大50件表示、グラフ併設
- 画面デザイン・UX は今回の移行で変更なし（基準値として維持）
- 通知機能あり（「今日すでにワークアウトしたか」を判定して表示）

## Decisions, constraints & rationale

- ワークアウト履歴の保存先を Supabase から `@react-native-async-storage/async-storage`（端末内ストレージ）に完全移行
  - レコード項目：`id`（アプリ側ランダム生成）, `date`, `completed`, `duration_seconds`, `exercises_completed`
  - 履歴表示・今日のワークアウト判定もすべて端末内ストレージで完結
- Supabase 関連を完全削除（クライアント初期化処理・関連コード・環境変数・依存パッケージ・DB定義ファイル）
- 外部通信は AdMob（広告表示）のみ。履歴データの外部送信は一切なし
- 型チェック・ビルドがエラーなく通ることを確認済み
- デザイン・広告以外の既存動作は維持

## Open questions & assumptions

- AsyncStorage のキー名・JSON 構造の詳細仕様は今回の文脈から未確認（実装に準拠）
- AdMob の設定詳細・ID 管理方法は今回のスコープ外（未検証）
- 将来的にクラウド同期やバックアップが必要になった場合の方針は未定