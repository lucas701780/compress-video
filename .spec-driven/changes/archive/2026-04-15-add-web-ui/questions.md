# Questions: add-web-ui

## Open

<!-- No open questions -->

## Resolved

- [x] Q: 壓縮完成並下載後，是否要自動清理 `.tmp/` 內的上傳暫存檔與輸出檔？還是保留供日後重複下載？
  Context: 影響後端是否需 TTL 清理機制。
  A: 不自動清除，保留檔案供重複下載；使用者可自行手動清理 `.tmp/`。

- [x] Q: 是否需要支援同時上傳多個影片排隊壓縮，或僅限一次處理一個檔案？
  Context: 影響前端 UI 與後端是否需要工作佇列。
  A: 一次只處理一個檔案；壓縮中時前端 MUST 禁用「開始壓縮」按鈕避免並發。

- [x] Q: 啟動 `npm start` 後是否要自動在瀏覽器開啟頁面？
  Context: 體驗較好但需處理跨平台。
  A: 是，啟動後自動開啟預設瀏覽器至 `http://localhost:3000`（macOS 用 `open`，Linux 用 `xdg-open`，Windows 用 `start`）。
