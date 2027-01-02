# dsh-click

> 讓模型看見螢幕、動手操作——每個變更動作都經審批，每次觀察與操作皆留審計。

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-click
```

## 簡介

`dsh-click` 是面向 DeepSeek Harness 的 Windows 原生桌面控制外掛。它透過 Windows UI Automation（UIA）無障礙樹與視窗截圖讓模型看見桌面狀態，再透過受審批保護的點擊、輸入、捲動、快捷鍵與應用啟動工具完成視窗級互動，並將每次觀察與動作寫入會話審計事件。

> 與官方內建 Computer Use（`ui-cua`）的關係：自 DSH `0.3.0-rc.3` 起官方內建 `ui-cua` 預設於 Windows 與 macOS 開啟。`dsh-click` 保留三項差異化安全約束：`basedOn` 新鮮度拒絕、程序身分雙校驗（`PROCESS_CHANGED`）與預設不搶前景（`focusFallback: never`）。

## 快速上手

1. 安裝外掛到目標 profile：

```sh
dsh plugin --profile web add dsh-click
```

2. 重啟對應的 DSH profile，使 9 個桌面觀察與操作工具註冊生效。
3. 在會話中先發一條唯讀指令（如呼叫 `app_list` 與 `screen_read`）取得 `observationId`，再基於該 `observationId` 觸發點擊或輸入，並在審批卡片中確認寫入操作。

## 核心能力

- **無障礙樹 + 像素雙通道觀察**：`screen_read` 擷取視窗控制項層級與元素 ID，`screen_shot` 抓取目標視窗或螢幕圖像，純文字與多模態模型皆可使用。
- **`basedOn` 新鮮度門禁**：變更動作必須引用最近一次觀察的 `observationId`；若像素或無障礙樹發生顯著變化，動作會直接拒絕並要求重新觀察。
- **程序身分雙校驗**：執行前核對目標視窗的 PID 與可執行檔路徑，若視窗控制代碼遭替換或切換程序，立即回傳 `PROCESS_CHANGED`。
- **預設不搶前景與審批門禁**：`focusFallback` 預設為 `never`；所有寫入動作預設經 `requireApproval` 審批，並記錄 `dsh-click/observed` 與 `dsh-click/action` 審計事件。

## 工作原理

![dsh-click 工作流程](docs/assets/dsh-click-flow-v5-light.svg)

每次互動遵循「觀察 → 校驗 → 審批 → 執行 → 審計」閉環：唯讀工具產生帶時間戳與快照摘要的 `observationId`，寫入工具進入 Windows UIA helper 前依序校驗觀察時效（`maxObservationAgeMs`）、像素/樹漂移（`staleCheckPixels` / `staleCheckTree`）、程序身分與審批策略，最後回寫會話日誌。

## 命令、工具與界面

| 工具名稱 | 類型 | 審批 | 作用說明 |
| --- | --- | --- | --- |
| `screen_shot` | 唯讀觀察 | 否 | 擷取指定視窗或螢幕圖像並產生 `observationId` |
| `screen_read` | 唯讀觀察 | 否 | 讀取目標視窗的 Windows UIA 無障礙控制項樹 |
| `screen_find` | 唯讀觀察 | 否 | 依名稱、控制項類型或屬性檢索視窗內元素 |
| `app_list` | 唯讀觀察 | 否 | 列出目前桌面可見視窗、標題與程序資訊 |
| `click` | 寫入動作 | 是 | 基於 `basedOn` 觀察點擊指定控制項或座標 |
| `type` | 寫入動作 | 是 | 向目標控制項輸入文字內容 |
| `scroll` | 寫入動作 | 是 | 在目標視窗或控制項區域執行捲動 |
| `key` | 寫入動作 | 是 | 送出組合鍵或功能鍵 |
| `app_launch` | 寫入動作 | 是 | 啟動指定的本機桌面應用程式 |

## 設定

以下列出最常用的 8 個核心設定鍵；完整 17 個設定鍵與預設值請見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `requireApproval` | `boolean` | `true` | 是否對所有寫入動作強制要求使用者審批 |
| `autoApproveWindows` | `string[]` | `[]` | 允許免審批操作的視窗標題/程序白名單 |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | 目標視窗不在前景時的焦點處理策略 |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | 觀察回傳中附帶截圖資料的策略 |
| `staleCheckPixels` | `boolean` | `true` | 執行前校驗目標區域像素是否已漂移 |
| `staleCheckTree` | `boolean` | `true` | 執行前校驗無障礙控制項樹結構是否已變更 |
| `maxObservationAgeMs` | `number` | `15000` | `observationId` 允許複用的最長有效時間（毫秒） |
| `auditSessionEvents` | `boolean` | `true` | 是否向會話寫入觀察與動作審計事件 |

## 安全邊界、權限與已知限制

- **聲明權限**：`fs:read`、`subprocess:spawn`（僅拉起 Windows UIA helper）、`session:append`、`network:none`、`native-code:none`。
- **平台限制**：僅支援 Windows（`platforms: ["win32"]`）；macOS 與 Linux 不會啟用。
- **權限隔離**：受 Windows UIPI 限制，一般權限執行的 DSH 無法向管理員提權視窗傳送輸入或點擊。

## 兼容性

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 平台 `win32` · 協定 `harness-profile` · 授權條款 `Apache-2.0`

## 擴展與進階

- **按視窗白名單精細放行**：在自動化測試場景中，可透過 `autoApproveWindows` 僅對特定測試視窗放行。
- **搭配審計日誌覆盤**：開啟 `auditSessionEvents` 後，所有 `dsh-click/observed` 與 `dsh-click/action` 事件皆隨會話保存。

## FAQ

**Q：同時開啟官方 `ui-cua` 與 `dsh-click` 會衝突嗎？**  
不會造成程序崩潰，但兩套工具功能重疊；若偏好 `dsh-click` 的 `basedOn` 與程序雙校驗，可在 profile patch 中將 `ui-cua` 的 `config.enabled` 設為 `false`。

**Q：為何點擊提示 `PROCESS_CHANGED` 或觀察過期？**  
表示觀察到執行期間目標視窗程序已切換、畫面大幅變化或超過 `maxObservationAgeMs`，重新觀察後再執行即可。

## 生態與互操作

`dsh-click` 屬於 PerryLink DSH 外掛家族，完整家族目錄請見 [docs/family.md](docs/family.md)。

## 開發與許可證

```sh
pnpm install
pnpm run check
```

基於 [Apache-2.0](LICENSE) 授權條款開源。
