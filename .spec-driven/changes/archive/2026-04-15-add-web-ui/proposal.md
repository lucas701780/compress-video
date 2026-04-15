# add-web-ui

## What

新增本地網頁 UI 介面，讓使用者透過瀏覽器拖放影片檔、選擇 CRF 值、按下按鈕觸發
壓縮，並在完成後直接從瀏覽器下載壓縮後的影片。底層仍透過呼叫現有 `compress.sh`
完成實際壓縮，UI 僅作為使用者操作層。

## Why

現有工具僅有命令列介面，需開啟終端機輸入路徑與參數，對非技術使用者不友善。
提供拖放式網頁 UI 可大幅降低使用門檻，同時保留既有腳本邏輯避免重複實作。

## Scope

In scope:
- 新增 Node.js + Express 本地伺服器 (預設 port，例如 3000)
- 提供單頁 HTML/CSS/JS 介面，支援拖放上傳、CRF 數值輸入、壓縮按鈕、進度/狀態顯示、下載連結
- 後端接收上傳檔案後呼叫 `compress.sh` 並回傳結果檔案
- 處理錯誤情況（無 ffmpeg、壓縮失敗、無檔案等）
- 一個 npm script 啟動伺服器（例如 `npm start`）

Out of scope:
- 公開部署或多使用者並發處理
- 帳號、權限、認證
- 前端框架（React/Vue 等），僅使用原生 HTML/JS
- 修改 `compress.sh` 既有壓縮邏輯
- 打包成桌面應用 (Electron/Tauri)

## Unchanged Behavior

- `compress.sh` 直接從命令列執行的行為與輸出檔案命名規則必須維持不變
- 既有專案目錄結構中的 `.mov` / `_compressed.mp4` 檔案不應被網頁 UI 移動或刪除
