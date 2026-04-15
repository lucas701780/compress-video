# Web UI Compression

### Requirement: Local Web Server

系統 MUST 提供一個透過 `npm start` 啟動的本地 HTTP 伺服器，預設綁定
`127.0.0.1:3100`（可透過 `PORT` 環境變數覆蓋），並 MUST NOT 監聽公開網路
介面。啟動成功後 SHOULD 自動以作業系統預設瀏覽器開啟該位址（macOS `open`、
Linux `xdg-open`、Windows `start`）。

#### Scenario: 啟動伺服器
- **GIVEN** 使用者在專案根目錄
- **WHEN** 執行 `npm start`
- **THEN** 終端機顯示伺服器位址，且瀏覽器開啟該位址可看到上傳介面

### Requirement: Drag-and-Drop Upload

頁面 MUST 提供一個拖放區域，使用者可將本地影片檔拖入該區域以選擇要壓縮的檔案；
頁面 SHOULD 也提供一個傳統檔案選擇按鈕作為替代方式。

#### Scenario: 拖放單一影片
- **GIVEN** 使用者開啟頁面
- **WHEN** 將一個 `.mov` 或 `.mp4` 檔案拖入拖放區域
- **THEN** 介面顯示該檔案名稱與大小，並啟用「開始壓縮」按鈕

### Requirement: CRF Selection

頁面 MUST 提供 CRF 數值輸入欄位，預設值為 28，允許範圍 18–32；超出範圍時
MUST 阻止送出並提示使用者。

### Requirement: Trigger Compression via compress.sh

點擊「開始壓縮」按鈕後，後端 MUST 呼叫專案根目錄的 `compress.sh`，並將上傳
的暫存檔路徑與 CRF 值作為參數傳入；MUST NOT 在 Node 端重新實作 ffmpeg 邏輯。
系統一次 MUST 僅處理一個壓縮任務；壓縮進行中時，前端 MUST 禁用「開始壓縮」
按鈕直到當前任務完成或失敗。

#### Scenario: 壓縮成功
- **GIVEN** 使用者已選擇影片與 CRF 值
- **WHEN** 按下「開始壓縮」並等待完成
- **THEN** 介面顯示原始大小、壓縮後大小、節省比例，並顯示一個下載連結

#### Scenario: ffmpeg 未安裝
- **GIVEN** 系統未安裝 ffmpeg
- **WHEN** 使用者觸發壓縮
- **THEN** 介面顯示明確錯誤訊息提示安裝 ffmpeg，且不留下半成品檔案

### Requirement: Download Compressed File

壓縮成功後，UI MUST 提供一個下載連結，點擊後瀏覽器 MUST 下載壓縮後 `.mp4`
檔案，檔名 SHOULD 沿用 `<原檔名>_compressed.mp4` 規則。後端 MUST 在
`Content-Disposition` 同時提供 ASCII fallback 檔名與 RFC 5987 UTF-8 編碼
檔名，以避免非 ASCII 檔名亂碼。

### Requirement: Retain Temporary Files

後端 MUST NOT 在下載完成後自動刪除 `.tmp/uploads/` 或 `.tmp/outputs/` 內的
檔案，以便使用者可重複下載同一份結果；清理交由使用者手動執行。

### Requirement: Error Handling

當上傳失敗、檔案缺失、壓縮腳本以非零狀態結束、或上傳超過 2 GB 大小限制時，
後端 MUST 以非 2xx 狀態回應，且前端 MUST 顯示可讀的錯誤訊息而非崩潰或卡住。

### Requirement: Preserve CLI Behavior

新 UI MUST NOT 修改 `compress.sh` 的命令列行為、參數順序、或輸出檔名規則。
直接從終端機執行 `./compress.sh video.mov [crf]` 仍 MUST 能正常運作。
