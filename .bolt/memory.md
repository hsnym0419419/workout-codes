# Project memory

## Product intent & audience

- ワークアウト記録・習慣化を支援する Expo（React Native, SDK 54 / RN 0.81.5）製モバイルアプリ
- ユーザーはワークアウト履歴を端末内で完結して管理（プライバシー重視）
- 対応言語：日・英・仏・西・中文の5言語（初回起動時は端末言語を検知、対応外は英語。設定での選択を優先）

## Brand personality & voice

- 開発・やり取りは日本語で実施
- 完了報告は箇条書き（必要に応じ表）で簡潔にまとめる文体

## Visual design & UX direction

- 履歴タブ：新しい順に最大50件表示、グラフ併設
- 通知機能あり（「今日すでにワークアウトしたか」を判定して表示）
- 通知勧誘画面：タイトル「Let us help you build the habit」、ボタン「Allow／許可する」
- バナー広告は通常フロー配置。コンテンツ・タブバーと重ならず、広告分のレイアウト余白を確保
- バナー読み込み失敗時は余白ごと非表示。エラーは console.warn でエラーコード・メッセージを出力
- ワークアウト中は種目画像を開始時に事前読み込みし、スピナーを出さない
- 回数カウンターは種目終了時に必ず目標数に到達する表示。最終種目の後は休憩を挟まず完了画面へ
- 「7分」固定の文言は廃止（各言語で実時間に応じた表記に修正済み）

## Decisions, constraints & rationale

- 履歴の保存先は `@react-native-async-storage/async-storage`（端末内）。レコード項目：`id`（アプリ側ランダム生成）, `date`, `completed`, `duration_seconds`, `exercises_completed`。履歴の「n/m exercises」の分母 m は記録時に保存したその回のメニュー種目数を使用（古い記録は完了数のみ表示）
- Supabase は完全削除済み。履歴データの外部送信なし。リワード広告も不要と判断し関連コード削除
- 設定画面：Privacy Policy 行は削除済み（プライバシーは ABOUT セクションのみ）。利用規約行も削除（公開ページは privacy と support のみ：`https://workout-app-website-np1h.bolt.host/#/privacy`）
- 本番広告ユニットID（パブリッシャー `ca-app-pub-2463212937075161`）：バナー `/1456159262`（ホームタブ下端）、インタースティシャル `/2371609511`（ワークアウト完了時・2回に1回）
- テスト広告IDへの切替は環境変数 `EXPO_PUBLIC_USE_TEST_ADS=true` のときのみ。`eas.json` に `testads` ビルドプロファイル追加済み（production を extends、env で同変数）。production プロファイルと `.env` には設定しない運用
- `eas.json` の `submit.production` に `ascAppId: "6785087372"`（既存設定は保持）。production プロファイルは `autoIncrement: true` + `ios: { "image": "latest" }`
- ATT：`requestTrackingPermissionsAsync()` を await してから `mobileAds().initialize()` を呼ぶ順序を確認済み。NSUserTrackingUsageDescription は日・仏・西・中文で設定済み
- iOS デプロイターゲット問題（Xcode アーカイブ時の IPHONEOS_DEPLOYMENT_TARGET エラー）を解消済み：`expo-build-properties@~1.0.10`（SDK 54互換）を plugins に追加し `deploymentTarget` を設定。SDK 54 の最低値は 15.1 のため 15.0 指定は設定エラーになる点を確認済み。設定は app.json プラグイン経由のため EAS prebuild 再生成後も維持される
- app.json：`expo-localization` プラグインに `supportedLocales`（5言語）設定、`ios.infoPlist` に `CFBundleAllowMixedLocalizations: true` を追加（ローカライズされた権限ダイアログのため）
- package.json：expo 54.0.37 / expo-constants 18.0.14 に更新、依存関係は整合済み
- `components/atoms/molecules/VideoPlayer.tsx`：文字列URIを expo-av の `{ uri: ... }` 形式に変換する型エラー修正済み（動作は不変）
- `.gitignore` に `.expo/` 追加済み。expo-doctor 18/18 合格、型チェック・ビルドエラーなし
- デバッグ用スタイルと `console.log` は一掃済み。残るログはエラー診断用警告のみ
- 既存デザインと修正対象外の動作・Android 設定は変更しない方針。一時生成の ios ディレクトリを直接修正せず、prebuild で再現可能な設定方法を採る

## Open questions & assumptions

- AsyncStorage のキー名・JSON 構造の詳細仕様は実装に準拠（文脈上未確認）
- app.json の Android 用 AdMob アプリ ID が Google テスト用のまま。Android 実機で本番広告を出すにはユーザー自身の Android アプリ ID への差し替えが必要（iOS は本番アプリ ID 済み）
- 15.1 へのデプロイターゲット引き上げ後の EAS iOS ビルド成功は未確認（要再ビルド）
- ネイティブ実機での動作（ATT日本語ダイアログ・通知ボタン・画像先読み）は実機ビルドで要確認
- `.env` に削除済み Supabase の古い設定が残存している可能性があり、整理推奨
- クラウド同期・バックアップが必要になった場合の方針は未定
- 利用規約ページが無いことへの対応はユーザーからの指示待ち