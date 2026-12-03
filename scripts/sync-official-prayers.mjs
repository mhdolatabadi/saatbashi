import { chromium } from '../web/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const origin = 'https://calendar.ut.ac.ir';
const index = origin + '/اوقات-شرعي-مراکز-استانها';
const normalize = (text) => text.normalize('NFKC').replaceAll(/[\s\u200c\u200e\u200f\u202a-\u202e]/gu, '')
  .replaceAll('ي', 'ی').replaceAll('ك', 'ک').replaceAll(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit));
const cities = [...(await readFile(new URL('../app/src/main/java/ir/mhdolatabadi/atid/data/Cities.kt', import.meta.url), 'utf8'))
  .matchAll(/City\("([a-z-]+)", "([^"]+)"/g)].map(([, slug, name]) => ({ slug, name }));

export function parseTable(text, year, name) {
  const pages = text.trim().split('\f');
  if (pages.length !== 12) throw new Error('Expected twelve monthly pages');
  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  return pages.map((page, month) => {
    const title = normalize(page);
    if (!title.includes(normalize(`اوقات شرعی ${name} در ${months[month]} سال ${year}`))) {
      throw new Error(`Unexpected table header for ${name}, month ${month + 1}`);
    }
    const rows = [];
    for (const rawLine of page.split('\n')) {
      const line = rawLine.replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
      const clocks = line.match(/\b\d{1,2}:\d{2}\b/g);
      if (clocks?.length !== 6) continue;
      const day = Number(line.match(/\s(\d{1,2})$/)?.[1]);
      if (day !== rows.length + 1) throw new Error(`Unexpected day in ${name}, month ${month + 1}`);
      const times = clocks.reverse().map((clock) => clock.padStart(5, '0'));
      if (times.some((clock) => !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock))) throw new Error('Invalid clock');
      if (times.slice(0, 5).some((clock, i) => i > 0 && clock <= times[i - 1])) throw new Error('Unexpected clock order');
      rows.push(times);
    }
    const expected = month < 6 ? [31] : month < 11 ? [30] : [29, 30];
    if (!expected.includes(rows.length)) throw new Error(`Incomplete month for ${name}: ${month + 1}`);
    return rows;
  });
}

async function links(context, url) {
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.locator('a[href*="calendar.ut.ac.ir"], a[href^="/"]').first().waitFor({ state: 'attached' });
    return await page.locator('a[href]').evaluateAll((anchors) => anchors.map((a) => ({ title: a.textContent, url: a.href })));
  } finally { await page.close(); }
}

function fromUniversity(url) {
  return new URL(url).origin === origin;
}

async function downloadPdf(context, url) {
  for (let visit = 0; visit < 2; visit++) {
    const page = await context.newPage();
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15_000 }).catch(() => null);
      for (let attempt = 0; attempt < 4; attempt++) {
        const response = await context.request.get(url, { timeout: 10_000 }).catch(() => null);
        if (response) {
          const body = await response.body();
          await response.dispose();
          if (body.subarray(0, 5).toString() === '%PDF-') return body;
        }
        if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    } finally { await page.close(); }
  }
  throw new Error(`University did not return a PDF at ${url}`);
}

async function sync(out) {
  const proxy = process.env.HTTPS_PROXY && new URL(process.env.HTTPS_PROXY);
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
    ...(proxy ? { proxy: { server: proxy.origin } } : {}),
  });
  const dir = await mkdtemp(join(tmpdir(), 'saatbashi-prayers-'));
  try {
    const context = await browser.newContext();
    const yearLinks = (await links(context, index)).flatMap(({ title, url }) => {
      const year = normalize(title).match(/اوقاتشرعی.*?(14\d\d)/)?.[1];
      return year && fromUniversity(url) ? [{ year: Number(year), url }] : [];
    });
    const currentYear = Number(new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric', timeZone: 'Asia/Tehran' }).formatToParts(new Date()).find(({ type }) => type === 'year')?.value);
    const editions = yearLinks.filter(({ year }) => year === currentYear || year === currentYear + 1);
    if (!editions.some(({ year }) => year === currentYear)) throw new Error('Current official edition unavailable');
    let currentTables = 0;
    for (const { year, url } of editions) {
      const documents = await links(context, url);
      await mkdir(join(out, String(year)), { recursive: true });
      let available = 0;
      for (let i = 0; i < cities.length; i += 4) {
        const batch = cities.slice(i, i + 4);
        const results = await Promise.allSettled(batch.map(async (city) => {
          const document = documents.find(({ title, url: href }) =>
            normalize(title) === normalize(city.name) && fromUniversity(href) && /\.pdf(?:[/?]|$)/i.test(href));
          if (!document) throw new Error('Official PDF link missing');
          const file = join(dir, `${city.slug}.pdf`);
          await writeFile(file, await downloadPdf(context, document.url));
          const text = execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' });
          const months = parseTable(text, year, city.name);
          await writeFile(join(out, String(year), `${city.slug}.json`),
            JSON.stringify({ city: city.slug, year, source: document.url, months }) + '\n');
        }));
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            available++;
          } else {
            console.warn(`::warning::${year}/${batch[index].slug}: ${result.reason.message}`);
          }
        });
      }
      console.log(`Validated ${available}/${cities.length} city tables for ${year}`);
      if (year === currentYear) currentTables = available;
    }
    if (currentTables === 0) throw new Error('No current-year tables were validated');

  } finally {
    await browser.close();
    await rm(dir, { recursive: true, force: true });
  }
}

if (process.argv[2]) await sync(process.argv[2]);
