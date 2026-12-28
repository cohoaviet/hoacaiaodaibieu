#!/usr/bin/env node
/**
 * STATIC SITE BUILDER — CỜ HOA VIỆT (hoacaiaodaibieu.vn)
 * Zero-dependency Node.js builder: reads assets/data.json verbatim and builds
 * all 19 semantic HTML5 pages (18 existing live URLs + /lien-he/), unified sitemap.xml,
 * and updates tools/prerender-manifest.json (leaving the 3 legacy dirs untouched).
 *
 * Usage: node tools/build-static.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(process.argv[2] || process.cwd());
const SITE = 'https://hoacaiaodaibieu.vn';
const GTM_ID = 'GTM-WMSC3TD7';
const MARKER = 'cohoaviet';

const BRAND = {
  name: 'Cờ Hoa Việt',
  domain: SITE,
  email: 'hoacaidaibieu@gmail.com',
  taxID: '0107346603',
  hnPhone: '0975 121 636',
  hnTel: '+84975121636',
  hnTelPlain: '0975121636',
  hnContact: 'Ms.Thuỷ',
  hnSupport: 'Mr.Tiện 0377 548 632',
  hnSupportTel: '0377548632',
  hnAddr: '16E, 145 Quan Nhân, Thanh Xuân, Hà Nội',
  hcmPhone: '0906 111 852',
  hcmTel: '+84906111852',
  hcmTelPlain: '0906111852',
  hcmContact: 'Ms.Ngọc',
  hcmAddr: '33/59 Lâm Thị Hố, Trung Mỹ Tây, TP. Hồ Chí Minh',
  zaloUrl: 'https://zalo.me/0975121636',
  logo: `${SITE}/assets/uploads/icon-512.png`,
  banner: `${SITE}/assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp`
};

const CAT_META = {
  'all': { label: 'Tất cả sản phẩm', url: '/' },
  'hoa-cai-ao': { label: 'Hoa Cài Áo Đại Biểu', url: '/hoa-cai-ao-dai-bieu/' },
  'hoa-cai-ao-su-kien': { label: 'Hoa Cài Áo Sự Kiện', url: '/hoa-cai-ao-su-kien/' },
  'huy-hieu-tron': { label: 'Huy Hiệu Tròn & Lá Cờ', url: '/huy-hieu-tron/' },
  'bang-ten': { label: 'Bảng Tên & Thẻ Tên', url: '/bang-ten-the-ten/' }
};

const BLOG_TOPICS = {
  'all': 'Tất cả bài viết',
  'kien-thuc-hoa-cai-ao': 'Kiến thức Hoa cài áo',
  'kinh-nghiem-su-kien': 'Kinh nghiệm Sự kiện',
  'huong-dan-dat-hang': 'Hướng dẫn Đặt hàng',
  'tin-tuc-co-hoa-viet': 'Tin tức Cờ Hoa Việt'
};

// Focused SEO <title> overrides (keep within 48-65 chars while preserving core keywords)
const TITLE_OVERRIDES = {
  'page:hoa-cai-ao-dai-bieu': 'Hoa Cài Áo Đại Biểu Sản Xuất Theo Yêu Cầu | Cờ Hoa Việt',
  'page:hoa-cai-ao-su-kien': 'Hoa Cài Áo Sự Kiện In Logo & Đuôi Nheo | Cờ Hoa Việt',
  'page:huy-hieu-tron': 'Huy Hiệu Tròn In Logo 44mm, 50mm, 58mm | Cờ Hoa Việt',
  'page:bang-ten-the-ten': 'Bảng Tên, Thẻ Tên Nhân Viên Phủ Epoxy | Cờ Hoa Việt',
  'blog:hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop': 'Hoa Cài Áo Đại Biểu Là Gì? Cách Chọn Mẫu | Cờ Hoa Việt',
  'blog:kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do': 'Chọn Hoa Cài Áo Nơ 8 Cánh & Hoa Hồng Đỏ | Cờ Hoa Việt',
  'blog:huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon': 'Đặt Hoa Cài Áo Đại Biểu Số Lượng Lớn | Cờ Hoa Việt'
};

const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const decodeEntities = s => String(s ?? '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

const stripTags = s => decodeEntities(String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

const toAbs = u => {
  if (!u) return BRAND.banner;
  if (/^https?:\/\//i.test(u)) return u;
  return `${SITE}/${String(u).replace(/^\/+/, '')}`;
};

const hasThumbFile = rel => {
  if (!rel || !rel.startsWith('assets/uploads/')) return false;
  const name = path.basename(rel);
  return fs.existsSync(path.join(ROOT, 'assets', 'thumbs', name));
};

const thumbPath = rel => `assets/thumbs/${path.basename(rel)}`;

const formatDateVn = iso => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });
};

const formatDateTimeVn = iso => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d)) return null;
  const text = d.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).replace(',', '');
  const attr = new Date(d.getTime() + 7 * 3600000).toISOString().slice(0, 19) + '+07:00';
  return { text, attr };
};

const SVG = {
  logo: `<svg class="brand-logo" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M22 38L14 60L24 55L29 62L32 42" fill="#5F1317"/><path d="M42 38L50 60L40 55L35 62L32 42" fill="#8B1E24"/><circle cx="32" cy="24" r="20" fill="#8B1E24" stroke="#C59A3D" stroke-width="2.5"/><circle cx="32" cy="24" r="13" fill="#FDF8EC" stroke="#C59A3D" stroke-width="1.8"/><polygon points="32,14 34.9,20.2 41.7,21 36.6,25.6 38,32.3 32,28.9 26,32.3 27.4,25.6 22.3,21 29.1,20.2" fill="#8B1E24"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  chat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  factory: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h20M4 20V8l6 4V8l6 4V4h4v16"/></svg>`,
  palette: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
  shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  truck: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`
};

function orgGraph() {
  return [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: BRAND.name,
      url: `${SITE}/`,
      logo: BRAND.logo,
      email: BRAND.email,
      taxID: BRAND.taxID,
      telephone: BRAND.hnTel,
      contactPoint: [
        { '@type': 'ContactPoint', telephone: BRAND.hnTel, contactType: 'sales', areaServed: 'VN', availableLanguage: 'Vietnamese' },
        { '@type': 'ContactPoint', telephone: BRAND.hcmTel, contactType: 'sales', areaServed: 'VN', availableLanguage: 'Vietnamese' }
      ]
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE}/#branch-hanoi`,
      name: 'Cờ Hoa Việt – Cơ sở Hà Nội',
      url: `${SITE}/lien-he/`,
      image: BRAND.banner,
      telephone: BRAND.hnTel,
      email: BRAND.email,
      parentOrganization: { '@id': `${SITE}/#organization` },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '16E, 145 Quan Nhân, Thanh Xuân',
        addressLocality: 'Hà Nội',
        addressCountry: 'VN'
      }
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE}/#branch-hcm`,
      name: 'Cờ Hoa Việt – Cơ sở TP.HCM',
      url: `${SITE}/lien-he/`,
      image: BRAND.banner,
      telephone: BRAND.hcmTel,
      email: BRAND.email,
      parentOrganization: { '@id': `${SITE}/#organization` },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '33/59 Lâm Thị Hố, Trung Mỹ Tây',
        addressLocality: 'TP. Hồ Chí Minh',
        addressCountry: 'VN'
      }
    }
  ];
}

// Convert relative URLs inside HTML content to root-relative clean paths
function normalizeContentHtml(html) {
  let out = String(html || '');
  // Preserve verified business email hoacaidaibieu@gmail.com
  out = out.replace(/hoacaiaodaibieu@gmail\.com/g, BRAND.email);
  // Ensure assets/uploads/... images use root-relative /assets/uploads/... for zero <base> dependency
  out = out.replace(/src="assets\/uploads\//g, 'src="/assets/uploads/');
  out = out.replace(/data-upload-path="assets\/uploads\//g, 'data-upload-path="/assets/uploads/');
  // Ensure internal links pointing to index.html/blog.html use clean paths
  out = out.replace(/href="index\.html"/g, 'href="/"');
  out = out.replace(/href="blog\.html"/g, 'href="/blog/"');
  return out;
}

// Extract images from HTML content for Product Gallery (preserving full image URLs & alts)
function extractContentImages(html, fallbackAlt) {
  const res = [];
  const seen = new Set();
  const re = /<img\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    const srcM = tag.match(/\bsrc=["']([^"']+)["']/i);
    if (!srcM) continue;
    const raw = srcM[1].replace(/^\/+/, '');
    if (!raw.startsWith('assets/uploads/') || seen.has(raw)) continue;
    seen.add(raw);
    const altM = tag.match(/\balt=["']([^"']*)["']/i);
    res.push({ path: raw, alt: decodeEntities(altM ? altM[1] : fallbackAlt) || fallbackAlt });
  }
  return res;
}

// Extract FAQ Q&A pairs from content HTML and replace them with <details><summary> accordion
function extractAndConvertFaqs(rawHtml) {
  const faqs = [];
  const seenQ = new Set();
  // Match <h3>...question?...</h3> followed immediately by <p>...</p>
  const converted = rawHtml.replace(
    /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi,
    (full, qHtml, aHtml) => {
      const qText = stripTags(qHtml);
      const aText = stripTags(aHtml);
      if (!qText.endsWith('?') || qText.length < 10 || aText.length < 10) return full;
      const key = qText.toLowerCase();
      if (!seenQ.has(key)) {
        seenQ.add(key);
        faqs.push({ q: qText, a: aText });
      }
      return `<details class="faq-item"><summary>${esc(qText)}</summary><div class="faq-answer"><p>${aHtml}</p></div></details>`;
    }
  );
  // Wrap consecutive <details class="faq-item"> into <div class="faq-list">
  const wrapped = converted.replace(/(?:<details class="faq-item">[\s\S]*?<\/details>\s*)+/g, blk => `<div class="faq-list">${blk.trim()}</div>\n`);
  return { html: wrapped, faqs };
}

function buildFaqSchema(faqs) {
  if (!faqs.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
}

function buildByline(record, label) {
  const pub = formatDateTimeVn(record.createdAt);
  const upd = formatDateTimeVn(record.updatedAt);
  const author = record.author || BRAND.name;
  const parts = [];
  parts.push(`<p><strong>Đơn vị đăng tải:</strong> ${esc(author === BRAND.name ? `${BRAND.name} (hoacaiaodaibieu.vn)` : `${author} – ${BRAND.name}`)}</p>`);
  if (pub) parts.push(`<p><strong>Ngày đăng:</strong> <time datetime="${pub.attr}">${pub.text} (GMT+7)</time></p>`);
  if (upd && (!pub || upd.attr !== pub.attr)) {
    parts.push(`<p><strong>Cập nhật:</strong> <time datetime="${upd.attr}">${upd.text} (GMT+7)</time></p>`);
  }
  parts.push(`<p><strong>Liên hệ đặt hàng:</strong> Hà Nội <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a> | TP.HCM <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></p>`);
  if (label) parts.push(`<p><strong>Chuyên mục:</strong> ${esc(label)}</p>`);
  return `<footer class="content-byline" id="contentByline">${parts.join('')}</footer>`;
}

function renderCardImg(relPath, alt, isLcp) {
  const full = '/' + String(relPath).replace(/^\/+/, '');
  const useThumb = hasThumbFile(relPath);
  const thumb = useThumb ? '/' + thumbPath(relPath) : full;
  const srcset = useThumb ? ` srcset="${esc(thumb)} 560w, ${esc(full)} 1000w" sizes="(max-width: 768px) 50vw, 300px"` : '';
  const loadAttr = isLcp ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img src="${esc(thumb)}"${srcset} alt="${esc(alt)}" width="560" height="420" decoding="async" ${loadAttr}>`;
}

function renderQuoteForm(prefix = 'quote') {
  return `<div class="quote-card">
    <h3>Soạn yêu cầu báo giá nhanh</h3>
    <p class="quote-note">Lưu ý: Biểu mẫu này giúp bạn soạn sẵn nội dung yêu cầu chuẩn và sao chép để gửi trực tiếp qua Zalo hoặc Email (website chưa kết nối máy chủ lưu đơn tự động).</p>
    <form data-quote-form novalidate>
      <div class="form-grid">
        <div class="form-group">
          <label for="${prefix}-name">Họ tên / Đơn vị *</label>
          <input class="form-control" id="${prefix}-name" name="name" type="text" required placeholder="VD: Ban tổ chức Đại hội...">
        </div>
        <div class="form-group">
          <label for="${prefix}-phone">Số điện thoại *</label>
          <input class="form-control" id="${prefix}-phone" name="phone" type="tel" required placeholder="VD: 09xx xxx xxx">
        </div>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label for="${prefix}-product">Sản phẩm quan tâm *</label>
          <select class="form-control" id="${prefix}-product" name="product" required>
            <option value="Hoa cài áo đại biểu">Hoa cài áo đại biểu</option>
            <option value="Hoa cài áo đại biểu nơ 8 cánh">Hoa cài áo đại biểu nơ 8 cánh</option>
            <option value="Hoa cài áo đại biểu nơ xếp ly">Hoa cài áo đại biểu nơ xếp ly</option>
            <option value="Hoa cài áo đại biểu hoa hồng đỏ">Hoa cài áo đại biểu hoa hồng đỏ</option>
            <option value="Hoa cài áo đại biểu hoa hồng 8cm">Hoa cài áo đại biểu hoa hồng 8cm</option>
            <option value="Hoa cài áo sự kiện">Hoa cài áo sự kiện</option>
            <option value="Huy hiệu tròn in logo">Huy hiệu tròn in logo</option>
            <option value="Huy hiệu hình lá cờ">Huy hiệu hình lá cờ</option>
            <option value="Bảng tên / Thẻ tên nhân viên">Bảng tên / Thẻ tên nhân viên</option>
          </select>
        </div>
        <div class="form-group">
          <label for="${prefix}-qty">Số lượng dự kiến</label>
          <input class="form-control" id="${prefix}-qty" name="quantity" type="text" placeholder="VD: 100 chiếc">
        </div>
      </div>
      <div class="form-group">
        <label for="${prefix}-date">Ngày dự kiến cần hàng</label>
        <input class="form-control" id="${prefix}-date" name="neededDate" type="text" placeholder="VD: Trước 20/01/2027">
      </div>
      <div class="form-group">
        <label for="${prefix}-note">Yêu cầu màu sắc / in logo / đuôi nheo</label>
        <textarea class="form-control" id="${prefix}-note" name="note" placeholder="Ghi chú nội dung in chữ, màu ruy băng, loại ghim cài hoặc nam châm..."></textarea>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary btn-lg">Tạo nội dung báo giá</button>
        <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo btn-lg">${SVG.chat} Mở Zalo trực tiếp</a>
      </div>
      <div class="form-result" role="status" aria-live="polite">
        <strong>Đã soạn xong nội dung yêu cầu (chưa gửi đi).</strong> Vui lòng bấm sao chép và gửi qua Zalo hoặc Email bên dưới:
        <pre data-quote-preview></pre>
        <div class="form-actions">
          <button type="button" class="btn btn-sm btn-primary" data-quote-copy>Sao chép nội dung</button>
          <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-zalo" data-quote-zalo>Mở Zalo gửi ngay</a>
          <a href="mailto:${BRAND.email}" class="btn btn-sm btn-outline" data-quote-mailto>Mở ứng dụng Email</a>
        </div>
      </div>
    </form>
  </div>`;
}

const NAV_ITEMS = [
  { href: '/', label: 'Trang chủ', key: 'home' },
  { href: '/hoa-cai-ao-dai-bieu/', label: 'Hoa đại biểu', key: 'hoa-cai-ao-dai-bieu' },
  { href: '/hoa-cai-ao-su-kien/', label: 'Hoa sự kiện', key: 'hoa-cai-ao-su-kien' },
  { href: '/huy-hieu-tron/', label: 'Huy hiệu', key: 'huy-hieu-tron' },
  { href: '/bang-ten-the-ten/', label: 'Bảng tên', key: 'bang-ten-the-ten' },
  { href: '/blog/', label: 'Blog', key: 'blog' },
  { href: '/lien-he/', label: 'Liên hệ', key: 'lien-he' }
];

function renderShell({ title, description, canonical, ogType = 'website', ogImage, schemaGraph, activeNav = '', bodyHtml, preloadImg, extraJs = [] }) {
  const absImg = toAbs(ogImage || 'assets/uploads/hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp');
  const navHtml = NAV_ITEMS.map(n => `<a href="${n.href}" class="nav-link${activeNav === n.key ? ' active' : ''}">${n.label}</a>`).join('');
  const drawerNavHtml = NAV_ITEMS.map(n => `<a href="${n.href}" class="${activeNav === n.key ? 'active' : ''}">${n.label}</a>`).join('');
  const preloadTag = preloadImg ? `\n  <link rel="preload" href="${esc(preloadImg)}" as="image" fetchpriority="high">` : '';
  const extraScripts = extraJs.map(s => `\n  <script src="${s}" defer></script>`).join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <script async src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
  </script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta name="x-prerendered" content="${MARKER}">
  <meta name="theme-color" content="#8B1E24">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/uploads/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/uploads/icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/uploads/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:site_name" content="${esc(BRAND.name)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(absImg)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(absImg)}">${preloadTag}
  <link rel="stylesheet" href="/assets/css/tokens.css">
  <link rel="stylesheet" href="/assets/css/base.css">
  <link rel="stylesheet" href="/assets/css/components.css">
  <link rel="stylesheet" href="/assets/css/pages.css">
  <script id="seoGeoJsonLd" type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaGraph }).replace(/</g, '\\u003c')}</script>
</head>
<body>
  <a href="#main-content" class="skip-link">Chuyển đến nội dung chính</a>

  <div class="topbar">
    <div class="container topbar-inner">
      <div class="topbar-meta">
        <span>Xưởng sản xuất hoa cài áo đại biểu, huy hiệu &amp; bảng tên theo yêu cầu</span>
        <span>•</span>
        <span>MST: ${BRAND.taxID}</span>
      </div>
      <div class="topbar-phones">
        <span>HN: <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></span>
        <span>HCM: <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></span>
      </div>
    </div>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand-link" aria-label="Trang chủ Cờ Hoa Việt">
        ${SVG.logo}
        <span>
          <span class="brand-name">CỜ HOA VIỆT</span>
          <span class="brand-tagline">hoacaiaodaibieu.vn</span>
        </span>
      </a>

      <nav class="main-nav" aria-label="Điều hướng chính">${navHtml}</nav>

      <div class="header-actions">
        <button type="button" class="icon-btn" data-search-toggle aria-label="Tìm kiếm sản phẩm" aria-expanded="false" aria-controls="headerSearchPanel">${SVG.search}</button>
        <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo btn-sm header-cta-desktop">${SVG.chat} Báo giá Zalo</a>
        <button type="button" class="icon-btn menu-toggle" data-drawer-open aria-label="Mở menu điều hướng">${SVG.menu}</button>
      </div>
    </div>

    <div class="search-panel" id="headerSearchPanel">
      <div class="container">
        <form action="/" method="get" class="search-panel-form" id="headerSearchForm">
          <label for="headerSearchInput" class="sr-only">Tìm kiếm sản phẩm</label>
          <input id="headerSearchInput" name="q" type="search" class="search-input" placeholder="Tìm hoa cài áo, nơ 8 cánh, huy hiệu tròn, bảng tên...">
          <button type="submit" class="btn btn-primary">Tìm kiếm</button>
        </form>
      </div>
    </div>
  </header>

  <div class="drawer-overlay" data-drawer-close></div>
  <aside class="mobile-drawer" aria-label="Menu di động">
    <div class="drawer-head">
      <strong>CỜ HOA VIỆT</strong>
      <button type="button" class="icon-btn" data-drawer-close aria-label="Đóng menu">${SVG.close}</button>
    </div>
    <nav class="drawer-nav">${drawerNavHtml}</nav>
    <div class="drawer-contact">
      <a href="tel:${BRAND.hnTelPlain}" class="btn btn-primary">${SVG.phone} HN: ${BRAND.hnContact} ${BRAND.hnPhone}</a>
      <a href="tel:${BRAND.hcmTelPlain}" class="btn btn-outline">${SVG.phone} HCM: ${BRAND.hcmContact} ${BRAND.hcmPhone}</a>
      <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo">${SVG.chat} Nhắn Zalo tư vấn</a>
    </div>
  </aside>

  <main id="main-content">${bodyHtml}</main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3>Cờ Hoa Việt</h3>
          <p>Xưởng sản xuất hoa cài áo đại biểu, hoa cài áo sự kiện, huy hiệu tròn in logo, huy hiệu hình lá cờ và bảng tên – thẻ tên nhân viên theo yêu cầu.</p>
          <p><em>"Truyền tải giá trị – Nâng tầm doanh nghiệp"</em></p>
          <p><strong>MST:</strong> ${BRAND.taxID}</p>
        </div>
        <div>
          <h3>Sản phẩm chủ lực</h3>
          <ul>
            <li><a href="/hoa-cai-ao-dai-bieu/">Hoa cài áo đại biểu</a></li>
            <li><a href="/hoa-cai-ao-su-kien/">Hoa cài áo sự kiện</a></li>
            <li><a href="/huy-hieu-tron/">Huy hiệu tròn &amp; lá cờ</a></li>
            <li><a href="/bang-ten-the-ten/">Bảng tên – Thẻ tên</a></li>
          </ul>
        </div>
        <div>
          <h3>Thông tin &amp; hỗ trợ</h3>
          <ul>
            <li><a href="/">Trang chủ</a></li>
            <li><a href="/blog/">Blog kiến thức &amp; hướng dẫn</a></li>
            <li><a href="/blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/">Hướng dẫn đặt số lượng lớn</a></li>
            <li><a href="/lien-he/">Liên hệ &amp; báo giá</a></li>
          </ul>
        </div>
        <div>
          <h3>Liên hệ 2 cơ sở</h3>
          <p><strong>Cơ sở Hà Nội:</strong> ${BRAND.hnAddr}<br>Hotline: <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></p>
          <p><strong>Cơ sở TP.HCM:</strong> ${BRAND.hcmAddr}<br>Hotline: <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></p>
          <p><strong>Hỗ trợ HN:</strong> <a href="tel:${BRAND.hnSupportTel}">${BRAND.hnSupport}</a></p>
          <p><strong>Email:</strong> <a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Cờ Hoa Việt (<a href="${SITE}/">hoacaiaodaibieu.vn</a>)</span>
        <span>Hotline/Zalo: <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnPhone}</a> • Email: <a href="mailto:${BRAND.email}">${BRAND.email}</a></span>
      </div>
    </div>
  </footer>

  <nav class="mobile-action-bar" aria-label="Liên hệ nhanh">
    <a href="tel:${BRAND.hnTelPlain}" class="mobile-action-btn mobile-action-hn">${SVG.phone} Gọi HN</a>
    <a href="tel:${BRAND.hcmTelPlain}" class="mobile-action-btn mobile-action-hcm">${SVG.phone} Gọi HCM</a>
    <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="mobile-action-btn mobile-action-zalo">${SVG.chat} Zalo</a>
  </nav>

  <script src="/assets/js/site.js" defer></script>${extraScripts}
</body>
</html>
`;
}

function buildTrustStrip() {
  return `<section class="trust-strip" aria-label="Điểm mạnh dịch vụ">
    <div class="container trust-grid">
      <div class="trust-item">
        <div class="trust-icon">${SVG.factory}</div>
        <div><strong>Sản xuất theo yêu cầu</strong><span>Nhận gia công tại Hà Nội &amp; TP.HCM</span></div>
      </div>
      <div class="trust-item">
        <div class="trust-icon">${SVG.palette}</div>
        <div><strong>Hỗ trợ thiết kế mẫu</strong><span>Tư vấn màu sắc, logo &amp; đuôi nheo</span></div>
      </div>
      <div class="trust-item">
        <div class="trust-icon">${SVG.shield}</div>
        <div><strong>Có xuất hóa đơn VAT</strong><span>Mã số thuế: ${BRAND.taxID}</span></div>
      </div>
      <div class="trust-item">
        <div class="trust-icon">${SVG.truck}</div>
        <div><strong>Hỗ trợ giao toàn quốc</strong><span>Tiếp nhận đơn hàng số lượng lớn</span></div>
      </div>
    </div>
  </section>`;
}

function renderProductCard(p, isLcp) {
  const cat = CAT_META[p.category] ? CAT_META[p.category].label : 'Sản phẩm';
  const tags = Array.isArray(p.tags) ? p.tags.join(',') : '';
  const searchExtra = [p.seoKeyword, p.material, p.colors, p.styleSpec].filter(Boolean).join(' ');
  return `<article class="card" data-product-card data-cat="${esc(p.category || '')}" data-tags="${esc(tags)}" data-search="${esc(searchExtra)}">
    <a href="/sanpham/${esc(p.slug)}/" class="card-media">
      <span class="card-cat">${esc(cat)}</span>
      ${renderCardImg(p.thumb, p.thumbAlt || p.title, isLcp)}
    </a>
    <div class="card-body">
      <h3 class="card-title"><a href="/sanpham/${esc(p.slug)}/">${esc(p.title)}</a></h3>
      <p class="card-desc">${esc(p.metaDesc || '')}</p>
      <div class="card-foot">
        <span>Báo giá theo SL</span>
        <a href="/sanpham/${esc(p.slug)}/" class="card-action">Xem mẫu →</a>
      </div>
    </div>
  </article>`;
}

function renderBlogCard(b) {
  const topic = BLOG_TOPICS[b.topic] || 'Kiến thức';
  const img = b.thumb || 'assets/uploads/hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp';
  return `<article class="card" data-blog-card data-topic="${esc(b.topic || '')}">
    <a href="/blog/${esc(b.slug)}/" class="card-media">
      <span class="card-cat">${esc(topic)}</span>
      ${renderCardImg(img, b.thumbAlt || b.title, false)}
    </a>
    <div class="card-body">
      <span class="card-meta">${esc(formatDateVn(b.createdAt))}</span>
      <h3 class="card-title"><a href="/blog/${esc(b.slug)}/">${esc(b.title)}</a></h3>
      <p class="card-desc">${esc(b.directAnswer || b.metaDesc || '')}</p>
      <div class="card-foot">
        <span>${esc(b.author || BRAND.name)}</span>
        <a href="/blog/${esc(b.slug)}/" class="card-action">Đọc bài →</a>
      </div>
    </div>
  </article>`;
}

function buildHomepage(posts, blogs, pages) {
  const catCards = [
    { url: '/hoa-cai-ao-dai-bieu/', title: 'Hoa Cài Áo Đại Biểu', desc: 'Nơ 8 cánh, nơ xếp ly, hoa hồng đỏ và hoa hồng 8cm dùng cho đại hội, hội nghị.', img: 'assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp', alt: 'Hoa cài áo đại biểu Cờ Hoa Việt' },
    { url: '/hoa-cai-ao-su-kien/', title: 'Hoa Cài Áo Sự Kiện', desc: 'Thiết kế ruy băng phối màu nổi bật, in đuôi nheo theo tên chương trình & đơn vị.', img: 'assets/uploads/hoa-cai-ao-su-kien-banner-cohoaviet-1.webp', alt: 'Hoa cài áo sự kiện Cờ Hoa Việt' },
    { url: '/huy-hieu-tron/', title: 'Huy Hiệu Tròn & Lá Cờ', desc: 'Huy hiệu tròn 44mm, 50mm, 58mm và huy hiệu lá cờ phủ bóng epoxy.', img: 'assets/uploads/huy-hieu-tron-banner-cohoaviet.webp', alt: 'Huy hiệu tròn in logo Cờ Hoa Việt' },
    { url: '/bang-ten-the-ten/', title: 'Bảng Tên – Thẻ Tên', desc: 'Bảng tên kim loại nhôm, đồng, inox phủ epoxy gắn ghim cài hoặc nam châm.', img: 'assets/uploads/bang-ten-the-ten-banner-cohoaviet.webp', alt: 'Bảng tên thẻ tên nhân viên Cờ Hoa Việt' }
  ];

  const heroMainImg = 'assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp';
  const bodyHtml = `
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="badge badge-gold">Xưởng sản xuất trực tiếp • Hà Nội &amp; TP.HCM</span>
        <h1 class="hero-title">Hoa Cài Áo Đại Biểu, Huy Hiệu &amp; Bảng Tên Sản Xuất Theo Yêu Cầu</h1>
        <p class="hero-lead">Cờ Hoa Việt cung cấp hoa cài áo đại biểu, hoa cài áo sự kiện, huy hiệu tròn in logo, huy hiệu lá cờ và bảng tên nhân viên cho đại hội, hội nghị, trường học và doanh nghiệp trên toàn quốc.</p>
        <div class="hero-actions">
          <a href="#san-pham-noi-bat" class="btn btn-primary btn-lg">Xem mẫu sản phẩm</a>
          <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo btn-lg">${SVG.chat} Báo giá qua Zalo</a>
          <a href="/lien-he/" class="btn btn-outline btn-lg">Liên hệ xưởng</a>
        </div>
        <div class="hero-hotlines">
          <span>Cơ sở Hà Nội: <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></span>
          <span>Cơ sở TP.HCM: <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></span>
        </div>
      </div>
      <div class="hero-collage">
        <div class="hero-img-main">
          <img src="/${heroMainImg}" alt="Hoa cài áo đại biểu đỏ trang trọng sản xuất tại Cờ Hoa Việt" width="800" height="450" fetchpriority="high" decoding="sync">
        </div>
        <div class="hero-img-sub">
          <img src="/assets/thumbs/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp" alt="Hoa cài áo đại biểu nơ 8 cánh in logo" width="560" height="420" decoding="async">
        </div>
        <div class="hero-img-sub">
          <img src="/assets/thumbs/huy-hieu-tron-in-logo-cohoaviet-006.webp" alt="Huy hiệu tròn in logo sự kiện" width="560" height="420" decoding="async">
        </div>
      </div>
    </div>
  </section>

  ${buildTrustStrip()}

  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Danh mục chủ lực</span>
          <h2>4 Nhóm Sản Phẩm Chính Tại Cờ Hoa Việt</h2>
          <p class="section-desc">Chọn nhóm sản phẩm để xem quy cách chi tiết, mẫu thực tế và hướng dẫn đặt hàng.</p>
        </div>
      </div>
      <div class="card-grid">
        ${catCards.map(c => `<a href="${c.url}" class="cat-card">
          <div class="cat-card-img">${renderCardImg(c.img, c.alt, false)}</div>
          <div class="cat-card-body">
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
            <span class="link-arrow">Xem danh mục →</span>
          </div>
        </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt" id="san-pham-noi-bat">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Danh mục sản phẩm</span>
          <h2>Sản Phẩm Nổi Bật</h2>
          <p class="section-desc">Lọc nhanh theo nhóm sản phẩm hoặc tìm theo tên mẫu, chất liệu, quy cách.</p>
        </div>
      </div>

      <div class="filter-toolbar">
        <div class="filter-tabs" role="tablist" aria-label="Lọc theo danh mục">
          <button type="button" class="tab-btn active" data-filter-cat="all">Tất cả (${posts.length})</button>
          <button type="button" class="tab-btn" data-filter-cat="hoa-cai-ao">Hoa cài áo đại biểu</button>
          <button type="button" class="tab-btn" data-filter-cat="hoa-cai-ao-su-kien">Hoa cài áo sự kiện</button>
          <button type="button" class="tab-btn" data-filter-cat="huy-hieu-tron">Huy hiệu</button>
          <button type="button" class="tab-btn" data-filter-cat="bang-ten">Bảng tên</button>
        </div>
        <div>
          <label for="catalogSearch" class="sr-only">Tìm kiếm sản phẩm</label>
          <input type="search" id="catalogSearch" class="search-input" style="min-width:250px;" placeholder="Tìm nơ 8 cánh, hoa hồng, 44mm...">
        </div>
      </div>

      <div class="active-filter-note" id="activeFilterNote" style="display:none;"></div>

      <div class="card-grid" id="productGrid">
        ${posts.map((p, i) => renderProductCard(p, i < 2)).join('')}
      </div>
    </div>
  </section>

  <section class="section section-warm">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Quy trình làm việc</span>
          <h2>Quy Trình Đặt Sản Xuất 4 Bước</h2>
          <p class="section-desc">Rõ ràng từ khâu tư vấn mẫu, duyệt thiết kế đến sản xuất và giao hàng.</p>
        </div>
        <a href="/blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/" class="link-arrow">Xem hướng dẫn chi tiết →</a>
      </div>
      <div class="process-grid">
        <div class="process-step"><div class="process-num">01</div><h3>Gửi mẫu &amp; yêu cầu</h3><p>Cung cấp loại sản phẩm, số lượng dự kiến, màu sắc, nội dung in logo hoặc đuôi nheo và ngày cần hàng.</p></div>
        <div class="process-step"><div class="process-num">02</div><h3>Tư vấn &amp; duyệt thiết kế</h3><p>Xưởng tư vấn chất liệu phù hợp, gửi mẫu thiết kế để đơn vị kiểm tra và xác nhận trước khi làm.</p></div>
        <div class="process-step"><div class="process-num">03</div><h3>Sản xuất theo yêu cầu</h3><p>Gia công đúng kiểu dáng, màu sắc và quy cách đã chốt với mặt huy hiệu, ruy băng hoặc bảng tên.</p></div>
        <div class="process-step"><div class="process-num">04</div><h3>Kiểm tra &amp; giao hàng</h3><p>Kiểm tra thành phẩm trước khi đóng gói và hỗ trợ giao hàng tại Hà Nội, TP.HCM cùng các tỉnh thành.</p></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Cẩm nang sự kiện</span>
          <h2>Kiến Thức &amp; Hướng Dẫn Mới Nhất</h2>
          <p class="section-desc">Chia sẻ kinh nghiệm chọn hoa cài áo đại biểu, nơ 8 cánh, hoa hồng đỏ và quy trình đặt số lượng lớn.</p>
        </div>
        <a href="/blog/" class="link-arrow">Xem tất cả bài viết →</a>
      </div>
      <div class="card-grid">
        ${blogs.map(renderBlogCard).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt">
    <div class="container contact-band">
      <div>
        <span class="section-eyebrow">Liên hệ trực tiếp</span>
        <h2>Hai Cơ Sở Tiếp Nhận Đơn Hàng Toàn Quốc</h2>
        <p class="section-desc">Khách hàng là cơ quan, ban tổ chức đại hội, trường học hoặc doanh nghiệp vui lòng liên hệ trực tiếp cơ sở gần nhất để trao đổi mẫu và báo giá theo số lượng.</p>
        <div class="branch-list">
          <div class="branch-card">
            <h3>Cơ sở 1 – Hà Nội</h3>
            <p><strong>Địa chỉ:</strong> ${BRAND.hnAddr}</p>
            <p><strong>Hotline / Zalo:</strong> <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></p>
            <p><strong>Hỗ trợ:</strong> <a href="tel:${BRAND.hnSupportTel}">${BRAND.hnSupport}</a></p>
          </div>
          <div class="branch-card">
            <h3>Cơ sở 2 – TP. Hồ Chí Minh</h3>
            <p><strong>Địa chỉ:</strong> ${BRAND.hcmAddr}</p>
            <p><strong>Hotline / Zalo:</strong> <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></p>
          </div>
          <div class="branch-card">
            <h3>Thông tin doanh nghiệp</h3>
            <p><strong>Email:</strong> <a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
            <p><strong>Mã số thuế:</strong> ${BRAND.taxID}</p>
          </div>
        </div>
      </div>
      ${renderQuoteForm('home-quote')}
    </div>
  </section>`;

  const schemaGraph = [
    ...orgGraph(),
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: `${SITE}/`,
      name: 'Cờ Hoa Việt – Hoa Cài Áo Đại Biểu & Huy Hiệu Tròn',
      publisher: { '@id': `${SITE}/#organization` }
    },
    {
      '@type': 'ItemList',
      name: 'Sản phẩm nổi bật tại xưởng Cờ Hoa Việt',
      itemListElement: posts.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE}/sanpham/${p.slug}/`,
        name: p.title
      }))
    }
  ];

  return renderShell({
    title: 'Hoa Cài Áo Đại Biểu & Huy Hiệu Tròn | Cờ Hoa Việt',
    description: 'Xưởng sản xuất hoa cài áo đại biểu, hoa sự kiện, huy hiệu tròn in logo và bảng tên nhân viên giá sỉ. Thiết kế miễn phí, giao toàn quốc: 0975 121 636.',
    canonical: `${SITE}/`,
    ogImage: heroMainImg,
    preloadImg: `/${heroMainImg}`,
    schemaGraph,
    activeNav: 'home',
    bodyHtml,
    extraJs: ['/assets/js/contact-form.js']
  });
}

function buildProductPage(post, allPosts, allTags) {
  const canonical = `${SITE}/sanpham/${post.slug}/`;
  const cat = CAT_META[post.category] || { label: 'Sản phẩm', url: '/' };
  const normHtml = normalizeContentHtml(post.content);
  const { html: contentWithFaq, faqs } = extractAndConvertFaqs(normHtml);

  // Build gallery from thumb + all content images (deduplicated)
  const gallery = [];
  const seen = new Set();
  if (post.thumb) {
    seen.add(post.thumb);
    gallery.push({ path: post.thumb, alt: post.thumbAlt || post.title });
  }
  extractContentImages(normHtml, post.title).forEach(im => {
    if (!seen.has(im.path)) { seen.add(im.path); gallery.push(im); }
  });

  const galleryThumbsHtml = gallery.length > 1
    ? `<div class="gallery-thumbs" role="group" aria-label="Ảnh sản phẩm">${gallery.map((g, i) => {
        const src = hasThumbFile(g.path) ? '/' + thumbPath(g.path) : '/' + g.path;
        return `<button type="button" class="gallery-thumb${i === 0 ? ' active' : ''}" data-full="/${esc(g.path)}" data-alt="${esc(g.alt)}" aria-label="Xem ảnh ${i + 1}"><img src="${esc(src)}" alt="${esc(g.alt)}" width="78" height="60" loading="lazy"></button>`;
      }).join('')}</div>`
    : '';

  const related = allPosts.filter(p => p.slug !== post.slug && p.category === post.category);
  const relatedFill = related.concat(allPosts.filter(p => p.slug !== post.slug && p.category !== post.category)).slice(0, 4);

  const tagPills = (post.tags || []).map(slug => {
    const t = allTags.find(x => x.slug === slug);
    return `<a href="/?tag=${encodeURIComponent(slug)}" class="tag-pill" rel="tag">#${esc(t ? t.name : slug)}</a>`;
  }).join('');

  const mainSrc = post.thumb ? '/' + post.thumb : '/assets/uploads/hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp';
  const bodyHtml = `
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Trang chủ</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <a href="${cat.url}">${esc(cat.label)}</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <span class="breadcrumb-current">${esc(post.title)}</span>
    </nav>

    <section class="product-top">
      <div>
        <div class="gallery-main" id="galleryMainWrap">
          <img id="galleryMainImg" data-index="0" src="${esc(mainSrc)}" alt="${esc(post.thumbAlt || post.title)}" width="1000" height="750" fetchpriority="high" decoding="sync">
          <span class="gallery-zoom-hint">Bấm để phóng to</span>
        </div>
        ${post.thumbCaption ? `<p class="gallery-caption" id="galleryMainCap">${esc(post.thumbCaption)}</p>` : `<p class="gallery-caption" id="galleryMainCap"></p>`}
        ${galleryThumbsHtml}
      </div>

      <div class="product-summary">
        <span class="badge">${esc(cat.label)}</span>
        <h1>${esc(post.title)}</h1>
        <p class="product-lead">${esc(post.metaDesc || '')}</p>

        <table class="spec-table" aria-label="Thông số quy cách cơ bản">
          <tbody>
            <tr><th>Tên mẫu</th><td>${esc(post.subTitle || post.title)}</td></tr>
            <tr><th>Màu sắc</th><td>${esc(post.colors || 'Theo yêu cầu')}</td></tr>
            <tr><th>Chất liệu</th><td>${esc(post.material || 'Sản xuất tại xưởng')}</td></tr>
            <tr><th>Quy cách</th><td>${esc(post.styleSpec || 'Sản xuất theo yêu cầu')}</td></tr>
            <tr><th>Hóa đơn VAT</th><td>Có cung cấp (MST: ${BRAND.taxID})</td></tr>
          </tbody>
        </table>

        <div class="price-callout">
          <strong>Báo giá theo số lượng &amp; quy cách thực tế</strong>
          <span>Gửi số lượng, màu sắc và nội dung in ấn để xưởng tư vấn mẫu và báo giá chi tiết.</span>
        </div>

        <div class="product-cta-stack">
          <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo btn-lg">${SVG.chat} Chat Zalo nhận mẫu &amp; báo giá</a>
          <div class="product-cta-row">
            <a href="tel:${BRAND.hnTelPlain}" class="btn btn-primary">${SVG.phone} HN: ${BRAND.hnPhone}</a>
            <a href="tel:${BRAND.hcmTelPlain}" class="btn btn-outline">${SVG.phone} HCM: ${BRAND.hcmPhone}</a>
          </div>
          <a href="/lien-he/" class="btn btn-gold-outline">Soạn yêu cầu báo giá chi tiết</a>
        </div>
      </div>
    </section>

    <div class="article-layout">
      <article class="article-card">
        <div class="prose">${contentWithFaq}</div>
        ${tagPills ? `<div class="tag-list">${tagPills}</div>` : ''}
        ${buildByline(post, cat.label)}
      </article>

      <aside class="sidebar-stack" aria-label="Hỗ trợ & danh mục">
        <div class="widget">
          <h3>Liên hệ đặt mẫu nhanh</h3>
          <p style="font-size:.9rem;margin-bottom:8px;"><strong>Hà Nội:</strong> <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></p>
          <p style="font-size:.9rem;margin-bottom:8px;"><strong>TP.HCM:</strong> <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></p>
          <p style="font-size:.86rem;color:var(--color-muted);margin-bottom:12px;">Email: <a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
          <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo" style="width:100%;">${SVG.chat} Nhắn Zalo ngay</a>
        </div>
        <div class="widget">
          <h3>Danh mục sản phẩm</h3>
          <ul class="widget-links">
            <li><a href="/hoa-cai-ao-dai-bieu/">Hoa cài áo đại biểu</a></li>
            <li><a href="/hoa-cai-ao-su-kien/">Hoa cài áo sự kiện</a></li>
            <li><a href="/huy-hieu-tron/">Huy hiệu tròn &amp; lá cờ</a></li>
            <li><a href="/bang-ten-the-ten/">Bảng tên – Thẻ tên</a></li>
            <li><a href="/blog/">Blog kiến thức &amp; hướng dẫn</a></li>
            <li><a href="/lien-he/">Liên hệ 2 cơ sở</a></li>
          </ul>
        </div>
      </aside>
    </div>

    <section class="section">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Gợi ý thêm</span>
          <h2>Sản Phẩm Liên Quan</h2>
        </div>
        <a href="/" class="link-arrow">Xem tất cả sản phẩm →</a>
      </div>
      <div class="card-grid">
        ${relatedFill.map(p => renderProductCard(p, false)).join('')}
      </div>
    </section>
  </div>`;

  // Truthful Product Entity (NO fake offers/price/availability/reviews/rating!)
  const imageObjs = gallery.map(g => ({
    '@type': 'ImageObject',
    url: toAbs(g.path),
    contentUrl: toAbs(g.path),
    name: g.alt
  }));

  const schemaGraph = [
    ...orgGraph(),
    {
      '@type': 'Product',
      name: post.title,
      sku: post.slug,
      category: cat.label,
      description: post.metaDesc || post.title,
      url: canonical,
      image: imageObjs,
      brand: { '@type': 'Brand', name: BRAND.name },
      manufacturer: { '@id': `${SITE}/#organization` },
      ...(post.material ? { material: post.material } : {}),
      ...(post.colors ? { color: post.colors } : {})
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: cat.label, item: `${SITE}${cat.url}` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonical }
      ]
    }
  ];
  const faqNode = buildFaqSchema(faqs);
  if (faqNode) schemaGraph.push(faqNode);

  return renderShell({
    title: `${post.title} | Cờ Hoa Việt`,
    description: post.metaDesc || `${post.title} sản xuất trực tiếp tại xưởng Cờ Hoa Việt.`,
    canonical,
    ogImage: post.thumb,
    preloadImg: mainSrc,
    schemaGraph,
    activeNav: post.category === 'bang-ten' ? 'bang-ten-the-ten' : (post.category === 'huy-hieu-tron' ? 'huy-hieu-tron' : 'hoa-cai-ao-dai-bieu'),
    bodyHtml
  });
}

function buildLandingPage(page, allPosts, allPages) {
  const canonical = `${SITE}/${page.slug}/`;
  const title = TITLE_OVERRIDES[`page:${page.slug}`] || `${page.title} | Cờ Hoa Việt`;
  const normHtml = normalizeContentHtml(page.content);
  const { html: contentWithFaq, faqs } = extractAndConvertFaqs(normHtml);
  const heroImg = page.thumb || 'assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp';

  const catMap = { 'hoa-cai-ao-dai-bieu': 'hoa-cai-ao', 'hoa-cai-ao-su-kien': 'hoa-cai-ao', 'huy-hieu-tron': 'huy-hieu-tron', 'bang-ten-the-ten': 'bang-ten' };
  const targetCat = catMap[page.slug];
  let matched = targetCat ? allPosts.filter(p => p.category === targetCat) : allPosts;
  if (matched.length < 4) matched = matched.concat(allPosts.filter(p => !matched.includes(p))).slice(0, 4);

  const bodyHtml = `
  <section class="landing-hero">
    <div class="container hero-grid">
      <div>
        <span class="badge">${esc(page.promoBadge || 'Xưởng sản xuất trực tiếp – Giao hàng toàn quốc')}</span>
        <h1>${esc(page.title)}</h1>
        <p>${esc(page.metaDesc || '')}</p>
        <div class="hero-actions">
          <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo btn-lg">${SVG.chat} Chat Zalo nhận mẫu</a>
          <a href="tel:${BRAND.hnTelPlain}" class="btn btn-outline btn-lg">${SVG.phone} HN: ${BRAND.hnPhone}</a>
        </div>
      </div>
      <div class="landing-hero-img">
        <img src="/${esc(heroImg)}" alt="${esc(page.thumbAlt || page.title)}" width="800" height="450" fetchpriority="high" decoding="sync">
      </div>
    </div>
  </section>

  ${buildTrustStrip()}

  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Trang chủ</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <span class="breadcrumb-current">${esc(page.title)}</span>
    </nav>

    <div class="article-layout" style="margin-top:0;">
      <article class="article-card">
        <div class="prose">${contentWithFaq}</div>
        ${buildByline(page, page.title)}
      </article>

      <aside class="sidebar-stack">
        <div class="widget">
          <h3>Tư vấn &amp; báo giá</h3>
          <p style="font-size:.9rem;margin-bottom:8px;"><strong>HN:</strong> <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></p>
          <p style="font-size:.9rem;margin-bottom:8px;"><strong>HCM:</strong> <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></p>
          <p style="font-size:.86rem;color:var(--color-muted);margin-bottom:12px;">Email: <a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
          <a href="/lien-he/" class="btn btn-primary" style="width:100%;">Soạn yêu cầu báo giá</a>
        </div>
        <div class="widget">
          <h3>Trang danh mục khác</h3>
          <ul class="widget-links">
            ${allPages.map(pg => `<li><a href="/${esc(pg.slug)}/"${pg.slug === page.slug ? ' class="active"' : ''}>${esc(pg.title)}</a></li>`).join('')}
            <li><a href="/blog/">Blog kiến thức</a></li>
          </ul>
        </div>
      </aside>
    </div>

    <section class="section">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Mẫu thực tế tại xưởng</span>
          <h2>Các Sản Phẩm Liên Quan</h2>
        </div>
        <a href="/" class="link-arrow">Xem toàn bộ →</a>
      </div>
      <div class="card-grid">
        ${matched.slice(0, 4).map(p => renderProductCard(p, false)).join('')}
      </div>
    </section>
  </div>`;

  const schemaGraph = [
    ...orgGraph(),
    {
      '@type': 'WebPage',
      name: page.title,
      description: page.metaDesc || page.title,
      url: canonical,
      primaryImageOfPage: { '@type': 'ImageObject', url: toAbs(heroImg) },
      publisher: { '@id': `${SITE}/#organization` }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: page.title, item: canonical }
      ]
    }
  ];
  const faqNode = buildFaqSchema(faqs);
  if (faqNode) schemaGraph.push(faqNode);

  return renderShell({
    title,
    description: page.metaDesc || title,
    canonical,
    ogImage: heroImg,
    preloadImg: `/${heroImg}`,
    schemaGraph,
    activeNav: page.slug,
    bodyHtml
  });
}

function buildBlogIndex(blogs) {
  const bodyHtml = `
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Trang chủ</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <span class="breadcrumb-current">Blog Kiến Thức</span>
    </nav>

    <div class="section-head" style="margin-bottom:var(--space-6);">
      <div>
        <span class="section-eyebrow">Cẩm nang &amp; Kinh nghiệm</span>
        <h1>Blog Kiến Thức Hoa Cài Áo Đại Biểu &amp; Sự Kiện</h1>
        <p class="section-desc">Giải đáp chi tiết cách chọn kiểu dáng, màu sắc, chất liệu ruy băng và quy trình đặt hoa cài áo đại hội, hội nghị số lượng lớn tại xưởng Cờ Hoa Việt.</p>
      </div>
    </div>

    <div class="filter-toolbar">
      <div class="filter-tabs" role="tablist" aria-label="Chuyên mục blog">
        <button type="button" class="tab-btn active" data-blog-topic="all">Tất cả (${blogs.length})</button>
        <button type="button" class="tab-btn" data-blog-topic="kien-thuc-hoa-cai-ao">Kiến thức hoa cài áo</button>
        <button type="button" class="tab-btn" data-blog-topic="kinh-nghiem-su-kien">Kinh nghiệm sự kiện</button>
        <button type="button" class="tab-btn" data-blog-topic="huong-dan-dat-hang">Hướng dẫn đặt hàng</button>
      </div>
      <div>
        <label for="blogSearchInput" class="sr-only">Tìm bài viết blog</label>
        <input type="search" id="blogSearchInput" class="search-input" style="min-width:240px;" placeholder="Tìm bài viết...">
      </div>
    </div>

    <div class="card-grid" id="blogGrid" style="margin-bottom:var(--space-10);">
      ${blogs.map(renderBlogCard).join('')}
    </div>
  </div>`;

  const schemaGraph = [
    ...orgGraph(),
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog Kiến Thức', item: `${SITE}/blog/` }
      ]
    },
    {
      '@type': 'Blog',
      name: 'Blog Kiến Thức Hoa Cài Áo Đại Biểu & Sự Kiện | Cờ Hoa Việt',
      url: `${SITE}/blog/`,
      publisher: { '@id': `${SITE}/#organization` },
      blogPost: blogs.map(b => ({
        '@type': 'BlogPosting',
        headline: b.title,
        url: `${SITE}/blog/${b.slug}/`,
        datePublished: b.createdAt
      }))
    }
  ];

  return renderShell({
    title: 'Blog Kiến Thức Hoa Cài Áo Đại Biểu | Cờ Hoa Việt',
    description: 'Cẩm nang chọn hoa cài áo đại biểu, nơ 8 cánh, nơ xếp ly, hoa hồng đỏ và kinh nghiệm tổ chức đại hội, hội nghị tại xưởng Cờ Hoa Việt.',
    canonical: `${SITE}/blog/`,
    ogImage: blogs[0]?.thumb || 'assets/uploads/hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp',
    schemaGraph,
    activeNav: 'blog',
    bodyHtml
  });
}

function buildBlogDetail(blog, allBlogs, allPosts) {
  const canonical = `${SITE}/blog/${blog.slug}/`;
  const title = TITLE_OVERRIDES[`blog:${blog.slug}`] || `${blog.title} | Blog Cờ Hoa Việt`;
  const normHtml = normalizeContentHtml(blog.content);
  const { html: contentWithFaq, faqs } = extractAndConvertFaqs(normHtml);
  const heroImg = blog.thumb || 'assets/uploads/hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp';
  const topicLabel = BLOG_TOPICS[blog.topic] || 'Kiến thức';
  const otherBlogs = allBlogs.filter(b => b.slug !== blog.slug);

  const bodyHtml = `
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Trang chủ</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <a href="/blog/">Blog</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <span class="breadcrumb-current">${esc(blog.title)}</span>
    </nav>

    <div class="article-layout" style="margin-top:0;">
      <article class="article-card">
        <span class="badge">${esc(topicLabel)}</span>
        <h1 style="margin-top:var(--space-3);font-size:clamp(1.5rem,2.6vw,2.1rem);">${esc(blog.title)}</h1>
        <div class="blog-meta">
          <span>Tác giả: <strong>${esc(blog.author || BRAND.name)}</strong></span>
          <span>Đăng ngày: ${esc(formatDateVn(blog.createdAt))}</span>
          ${blog.updatedAt ? `<span>Cập nhật: ${esc(formatDateVn(blog.updatedAt))}</span>` : ''}
        </div>

        <div class="blog-hero-img">
          <img src="/${esc(heroImg)}" alt="${esc(blog.thumbAlt || blog.title)}" width="800" height="500" fetchpriority="high" decoding="sync">
        </div>

        ${blog.directAnswer ? `<div class="geo-answer-box"><strong>${esc(blog.geoQuestion || 'Tóm tắt nhanh')}</strong><p>${esc(blog.directAnswer)}</p></div>` : ''}

        <div class="prose">${contentWithFaq}</div>
        ${buildByline(blog, `Blog – ${topicLabel}`)}
      </article>

      <aside class="sidebar-stack">
        <div class="widget">
          <h3>Bài viết gần đây</h3>
          <ul class="widget-links">
            ${allBlogs.map(b => `<li><a href="/blog/${esc(b.slug)}/"${b.slug === blog.slug ? ' class="active"' : ''}>${esc(b.title)}</a></li>`).join('')}
          </ul>
        </div>
        <div class="widget">
          <h3>Liên hệ tư vấn</h3>
          <p style="font-size:.9rem;margin-bottom:8px;"><strong>HN:</strong> <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} ${BRAND.hnPhone}</a></p>
          <p style="font-size:.9rem;margin-bottom:12px;"><strong>HCM:</strong> <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} ${BRAND.hcmPhone}</a></p>
          <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener" class="btn btn-zalo" style="width:100%;">${SVG.chat} Chat Zalo nhận mẫu</a>
        </div>
      </aside>
    </div>

    <section class="section">
      <div class="section-head">
        <div>
          <span class="section-eyebrow">Sản phẩm gợi ý</span>
          <h2>Mẫu Hoa Cài Áo &amp; Huy Hiệu Liên Quan</h2>
        </div>
        <a href="/" class="link-arrow">Xem tất cả →</a>
      </div>
      <div class="card-grid">
        ${allPosts.slice(0, 4).map(p => renderProductCard(p, false)).join('')}
      </div>
    </section>

    ${otherBlogs.length ? `<section class="section section-alt">
      <div class="section-head">
        <div><h2>Bài Viết Khác Trong Blog</h2></div>
        <a href="/blog/" class="link-arrow">Xem tất cả →</a>
      </div>
      <div class="card-grid-3">${otherBlogs.slice(0, 3).map(renderBlogCard).join('')}</div>
    </section>` : ''}
  </div>`;

  const schemaGraph = [
    ...orgGraph(),
    {
      '@type': 'BlogPosting',
      headline: blog.title,
      description: blog.metaDesc || blog.directAnswer || blog.title,
      url: canonical,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      image: [toAbs(heroImg)],
      articleSection: topicLabel,
      datePublished: blog.createdAt,
      dateModified: blog.updatedAt || blog.createdAt,
      author: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: BRAND.name },
      publisher: { '@id': `${SITE}/#organization` }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog Kiến Thức', item: `${SITE}/blog/` },
        { '@type': 'ListItem', position: 3, name: blog.title, item: canonical }
      ]
    }
  ];
  const faqNode = buildFaqSchema(faqs);
  if (faqNode) schemaGraph.push(faqNode);

  return renderShell({
    title,
    description: blog.metaDesc || blog.directAnswer || blog.title,
    canonical,
    ogType: 'article',
    ogImage: heroImg,
    preloadImg: `/${heroImg}`,
    schemaGraph,
    activeNav: 'blog',
    bodyHtml
  });
}

function buildContactPage() {
  const canonical = `${SITE}/lien-he/`;
  const bodyHtml = `
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Trang chủ</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <span class="breadcrumb-current">Liên hệ &amp; Báo giá</span>
    </nav>

    <div class="section-head" style="margin-bottom:var(--space-6);">
      <div>
        <span class="section-eyebrow">Thông tin chính thức</span>
        <h1>Liên Hệ Xưởng Sản Xuất Cờ Hoa Việt</h1>
        <p class="section-desc">Tiếp nhận tư vấn mẫu, thiết kế và báo giá số lượng lớn hoa cài áo đại biểu, hoa cài áo sự kiện, huy hiệu tròn in logo và bảng tên nhân viên trên toàn quốc.</p>
      </div>
    </div>

    <div class="contact-band" style="margin-bottom:var(--space-12);">
      <div>
        <div class="branch-list" style="margin-top:0;">
          <div class="branch-card">
            <h3>Cơ sở 1 – Hà Nội</h3>
            <p><strong>Địa chỉ:</strong> ${BRAND.hnAddr}</p>
            <p><strong>Hotline / Zalo:</strong> <a href="tel:${BRAND.hnTelPlain}">${BRAND.hnContact} – ${BRAND.hnPhone}</a></p>
            <p><strong>Hỗ trợ kỹ thuật &amp; giao nhận:</strong> <a href="tel:${BRAND.hnSupportTel}">${BRAND.hnSupport}</a></p>
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <a href="tel:${BRAND.hnTelPlain}" class="btn btn-sm btn-primary">${SVG.phone} Gọi Hà Nội</a>
              <a href="https://maps.google.com/?q=${encodeURIComponent('16E 145 Quan Nhân, Thanh Xuân, Hà Nội')}" target="_blank" rel="noopener" class="btn btn-sm btn-outline">Xem bản đồ</a>
            </div>
          </div>

          <div class="branch-card">
            <h3>Cơ sở 2 – TP. Hồ Chí Minh</h3>
            <p><strong>Địa chỉ:</strong> ${BRAND.hcmAddr}</p>
            <p><strong>Hotline / Zalo:</strong> <a href="tel:${BRAND.hcmTelPlain}">${BRAND.hcmContact} – ${BRAND.hcmPhone}</a></p>
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <a href="tel:${BRAND.hcmTelPlain}" class="btn btn-sm btn-primary">${SVG.phone} Gọi TP.HCM</a>
              <a href="https://maps.google.com/?q=${encodeURIComponent('33/59 Lâm Thị Hố, Trung Mỹ Tây, TP. Hồ Chí Minh')}" target="_blank" rel="noopener" class="btn btn-sm btn-outline">Xem bản đồ</a>
            </div>
          </div>

          <div class="branch-card">
            <h3>Thông tin pháp lý &amp; kênh điện tử</h3>
            <p><strong>Thương hiệu:</strong> ${BRAND.name}</p>
            <p><strong>Website:</strong> <a href="${SITE}/">hoacaiaodaibieu.vn</a></p>
            <p><strong>Email:</strong> <a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
            <p><strong>Mã số thuế:</strong> ${BRAND.taxID}</p>
            <p><strong>Zalo tư vấn:</strong> <a href="${BRAND.zaloUrl}" target="_blank" rel="noopener">${BRAND.hnContact} ${BRAND.hnPhone}</a></p>
          </div>
        </div>
      </div>

      ${renderQuoteForm('contact-quote')}
    </div>
  </div>`;

  const schemaGraph = [
    ...orgGraph(),
    {
      '@type': 'ContactPage',
      name: 'Liên hệ Cờ Hoa Việt – Hà Nội & TP.HCM',
      url: canonical,
      description: 'Thông tin liên hệ 2 cơ sở Cờ Hoa Việt tại Hà Nội và TP.HCM, mã số thuế, email và form soạn yêu cầu báo giá nhanh.',
      mainEntity: { '@id': `${SITE}/#organization` }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Liên hệ', item: canonical }
      ]
    }
  ];

  return renderShell({
    title: 'Liên Hệ & Báo Giá Xưởng Cờ Hoa Việt | HN & TP.HCM',
    description: `Liên hệ xưởng sản xuất Cờ Hoa Việt tại Hà Nội (0975 121 636) và TP.HCM (0906 111 852). Email: ${BRAND.email}, MST: 0107346603.`,
    canonical,
    schemaGraph,
    activeNav: 'lien-he',
    bodyHtml,
    extraJs: ['/assets/js/contact-form.js']
  });
}

function writeIfChanged(relPath, content) {
  const abs = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const final = content.replace(/\s+$/, '') + '\n';
  if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8') !== final) {
    fs.writeFileSync(abs, final, 'utf8');
  }
  return Buffer.byteLength(final, 'utf8');
}

function buildSitemapXml(posts, blogs, pages, includeContact) {
  const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ts = x => new Date(x.updatedAt || x.createdAt || 0).getTime() || 0;
  const maxOf = arr => arr.length ? Math.max(...arr.map(ts)) : 0;
  const iso = t => new Date(t || Date.now()).toISOString().slice(0, 10);
  const latestAll = maxOf([...posts, ...blogs, ...pages]) || Date.now();
  const rows = [];
  const seen = new Set();
  const add = (p, t) => {
    const loc = `${SITE}${p}`;
    if (!seen.has(loc)) { seen.add(loc); rows.push({ loc, d: iso(t || latestAll) }); }
  };
  add('/', latestAll);
  pages.forEach(x => add(`/${x.slug}/`, ts(x)));
  posts.forEach(x => add(`/sanpham/${x.slug}/`, ts(x)));
  if (blogs.length) add('/blog/', maxOf(blogs));
  blogs.forEach(x => add(`/blog/${x.slug}/`, ts(x)));
  if (includeContact) add('/lien-he/', latestAll);
  const body = rows.map(r => `  <url>\n    <loc>${xml(r.loc)}</loc>\n    <lastmod>${r.d}</lastmod>\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// Run build
const dataPath = path.join(ROOT, 'assets', 'data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const isLive = x => {
  const st = x.status || 'published';
  if (st === 'draft') return false;
  if (st === 'scheduled') { const t = Date.parse(x.publishAt); return !isNaN(t) && t <= Date.now(); }
  return true;
};
const posts = (data.posts || []).filter(isLive);
const blogs = (data.blogs || []).filter(isLive).sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
const pages = (data.pages || []).filter(isLive);
const tags = data.tags || [];

const manifestDirs = [];
let built = 0;

// 1. Homepage
const hb = writeIfChanged('index.html', buildHomepage(posts, blogs, pages));
console.log(`  OK index.html (${Math.round(hb / 1024)} KB)`);
built++;

// 2. Landing pages
for (const pg of pages) {
  const dir = pg.slug;
  manifestDirs.push(dir);
  const b = writeIfChanged(`${dir}/index.html`, buildLandingPage(pg, posts, pages));
  console.log(`  OK /${dir}/index.html (${Math.round(b / 1024)} KB)`);
  built++;
}

// 3. Product pages
for (const p of posts) {
  const dir = `sanpham/${p.slug}`;
  manifestDirs.push(dir);
  const b = writeIfChanged(`${dir}/index.html`, buildProductPage(p, posts, tags));
  console.log(`  OK /${dir}/index.html (${Math.round(b / 1024)} KB)`);
  built++;
}

// 4. Blog index & articles
if (blogs.length) {
  const b = writeIfChanged('blog/index.html', buildBlogIndex(blogs));
  console.log(`  OK /blog/index.html (${Math.round(b / 1024)} KB)`);
  built++;
}
for (const bl of blogs) {
  const dir = `blog/${bl.slug}`;
  manifestDirs.push(dir);
  const b = writeIfChanged(`${dir}/index.html`, buildBlogDetail(bl, blogs, posts));
  console.log(`  OK /${dir}/index.html (${Math.round(b / 1024)} KB)`);
  built++;
}

// 5. New Contact page (/lien-he/)
manifestDirs.push('lien-he');
const cb = writeIfChanged('lien-he/index.html', buildContactPage());
console.log(`  OK /lien-he/index.html (${Math.round(cb / 1024)} KB)`);
built++;

// 6. Manifest + Sitemap (leaving the 3 legacy dirs untouched)
writeIfChanged('tools/prerender-manifest.json', JSON.stringify({ dirs: manifestDirs.sort() }, null, 2) + '\n');
writeIfChanged('sitemap.xml', buildSitemapXml(posts, blogs, pages, true));
console.log(`\nBuilt ${built} static HTML pages, updated sitemap.xml & prerender-manifest.json.`);
