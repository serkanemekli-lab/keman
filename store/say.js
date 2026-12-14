#!/usr/bin/env node
// MAGAZA.md içindeki mağaza metinlerinin Google Play sınırlarına uyduğunu kontrol eder: node store/say.js
'use strict';
const fs = require('fs');
const path = require('path');
const md = fs.readFileSync(path.join(__dirname, 'MAGAZA.md'), 'utf8').replace(/\r\n/g, '\n');
const LIMITS = { ad: 30, kisa: 80, tam: 4000, surum: 500 };
let ok = true;
for (const [key, max] of Object.entries(LIMITS)) {
  const m = md.match(new RegExp('<!-- ' + key + ' -->\\n([\\s\\S]*?)\\n<!-- /' + key + ' -->'));
  if (!m) { console.log(key + ': bulunamadı'); ok = false; continue; }
  const n = [...m[1].trim()].length;
  if (n > max) ok = false;
  console.log((n > max ? 'FAZLA ' : 'tamam ') + key + ': ' + n + ' / ' + max);
}
process.exit(ok ? 0 : 1);
