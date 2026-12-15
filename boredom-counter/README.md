# 無聊指數計數器

**文件版次：V1.2.0**  
**最後更新：2026-12-15**

## 文件導覽

1. 專案摘要
2. 現行功能規格
3. 狀態與程式邏輯
4. 技術架構與執行方式
5. 驗收測試
6. 版本歷程
7. 開發日誌索引
8. 部署資訊

## 1. 專案摘要

以原生 HTML、CSS、JavaScript 製作的極簡互動計數器。正式畫面只顯示一行動態提示、一個計數數字及單一圓形按鈕；不使用前端框架、後端或第三方依賴。

## 2. 現行功能規格（V1.2.0）

### 2.1 第一次完成 100 次之前

| 計數 | 顯示文字 |
| ---: | --- |
| 0 | 按按看按鈕，反正你也沒事做 |
| 10 | 不切換為主管文案，沿用上一個提示 |
| 20 | 你挺無聊的 |
| 50 | 你不會想把這個計數器按爆吧 |
| 80 | 沒人告訴你按到100時有驚喜? |
| 100 | 啟用 flag；主管提示立即取得顯示優先權 |

### 2.2 第一次完成 100 次之後

只要第一次到達 100，系統便設定 `hasReached100 = true`。此後不論數字是多少，文字一律顯示：

**主管你看他！他在摸魚！**

| 後續狀態 | 數字顯示 | 提示文字 |
| --- | ---: | --- |
| 第一次到達 100 | 100 | 主管你看他！他在摸魚！ |
| 100 後等待 2 秒 | 100 | 主管你看他！他在摸魚！ |
| 自動歸零 | 0 | 主管你看他！他在摸魚！ |
| 再次點擊 | 1～99 | 主管你看他！他在摸魚！ |
| 後續再次到達 100 | 100 | 主管你看他！他在摸魚！ |
| 後續再次歸零 | 0 | 主管你看他！他在摸魚！ |

到達 100 後的 2 秒內仍然鎖定額外點擊，防止計時器完成前計數超出上限。

### 2.3 重新整理頁面

目前 flag 僅存在 JavaScript 記憶體中，重新整理會回到 count = 0、hasReached100 = false。跨重新整理保存解鎖狀態不在本版範圍內。

## 3. 狀態與程式邏輯

### 3.1 flag 定義

```js
let hasReached100 = false;
```

第一次達到 100 時改為 true。此 flag 在自動歸零流程中不會被重設。

### 3.2 顯示優先順序

```js
function render() {
  countOutput.textContent = String(count);

  if (hasReached100) {
    messageOutput.textContent = supervisorMessage;
    return;
  }

  if (messages.has(count)) {
    messageOutput.textContent = messages.get(count);
  }
}
```

先檢查 flag，再檢查一般提示門檻。因此 flag 啟用後，任何數字均不會覆蓋主管文案。

### 3.3 啟用時機

```js
if (count === 100) {
  hasReached100 = true;
}
render();
```

啟用動作安排在第 100 次點擊的 render 之前，所以第 100 次點擊當下就顯示主管文案。

## 4. 技術架構與執行方式

- 結構：HTML5
- 樣式：CSS3（暗色主題、圓形按鈕、響應式排版）
- 互動：原生 JavaScript
- 可及性：aria-live、鍵盤焦點、prefers-reduced-motion
- 計時：window.setTimeout，延遲 2000 ms 自動歸零
- 執行：可直接以 Chrome、Edge、Firefox 或 Safari 開啟 `index.html`

可選擇使用 Python 本機伺服器：

```bash
python -m http.server 8000
```

然後開啟 http://localhost:8000 。

## 5. 驗收測試

| 測試項目 | 預期結果 |
| --- | --- |
| 初次載入 | 0 與初始提示 |
| 第一次到 10 | 不顯示主管提示 |
| 第一次到 20／50／80 | 顯示各自一般提示 |
| 第一次到 100 | 啟用 flag，當下顯示主管提示 |
| 100 等待期間連點 | 數字維持 100 |
| 等待滿 2 秒 | 數字歸零，主管提示維持 |
| 解鎖後數字 1／10／20／50／80 | 一律顯示主管提示 |
| 第二輪再次到 100 | 顯示主管提示，並再次進行 2 秒重置 |
| 第二輪歸零 | 數字 0，主管提示維持 |
| 重新整理 | flag 清除，回到初始狀態 |

自動化邏輯測試位於 `tests/logic.test.cjs`，執行指令：

```bash
node tests/logic.test.cjs
```

## 6. 版本歷程

