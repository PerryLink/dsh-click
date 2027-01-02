# dsh-click

> モデルに画面を見せ、安全に操作させる——すべての変更アクションに承認ゲートを設け、観察と操作を監査記録します。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-click
```

## 概要

`dsh-click` は DeepSeek Harness 向けの Windows ネイティブデスクトップ制御プラグインです。Windows UI Automation（UIA）アクセシビリティツリーとウィンドウスクリーンショットでデスクトップ状態を観察し、承認ゲート付きのクリック・入力・スクロール・キー送信・アプリ起動を実行して、すべての観察と操作をセッション監査イベントへ記録します。

> 公式内蔵 Computer Use（`ui-cua`）との関係：DSH `0.3.0-rc.3` 以降、`ui-cua` は Windows / macOS で既定有効です。`dsh-click` は `basedOn` 鮮度拒否、プロセス同一性の二重検証（`PROCESS_CHANGED`）、非干渉フォーカス（`focusFallback: never`）の 3 点で差別化されます。

## クイックスタート

1. 対象プロファイルへインストールします：

```sh
dsh plugin --profile web add dsh-click
```

2. 対象の DSH プロファイルを再起動し、9 つのデスクトップ観察・操作ツールを有効化します。
3. まず読み取り専用ツール（`app_list` や `screen_read`）で `observationId` を取得し、その ID を参照してクリックや入力を実行し承認カードで確認します。

## 主な機能

- **アクセシビリティツリー + ピクセルの二重観察**：`screen_read` で UIA コントロールツリーと要素 ID を抽出し、`screen_shot` で画像を取得します。
- **`basedOn` 鮮度ゲート**：変更操作は最新の `observationId` を必須とし、画面やツリーが変化した場合は拒否して再観察を求めます。
- **プロセス同一性の二重検証**：実行前に PID と実行ファイルパスを確認し、ウィンドウ差し替え時は即座に `PROCESS_CHANGED` を返します。
- **フォーカス非奪取＆承認監査**：`focusFallback` の既定値は `never`。書き込み操作は既定で `requireApproval` を経由し、`dsh-click/observed` と `dsh-click/action` を記録します。

## 動作の仕組み

![dsh-click ワークフロー](docs/assets/dsh-click-flow-v5-light.svg)

すべての操作は「観察 → 検証 → 承認 → 実行 → 監査」の順で進行します。書き込みツールは Windows UIA ヘルパー呼び出し前に有効期限（`maxObservationAgeMs`）、ピクセル／ツリー変化（`staleCheckPixels` / `staleCheckTree`）、プロセス同一性、承認ポリシーを順に検査します。

## コマンド・ツール・UI

| ツール名 | 種別 | 承認 | 説明 |
| --- | --- | --- | --- |
| `screen_shot` | 読み取り | 不要 | 指定ウィンドウまたは画面のスクリーンショットを取得し `observationId` を発行 |
| `screen_read` | 読み取り | 不要 | 対象ウィンドウの Windows UIA アクセシビリティツリーを読み取り |
| `screen_find` | 読み取り | 不要 | 名前・種別・属性からウィンドウ内要素を検索 |
| `app_list` | 読み取り | 不要 | 表示中のデスクトップウィンドウ一覧とプロセス情報を取得 |
| `click` | 書き込み | 必要 | `basedOn` 観察に基づき要素または座標をクリック |
| `type` | 書き込み | 必要 | 対象コントロールへテキストを入力 |
| `scroll` | 書き込み | 必要 | 対象ウィンドウまたは領域をスクロール |
| `key` | 書き込み | 必要 | ショートカットや機能キーを送信 |
| `app_launch` | 書き込み | 必要 | 指定したローカルデスクトップアプリを起動 |

## 設定

代表的な 8 つの設定キーを示します。全 17 キーの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

| 設定キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `requireApproval` | `boolean` | `true` | すべての書き込み操作にユーザー承認を必須とするか |
| `autoApproveWindows` | `string[]` | `[]` | 承認を省略できるウィンドウタイトル／プロセスのホワイトリスト |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | 対象ウィンドウが非アクティブ時のフォーカス制御 |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | 観察結果にスクリーンショット画像を添付する方針 |
| `staleCheckPixels` | `boolean` | `true` | 実行前に対象領域のピクセル変化を検査するか |
| `staleCheckTree` | `boolean` | `true` | 実行前に UIA コントロールツリー構造の変化を検査するか |
| `maxObservationAgeMs` | `number` | `15000` | `observationId` を再利用できる最大有効時間（ミリ秒） |
| `auditSessionEvents` | `boolean` | `true` | 観察・操作の監査イベントをセッションへ記録するか |

## セキュリティ境界・権限・既知の制限

- **宣言権限**：`fs:read`、`subprocess:spawn`（Windows UIA ヘルパー起動のみ）、`session:append`、`network:none`、`native-code:none`。
- **プラットフォーム制限**：Windows 専用（`platforms: ["win32"]`）。
- **権限分離**：Windows UIPI により、一般権限の DSH から管理者権限ウィンドウへ入力は送れません。

## 互換性

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC 対応） · Node `^24.22.3 || >=26.13.1` · プラットフォーム `win32` · プロトコル `harness-profile` · ライセンス `Apache-2.0`

## 拡張と応用

- **ウィンドウ単位のホワイトリスト**：テスト用ウィンドウのみ `autoApproveWindows` に登録し、他のウィンドウは厳格な承認を維持できます。
- **監査ログによる振り返り**：`auditSessionEvents` により `dsh-click/observed` と `dsh-click/action` がセッションに保存されます。

## FAQ

**Q：公式 `ui-cua` と併用しても衝突しませんか？**  
クラッシュはしませんが機能が重複するため、必要に応じてプロファイルパッチで `ui-cua` の `config.enabled` を `false` にしてください。

**Q：`PROCESS_CHANGED` や観察期限切れが出る理由は？**  
観察から実行までの間にプロセスが切り替わったか、`maxObservationAgeMs` を超過したためです。再観察してから実行してください。

## エコシステムと相互運用

`dsh-click` は PerryLink DSH プラグイン群の一員です。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
