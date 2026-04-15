'use strict';

const path = require('path');

const CRF_MIN = 18;
const CRF_MAX = 32;
const CRF_DEFAULT = 28;

function validateCrf(input) {
  if (input === undefined || input === null || input === '') return CRF_DEFAULT;
  const n = Number(input);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    throw new Error(`CRF 必須為整數，收到 "${input}"`);
  }
  if (n < CRF_MIN || n > CRF_MAX) {
    throw new Error(`CRF 必須介於 ${CRF_MIN} 與 ${CRF_MAX} 之間，收到 ${n}`);
  }
  return n;
}

function deriveCompressedName(originalName) {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  return `${base}_compressed.mp4`;
}

module.exports = { validateCrf, deriveCompressedName, CRF_MIN, CRF_MAX, CRF_DEFAULT };