| 版次 | 日期 | 變更摘要 |
| --- | --- | --- |
| V1.0.0 | 2026-12-15 | 初版：基本點擊計數、門檻文案、100 次後延遲歸零。 |
| V1.1.0 | 2026-12-15 | 介面精簡為動態提示、數字及單一圓形按鈕；調整第二輪提示流程。 |
| V1.1.1 | 2026-12-15 | 設定 GitHub Pages workflow，修正 Pages 啟用與 artifact 名稱問題。 |
| V1.1.2 | 2026-12-15 | 排除 Pages 404：確認部署 artifact 根目錄，修正站台網址路徑。 |
| **V1.2.0** | **2026-12-15** | **功能修正：新增 hasReached100 flag。第一次達到 100 後，不論目前計數值為何，提示固定顯示主管文案。增加自動化測試並整理文件。** |

## 7. 開發日誌索引

| 日誌編號 | 對應版次 | 主題 |
| --- | --- | --- |
| DL-001 | V1.0.0 | 初版需求、介面與核心計數流程 |
| DL-002 | V1.1.0 | 畫面精簡與互動流程調整 |
| DL-003 | V1.1.1 | GitHub Pages 部署設定與錯誤排除 |
| DL-004 | V1.1.2 | GitHub Pages 404 路徑錯誤除錯 |
| DL-005 | V1.2.0 | flag 解鎖主管提示與自動化回歸測試 |

### DL-001｜V1.0.0：初版建置

- 建立一個極簡互動網頁，畫面由一行提示、一個數字及一顆圓形按鈕組成。
- 點擊按鈕每次增加 1；初始值為 0。
- 原始門檻文案為 0、10、20、50、80、100。
- 到達 100 後等待 2 秒，自動歸零。
- 使用原生 HTML、CSS、JavaScript，不需框架、後端或 API。

### DL-002｜V1.1.0：介面與互動流程調整

- 正式畫面移除標題、說明標籤、進度條及非必要文字，只留下核心三個元素。
- 使用者要求到達 100 後呈現完成訊息，再等待 2 秒歸零。
- 原先第二輪到達 10 時顯示主管摸魚文案。
- 加入 100 達標期間的點擊鎖定。
- 保留 aria-live、鍵盤焦點、手機響應式及減少動態效果支援。

### DL-003｜V1.1.1：GitHub Pages 部署設定

- 將 repository `HenryMinla/FoodWheelApp` 設為 Public。
- 新增 `.github/workflows/deploy-pages.yml`，以 `boredom-counter/` 作為 Pages artifact 輸入目錄。
- 首次部署因 Pages 尚未啟用而失敗。
- 其後修正 artifact 名稱，讓 Upload Pages Artifact 與 Deploy Pages 使用相同的預設名稱 `github-pages`。
- Workflow commit：`532ae3a33b88a61ce96401fe1068c6ba577758ae`；run `49501040709` 回報成功。

### DL-004｜V1.1.2：GitHub Pages 404 路徑除錯

- 使用者回報網站顯示 GitHub Pages 404。
- 確認 workflow 將 `boredom-counter/` 內容直接放到 artifact 根目錄。
- 先前網址多加了 `/boredom-counter/`，與實際部署路徑不符。
- 正確網站入口為 https://henryminla.github.io/FoodWheelApp/。
- 此次修正的是網址與文件，HTML 及 workflow 本身無須變更。

### DL-005｜V1.2.0：flag 解鎖主管提示（2026-12-15）

**需求變更**

- 主管文案不再由「計數恰好等於 10」單獨觸發。
- 必須先完成第一次 100 次，才啟用主管提示。
- flag 啟用後，無論計數值為何，所有狀態都顯示「主管你看他！他在摸魚！」。
- 第 100 次點擊當下即啟用 flag；100 後 2 秒歸零時，flag 不重設。
- 本版維持重新整理回到初始狀態的既有設計。

**實作方式**

- 新增 `hasReached100` 布林 flag，初始為 false。
- count 首次增加到 100 時，設定 flag 為 true。
- render() 將 flag 判斷放在一般門檻文案之前，確保主管提示具最高優先權。
- 自動歸零後再次呼叫 render()，因此主管提示繼續保持。

**檢查項目**

- 第一次到 10 不啟用主管提示。
- 第一次到 100 啟用主管提示。
- 100 後自動歸零，提示仍保持。
- 解鎖後數字 1、10、20、50、80、100 都保持主管提示。
- 100 等待期間點擊鎖定仍有效。
- 重新整理後 flag 回到 false。

## 8. 部署資訊

GitHub Pages workflow 將 `boredom-counter/` 內的內容打包為網站根目錄。

網站入口：https://henryminla.github.io/FoodWheelApp/

注意：網址後面不要再加上 `/boredom-counter/`。

- Repository：https://github.com/HenryMinla/FoodWheelApp
- 原始碼：https://github.com/HenryMinla/FoodWheelApp/tree/main/boredom-counter
- Workflow：https://github.com/HenryMinla/FoodWheelApp/blob/main/.github/workflows/deploy-pages.yml
