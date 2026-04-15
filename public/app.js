'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const crfInput = document.getElementById('crfInput');
const startBtn = document.getElementById('startBtn');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');
const origSizeEl = document.getElementById('origSize');
const compSizeEl = document.getElementById('compSize');
const ratioEl = document.getElementById('ratio');
const downloadLink = document.getElementById('downloadLink');

let selectedFile = null;

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function setStatus(msg, isError) {
  statusEl.textContent = msg;
  statusEl.classList.toggle('is-error', !!isError);
}

function setFile(file) {
  selectedFile = file;
  if (file) {
    fileInfo.textContent = `${file.name} (${formatBytes(file.size)})`;
    startBtn.disabled = false;
  } else {
    fileInfo.textContent = '';
    startBtn.disabled = true;
  }
}

dropzone.addEventListener('click', (e) => {
  if (e.target.closest('label, input, button, a')) return;
  fileInput.click();
});
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
['dragenter', 'dragover'].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add('is-hover'); }),
);
['dragleave', 'drop'].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove('is-hover'); }),
);
dropzone.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files && e.dataTransfer.files[0];
  if (file) setFile(file);
});
fileInput.addEventListener('change', () => {
  const file = fileInput.files && fileInput.files[0];
  if (file) setFile(file);
});

startBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  const crf = Number(crfInput.value);
  if (!Number.isInteger(crf) || crf < 18 || crf > 32) {
    setStatus('CRF 必須為 18 到 32 之間的整數。', true);
    return;
  }

  startBtn.disabled = true;
  resultEl.classList.add('hidden');
  setStatus('上傳中…');

  const form = new FormData();
  form.append('video', selectedFile);
  form.append('crf', String(crf));

  try {
    setStatus('上傳並壓縮中，請耐心等待…');
    const res = await fetch('/compress', { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error || `伺服器錯誤 (${res.status})`, true);
      startBtn.disabled = false;
      return;
    }
    origSizeEl.textContent = formatBytes(data.originalSize);
    compSizeEl.textContent = formatBytes(data.compressedSize);
    ratioEl.textContent = `${(data.ratio * 100).toFixed(1)}%`;
    downloadLink.href = data.downloadUrl;
    downloadLink.setAttribute('download', data.downloadName || 'compressed.mp4');
    resultEl.classList.remove('hidden');
    setStatus('壓縮完成！');
  } catch (err) {
    setStatus(`網路錯誤：${err.message}`, true);
  } finally {
    startBtn.disabled = false;
  }
});
