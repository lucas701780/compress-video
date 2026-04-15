# Design: add-web-ui

## Approach

採用最小化 Node.js 後端 + 原生前端三檔架構：

- `server.js`：Express 伺服器，提供以下端點：
  - `GET /` 回傳前端頁面
  - `POST /compress`：以 `multer` 接收 multipart 上傳的影片，存到暫存目錄，
    讀取 form 欄位 `crf`，以 `child_process.spawn` 呼叫 `./compress.sh <tmp> <crf>`，
    壓縮完成後回應 JSON `{ downloadUrl, originalSize, compressedSize }`
  - `GET /download/:id`：依 id 串流回傳壓縮後檔案，下載完成後可選擇清理暫存
- `public/index.html` + `public/app.js` + `public/styles.css`：
  - 拖放區域（dragenter/dragover/drop 事件）
  - CRF 數字輸入（範圍 18–32，預設 28）
  - 「開始壓縮」按鈕，提交時用 `fetch` + `FormData` 上傳
  - 顯示上傳進度、壓縮中狀態、結果檔案大小與下載連結
- 暫存資料夾：`./.tmp/uploads/` 與 `./.tmp/outputs/`，啟動時建立
- 啟動指令：`npm start` → `node server.js`，預設監聽 `http://localhost:3000`

## Key Decisions

- **沿用 compress.sh**：避免在 Node 端重寫 ffmpeg 參數造成行為分歧；以 `spawn`
  呼叫並繼承 stdout/stderr 以便 debug
- **原生前端、無打包工具**：專案規模小，避免引入 webpack/vite 等增加維護成本
- **僅本地使用**：監聽 127.0.0.1 而非 0.0.0.0，避免將上傳端點暴露於區網
- **檔案大小限制**：multer 設定 2 GB 上限，避免意外大檔耗盡磁碟
- **依賴最小化**：僅 `express` 與 `multer` 兩個 production 依賴

## Alternatives Considered

- **Electron / Tauri 打包桌面應用**：使用體驗最佳但打包複雜、安裝包大、跨平台
  簽章成本高，對此情境過度
- **Python Flask 後端**：可行但專案已用 Bash + 單一 macOS 環境，引入 Python
  虛擬環境較 Node 麻煩，且 Node 安裝在前端開發中更普及
- **WebAssembly ffmpeg (ffmpeg.wasm) 純前端壓縮**：不需後端但效能差、大檔案
  記憶體吃緊，且無法重用既有腳本
