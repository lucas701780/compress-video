#!/bin/bash
# 影片壓縮工具
# 用法: ./compress.sh <影片檔案> [CRF值]
# CRF 值越低畫質越好、檔案越大 (建議範圍 18-32，預設 28)

set -e

if [ $# -lt 1 ]; then
    echo "用法: $0 <影片檔案> [CRF值]"
    echo "  CRF 值: 18(高畫質) ~ 32(高壓縮)，預設 28"
    echo ""
    echo "範例:"
    echo "  $0 video.mov"
    echo "  $0 video.mov 23"
    exit 1
fi

INPUT="$1"
CRF="${2:-28}"

if [ ! -f "$INPUT" ]; then
    echo "錯誤: 找不到檔案 '$INPUT'"
    exit 1
fi

if ! command -v ffmpeg &>/dev/null; then
    echo "錯誤: 請先安裝 ffmpeg (brew install ffmpeg)"
    exit 1
fi

# 產生輸出檔名
DIR="$(dirname "$INPUT")"
BASENAME="$(basename "$INPUT")"
NAME="${BASENAME%.*}"
OUTPUT="${DIR}/${NAME}_compressed.mp4"

# 避免覆蓋
if [ -f "$OUTPUT" ]; then
    TIMESTAMP=$(date +%Y%m%d%H%M%S)
    OUTPUT="${DIR}/${NAME}_compressed_${TIMESTAMP}.mp4"
fi

# 取得原始檔案大小
ORIGINAL_SIZE=$(stat -f%z "$INPUT" 2>/dev/null || stat -c%s "$INPUT" 2>/dev/null)
ORIGINAL_MB=$(echo "scale=1; $ORIGINAL_SIZE / 1048576" | bc)

echo "============================="
echo " 影片壓縮工具"
echo "============================="
echo "輸入: $INPUT ($ORIGINAL_MB MB)"
echo "輸出: $OUTPUT"
echo "CRF:  $CRF"
echo "編碼: H.264 (最佳相容性)"
echo "============================="
echo ""

ffmpeg -i "$INPUT" \
    -c:v libx264 -crf "$CRF" -preset medium \
    -c:a aac -b:a 128k \
    -movflags +faststart \
    "$OUTPUT"

# 取得壓縮後檔案大小
COMPRESSED_SIZE=$(stat -f%z "$OUTPUT" 2>/dev/null || stat -c%s "$OUTPUT" 2>/dev/null)
COMPRESSED_MB=$(echo "scale=1; $COMPRESSED_SIZE / 1048576" | bc)
RATIO=$(echo "scale=1; (1 - $COMPRESSED_SIZE / $ORIGINAL_SIZE) * 100" | bc)

echo ""
echo "============================="
echo " 壓縮完成！"
echo "============================="
echo "原始大小: ${ORIGINAL_MB} MB"
echo "壓縮後:   ${COMPRESSED_MB} MB"
echo "節省:     ${RATIO}%"
echo "輸出檔案: $OUTPUT"
echo "============================="
