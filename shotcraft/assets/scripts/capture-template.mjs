// capture-template.mjs — mẫu script thu thập bộ ba biến trang sản phẩm thật thành tài nguyên video promo
// Mẫu pipeline chụp trang tổng quát: BASE/thư mục đầu ra/route/selector đều được đưa lên CONFIG
//
// Tạo ra bộ ba (toàn bộ nguồn tài nguyên cho mặt phẳng trang 3D của video promo):
//   1. Ảnh chụp cả trang 2x cho mỗi route (deviceScaleFactor: 2, để texture trong cảnh 3D không bị mờ)
//   2. per-element cutout (PNG cấp phần tử, gồm tách nền trong suốt omitBackground, dùng cho "chip UI nổi lên")
//   3. layout.json (bbox của từng phần tử trong hệ toạ độ cả trang, để animation định vị theo bố cục thật)
//
// Cách dùng:
//   node capture-template.mjs
//
// Điều kiện tiên quyết (cả ba đều là điều kiện cứng):
//   1. Sản phẩm đích chạy được ở máy (CONFIG.BASE truy cập được);
//   2. npm i puppeteer (phụ thuộc duy nhất của script này);
//   3. [VẠCH ĐỎ] Phải nạp dữ liệu giả trước — trước khi chụp trang phải đã có dữ liệu demo "hư cấu nhưng chân thật".
//      Ảnh chụp từ kho rỗng/lorem ipsum là phế phẩm; dữ liệu khách hàng thật thì không được dùng để ra video.
//      Nạp dữ liệu trước (script seed / môi trường fixture), nhìn bằng mắt thấy trang ổn rồi mới chạy script này.
//
// Hướng dẫn chỉnh: chỉ sửa CONFIG bên dưới. Mỗi mục page = một route;
// boxes chỉ ghi toạ độ (vào layout.json), cutouts ghi toạ độ + lưu PNG phần tử.

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ======================================================================
// CONFIG — sửa theo sản phẩm đích (các giá trị dưới đây là ví dụ sản phẩm "acme-crm" giả định)
// ======================================================================
const CONFIG = {
  // Địa chỉ cục bộ của sản phẩm đích (hãy chạy sản phẩm lên trước)
  BASE: 'http://localhost:3000',

  // Thư mục đầu ra của ảnh chụp và layout.json (tương đối so với thư mục chứa script này; thường trỏ tới
  // public/textures/live của dự án Remotion, để staticFile() tham chiếu)
  OUT_DIR: '../../public/textures/live',
  LAYOUT_JSON: '../../src/live-layout.json',

  // Viewport: 1920x1080 @2x là giá trị kinh nghiệm cho texture mặt phẳng trang 3D
  VIEWPORT: { width: 1920, height: 1080, deviceScaleFactor: 2 },

  // Số mili giây đứng yên thêm sau khi mỗi trang điều hướng xong (chờ font/dữ liệu bất đồng bộ; xem settle())
  SETTLE_MS: 600,

  // Danh sách route: mỗi mục = một trang cần thu thập
  PAGES: [
    {
      name: 'home',                 // key trong layout.json, cũng là tiền tố tên file ảnh chụp cả trang
      path: '/',                    // route tương đối so với BASE
      // waitMs: 1500,              // Tuỳ chọn: chờ thêm ở trang này (như đồng bộ dữ liệu cộng tác thời gian thực)
      // Phần tử chỉ ghi toạ độ không xuất ảnh (vào layout.<name>.boxes.<key>)
      boxes: [
        // all: true → ghi mảng bbox của mọi phần tử khớp; nếu không chỉ ghi phần tử đầu tiên
        { key: 'sections', selector: 'main h2', all: true },
      ],
      // Chụp cấp phần tử (cutout PNG + bbox). omitBackground: true xuất nền trong suốt,
      // dùng cho các chip UI cần "nổi" phía trên mặt phẳng trang, tự mang chất liệu để ghép
      cutouts: [
        { name: 'nav', selector: 'header, [role="banner"]' },
        { name: 'card', selector: 'article', all: true, max: 12 },       // card1.png, card2.png…
        { name: 'float-search', selector: 'input', parent: true, omitBackground: true },
        { name: 'float-filter', selector: 'main button', omitBackground: true },
      ],
      // Tuỳ chọn: đặt một số phần tử thành visibility:hidden rồi chụp thêm một ảnh cả trang,
      // làm nền trống cho cảnh "phần tử bay vào" (<name>-empty.png)
      hideForEmptyPlate: 'article',
    },
    {
      name: 'detail',
      // Route trang chi tiết cố định một id của dữ liệu demo (ví dụ giả định; đổi thành id thực thể
      // dữ liệu giả đã nạp trong sản phẩm của bạn)
      path: '/customers/demo-0001',
      boxes: [
        { key: 'rows', selector: 'table tbody tr, [role="row"]', all: true, max: 8 },
      ],
      cutouts: [],
      // Tuỳ chọn: tương tác thực hiện trong trang trước khi chụp (như bấm mở một tab),
      // sau khi trả về chờ thêm interactWaitMs rồi chụp bổ sung một ảnh cả trang <name>-after.png
      interact: () => {
        const tab = [...document.querySelectorAll('button, [role="tab"], a')]
          .find((e) => /Đơn hàng/.test(e.textContent ?? ''));
        if (tab) { tab.click(); return true; }
        return false;
      },
      interactWaitMs: 800,
    },
    {
      name: 'reports',
      path: '/reports/weekly',
      waitMs: 1500, // Ví dụ: chờ nội dung trình soạn thảo/tài liệu cộng tác đồng bộ về
      boxes: [
        { key: 'paras', selector: '.ProseMirror > p', all: true },
      ],
      cutouts: [],
    },
  ],
};
// ======================================================================
// Phần dưới là logic thu thập chung, thường không cần sửa
// ======================================================================

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, CONFIG.OUT_DIR);
const layoutPath = path.resolve(here, CONFIG.LAYOUT_JSON);
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(layoutPath), { recursive: true });

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.setViewport(CONFIG.VIEWPORT);

