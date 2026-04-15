# Tasks: add-web-ui

## Implementation

- [x] 建立 `package.json`，宣告依賴 (`express`, `multer`) 與 `start` script
- [x] 建立 `.gitignore` 排除 `node_modules/` 與 `.tmp/`
- [x] 建立 `server.js`：Express app、bind `127.0.0.1:3000`、靜態 `public/`
- [x] 實作 `POST /compress`：multer 接收上傳、spawn `./compress.sh`、回傳 JSON
- [x] 實作 `GET /download/:id`：以 Content-Disposition 串流回傳壓縮後檔案
- [x] 建立 `public/index.html` + `public/styles.css`：拖放區、CRF 輸入、按鈕、狀態區、下載連結
- [x] 建立 `public/app.js`：拖放事件、FormData fetch 上傳、進度與狀態渲染、錯誤顯示
- [x] 啟動時建立 `.tmp/uploads/` 與 `.tmp/outputs/` 目錄（不自動清理舊檔）
- [x] 後端錯誤處理：ffmpeg 缺失、檔案過大、腳本非零退出皆回傳語意化錯誤訊息
- [x] 啟動完成後依平台呼叫 `open` / `xdg-open` / `start` 自動開啟瀏覽器
- [x] 前端在壓縮進行中禁用「開始壓縮」按鈕，避免並發提交

## Testing

- [x] Lint / validate：執行 `npm run lint`（以 `node --check server.js && node --check public/app.js` 作為輕量語法檢查指令）
- [x] Unit test：為純函式（檔名衍生、CRF 驗證等）建立測試並執行 `npm test`（使用 node 內建 `node:test`）

## Verification

- [x] `npm start` 後在瀏覽器拖放一個 `.mov` 完整走完上傳→壓縮→下載流程
- [x] 直接從終端機執行 `./compress.sh 競品測試1.mov` 仍正常運作（CLI 行為未被破壞）
- [x] 嘗試輸入超出範圍的 CRF（如 5、99）確認被前端阻擋且後端會驗證
- [x] 確認伺服器只監聽 127.0.0.1，無法從區網其他機器存取
