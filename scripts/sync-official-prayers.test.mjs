import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTable } from './sync-official-prayers.mjs';

const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const pdfText = months.map((month, index) => {
  const count = index < 6 ? 31 : index < 11 ? 30 : 29;
  const rows = Array.from({ length: count }, (_, day) =>
    `\u202b23:29\u202c  18:35  18:17  12:12  6:07  4:43  شنبه  ${day + 1}`);
  return [`اوقات شرعی تهران در ${month} سال 1405`, ...rows].join('\n');
}).join('\f');

test('converts the official right-to-left columns into chronological clocks', () => {
  const table = parseTable(pdfText, 1405, 'تهران');
  assert.equal(table.flat().length, 365);
  assert.deepEqual(table[0][0], ['04:43', '06:07', '12:12', '18:17', '18:35', '23:29']);
});

test('rejects incorrect editions and missing dates', () => {
  assert.throws(() => parseTable(pdfText, 1406, 'تهران'), /header/);
  assert.throws(() => parseTable(pdfText, 1405, 'مشهد'), /header/);
  assert.throws(() => parseTable(pdfText.replace(/^.*شنبه  10\n/m, ''), 1405, 'تهران'), /Unexpected day/);
});