// Chờ font tải xong rồi đứng yên một lúc — tránh chụp phải FOUT/màn hình khung xương
const settle = async () => {
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, CONFIG.SETTLE_MS));
};

// Quy đổi bbox phần tử sang hệ toạ độ cả trang (hệ toạ độ của ảnh chụp fullPage)
const pageBox = (el) =>
  el.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { x: r.x + window.scrollX, y: r.y + window.scrollY, w: r.width, h: r.height };
  });

const layout = { pageW: CONFIG.VIEWPORT.width };

for (const pg of CONFIG.PAGES) {
  await page.goto(`${CONFIG.BASE}${pg.path}`, { waitUntil: 'networkidle0' });
  await settle();
  if (pg.waitMs) await new Promise((r) => setTimeout(r, pg.waitMs));

  const entry = { pageH: await page.evaluate(() => document.documentElement.scrollHeight) };
  layout[pg.name] = entry;

  // ---- 1. Ảnh chụp cả trang 2x ----
  await page.screenshot({ path: `${outDir}/${pg.name}-full.png`, fullPage: true });
  console.log(`captured ${pg.name}-full`, entry.pageH);

  // ---- 2. boxes: chỉ ghi toạ độ ----
  entry.boxes = {};
  for (const b of pg.boxes ?? []) {
    const els = await page.$$(b.selector);
    const picked = b.all ? els.slice(0, b.max ?? els.length) : els.slice(0, 1);
    const boxes = [];
    for (const el of picked) boxes.push(await pageBox(el));
    entry.boxes[b.key] = b.all ? boxes : boxes[0] ?? null;
    console.log(`  boxes.${b.key}:`, boxes.length);
  }

  // ---- 3. cutouts: PNG phần tử + bbox ----
  entry.cutouts = [];
  for (const c of pg.cutouts ?? []) {
    let els = await page.$$(c.selector);
    if (c.parent) {
      // Lấy container cha của phần tử khớp (như vỏ bo góc của input)
      const parents = [];
      for (const el of els) {
        const h = await el.evaluateHandle((e) => e.parentElement);
        const p = h.asElement();
        if (p) parents.push(p);
      }
      els = parents;
    }
    const picked = c.all ? els.slice(0, c.max ?? els.length) : els.slice(0, 1);
    for (let i = 0; i < picked.length; i++) {
      const file = c.all ? `${c.name}${i + 1}.png` : `${c.name}.png`;
      const bb = await pageBox(picked[i]);
      try {
        await picked[i].screenshot({
          path: `${outDir}/${file}`,
          omitBackground: !!c.omitBackground,
        });
      } catch (e) {
        console.log(`  cutout miss ${file}:`, e.message);
        continue;
      }
      entry.cutouts.push({ file, ...bb });
      console.log(`  captured ${file}`, bb);
    }
    if (picked.length === 0) console.log(`  cutout miss ${c.name} (no match: ${c.selector})`);
  }

  // ---- 4. Ảnh cả trang bổ sung sau tương tác trong trang (tuỳ chọn) ----
  if (pg.interact) {
    const did = await page.evaluate(pg.interact);
    if (did) {
      await new Promise((r) => setTimeout(r, pg.interactWaitMs ?? 800));
      await page.screenshot({ path: `${outDir}/${pg.name}-after.png`, fullPage: true });
      entry.afterPageH = await page.evaluate(() => document.documentElement.scrollHeight);
      console.log(`captured ${pg.name}-after`);
    }
  }

  // ---- 5. Nền trống (tuỳ chọn): ẩn phần tử rồi chụp thêm một ảnh, cho cảnh bay vào ----
  if (pg.hideForEmptyPlate) {
    await page.evaluate((sel) => {
      document.querySelectorAll(sel).forEach((el) => { el.style.visibility = 'hidden'; });
    }, pg.hideForEmptyPlate);
    await page.screenshot({ path: `${outDir}/${pg.name}-empty.png`, fullPage: true });
    console.log(`captured ${pg.name}-empty`);
    // Khôi phục, tránh ảnh hưởng các bước sau trên cùng trang (trong bản triển khai hiện tại bước này đã là bước cuối của trang)
    await page.evaluate((sel) => {
      document.querySelectorAll(sel).forEach((el) => { el.style.visibility = ''; });
    }, pg.hideForEmptyPlate);
  }
}

fs.writeFileSync(layoutPath, JSON.stringify(layout, null, 1));
console.log('wrote', layoutPath);
await browser.close();
