#!/usr/bin/env node
/**
 * TẠO TRANG HTML TĨNH (PRERENDER) CHO hoacaiaodaibieu.vn
 * ---------------------------------------------------------------------------
 * Đọc assets/data.json, mở từng trang mẫu (post-detail.html, blog-detail.html, page.html,
 * blog.html, index.html) bằng Chromium headless, đợi website tự dựng nội dung, rồi lưu HTML
 * đã dựng xong ra đúng đường dẫn đẹp:
 *
 *   /sanpham/{slug}/index.html   (bài sản phẩm)
 *   /blog/{slug}/index.html      (bài blog)
 *   /blog/index.html             (danh sách blog)
 *   /{slug}/index.html           (trang đích)
 *   /index.html                  (trang chủ, ghi đè tại chỗ)
 *   /sitemap.xml                 (tạo lại theo data.json)
 *
 * Nhờ đó Google và bot AI (không chạy JavaScript) đọc được đầy đủ chữ, ảnh, FAQ, schema,
 * và các URL trả về HTTP 200 thay vì đi qua 404.html.
 *
 * Cách chạy:  npm i playwright && npx playwright install chromium && node tools/prerender.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const ROOT = path.resolve(process.argv[2] || process.cwd());
const SITE = 'https://hoacaiaodaibieu.vn';
const MARKER_NAME = 'x-prerendered';
const MANIFEST = path.join(ROOT, 'tools', 'prerender-manifest.json');
const RESERVED = new Set(['sanpham', 'blog', 'tag', 'assets', 'tools', 'admin', 'ads-tracker', 'index', 'page',
    '404', 'post-detail', 'blog-detail', 'github', 'cdn-cgi']);
const SLUG_RE = /^[a-z0-9][a-z0-9_-]*$/i;

// Tính <base> theo vị trí thật của trang: đúng ở tên miền gốc, GitHub Pages thư mục con (user.github.io/repo/) và file://
const BASE_SCRIPT = "(function(){var d=/*SITE_DEPTH*/0,l=location,s=l.pathname.split('/').filter(Boolean);if(s.length&&/\\.[a-z0-9]+$/i.test(s[s.length-1]))s.pop();var r=s.slice(0,Math.max(0,s.length-d));document.write('<base href=\"'+(l.protocol==='file:'?'file://':'')+'/'+r.join('/')+(r.length?'/':'')+'\">');})();";

const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml',
    '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
    '.woff': 'font/woff', '.woff2': 'font/woff2'
};

const log = (...a) => console.log(...a);
const warn = (...a) => console.warn('⚠️ ', ...a);

function toSlug(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
const slugOf = (item, fallbackTitle) => (item && item.slug) ? String(item.slug) : toSlug(item && item.title || fallbackTitle);

// ---------------------------------------------------------------------------
// Máy chủ tĩnh tạm thời (chỉ để Chromium mở website cục bộ)
// ---------------------------------------------------------------------------
function startServer() {
    return new Promise(resolve => {
        const server = http.createServer((req, res) => {
            try {
                const u = new URL(req.url, 'http://127.0.0.1');
                let rel = decodeURIComponent(u.pathname);
                let file = path.normalize(path.join(ROOT, rel));
                if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('403'); }
                if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
                if (!fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('404'); }
                res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
                fs.createReadStream(file).pipe(res);
            } catch (e) { res.writeHead(500); res.end('500'); }
        });
        server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
    });
}

// ---------------------------------------------------------------------------
// Dựng 1 trang và trả về HTML đã render
// ---------------------------------------------------------------------------
async function renderPage(browser, port, job) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    try {
        await ctx.addInitScript(() => { window.__PRERENDER__ = true; });
        // Chỉ cho phép tải tài nguyên từ máy chủ cục bộ: kết quả ổn định, không dính GTM/quảng cáo/phông ngoài
        await ctx.route('**/*', route => {
            const host = new URL(route.request().url()).hostname;
            return host === '127.0.0.1' ? route.continue() : route.abort();
        });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));

        await page.goto(`http://127.0.0.1:${port}/${job.template}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        try {
            await page.waitForFunction(sel => {
                const el = document.querySelector(sel.target);
                return sel.needChildren ? (el && el.children.length > 0) : !!el;
            }, { target: job.wait, needChildren: !!job.waitChildren }, { timeout: 20000 });
        } catch (e) {
            if (!job.optionalWait) throw new Error('Quá thời gian chờ nội dung (' + job.wait + ')' + (errors.length ? ' – lỗi JS: ' + errors[0] : ''));
        }
        await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => { });
        await page.waitForTimeout(250);

        if (job.canonical) {
            const canonical = await page.evaluate(() => (document.querySelector('link[rel="canonical"]') || {}).href || '');
            if (canonical.replace(/\/+$/, '') !== job.canonical.replace(/\/+$/, '')) {
                throw new Error(`Canonical không khớp (nhận "${canonical}", cần "${job.canonical}") – có thể không tìm thấy đúng bài theo slug`);
            }
        }

        await page.evaluate(({ markerName }) => {
            // Gỡ mọi thẻ noindex chỉ dùng cho file template nguồn (post-detail.html / blog-detail.html / page.html)
            document.querySelectorAll('meta[name="robots"]').forEach(m => {
                if (/noindex/i.test(m.getAttribute('content') || '')) m.remove();
            });

            // Bảo đảm không lọt nút/thanh quản trị vào HTML tĩnh công khai
            ['adminHeaderBtn', 'blogAdminBar', 'adminBlogEditWrap', 'adminBlogViewWrap', 'adminEditBlogPill', 'adminViewWrap', 'adminPageViewWrap'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.remove();
            });

            // Liên kết nội bộ: về dạng tương đối so với thư mục gốc website (có <base> hoặc đứng ở gốc đều đúng,
            // chạy được trên tên miền, GitHub Pages thư mục con và cả khi mở file trực tiếp)
            document.querySelectorAll('a[href]').forEach(a => {
                const h = a.getAttribute('href');
                if (h === 'index.html' || h === '/') a.setAttribute('href', './');
                else if (h === 'blog.html') a.setAttribute('href', 'blog/');
                else if (h.startsWith('/') && !h.startsWith('//')) a.setAttribute('href', h.slice(1));
            });

            // Gỡ mọi <base> sinh lúc dựng (đang trỏ về máy chủ thử nghiệm) và script tính base cũ
            document.querySelectorAll('base').forEach(b => b.remove());
            document.querySelectorAll('script').forEach(sc => { if (sc.textContent.includes('SITE_DEPTH')) sc.remove(); });

            // Trình duyệt dồn khoảng trắng sau </body> vào trong body mỗi lần mở lại file -> dọn để file không "phình" dần
            while (document.body.lastChild && document.body.lastChild.nodeType === 3 && !document.body.lastChild.textContent.trim()) {
                document.body.removeChild(document.body.lastChild);
            }
            // Dấu hiệu nhận biết file do script tạo ra (để dọn an toàn khi bài bị xóa)
            if (!document.querySelector(`meta[name="${markerName}"]`)) {
                const m = document.createElement('meta');
                m.setAttribute('name', markerName);
                m.setAttribute('content', 'cohoaviet');
                document.head.appendChild(m);
            }
        }, { markerName: MARKER_NAME });

        let html = await page.content();
        // Trang nằm trong thư mục con: script tính base động (đúng ở mọi môi trường) + <base href="/"> tĩnh
        // cho bot không chạy JavaScript (tên miền chính luôn ở gốc "/")
        if ((job.depth || 0) >= 1) {
            const inject = `<script>${BASE_SCRIPT.replace('/*SITE_DEPTH*/0', String(job.depth))}</script>\n<base href="/">`;
            html = html.replace(/<head[^>]*>/i, m => `${m}\n${inject}`);
        }
        return html;
    } finally {
        await ctx.close();
    }
}

// ---------------------------------------------------------------------------
// Sitemap
// ---------------------------------------------------------------------------
function buildSitemap(posts, blogs, pages) {
    const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const ts = x => new Date(x.updatedAt || x.createdAt || 0).getTime() || 0;
    const maxOf = arr => arr.length ? Math.max(...arr.map(ts)) : 0;
    const iso = t => new Date(t || Date.now()).toISOString().slice(0, 10);
    const latestAll = maxOf([...posts, ...blogs, ...pages]) || Date.now();
    const rows = [], seen = new Set();
    const add = (p, t) => { const loc = SITE + p; if (!seen.has(loc)) { seen.add(loc); rows.push({ loc, d: iso(t || latestAll) }); } };
    add('/', latestAll);
    pages.forEach(x => add(`/${slugOf(x)}/`, ts(x)));
    posts.forEach(x => add(`/sanpham/${slugOf(x)}/`, ts(x)));
    if (blogs.length) add('/blog/', maxOf(blogs));
    blogs.forEach(x => add(`/blog/${slugOf(x)}/`, ts(x)));
    if (fs.existsSync(path.join(ROOT, 'lien-he', 'index.html'))) add('/lien-he/', latestAll);
    const body = rows.map(r => `  <url>\n    <loc>${xml(r.loc)}</loc>\n    <lastmod>${r.d}</lastmod>\n  </url>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// ---------------------------------------------------------------------------
// Chính
// ---------------------------------------------------------------------------
(async () => {
    const dataFile = path.join(ROOT, 'assets', 'data.json');
    if (!fs.existsSync(dataFile)) { console.error('❌ Không thấy assets/data.json trong ' + ROOT); process.exit(1); }
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    // Chỉ dựng bài ĐÃ ĐĂNG: bỏ bản nháp và bài hẹn giờ chưa đến hạn
    const isLive = x => {
        const st = x.status || 'published';
        if (st === 'draft') return false;
        if (st === 'scheduled') { const t = Date.parse(x.publishAt); return !isNaN(t) && t <= Date.now(); }
        return true;
    };
    const live = a => (Array.isArray(a) ? a : []).filter(x => x && isLive(x));
    const posts = live(data.posts), blogs = live(data.blogs), pages = live(data.pages);

    const jobs = [];
    const skip = [];
    const addJob = (kind, item, dir, template, canonicalPath) => {
        const slug = slugOf(item);
        if (!slug || !SLUG_RE.test(slug)) return skip.push(`${kind}: slug không hợp lệ "${slug}"`);
        if (kind === 'trang' && RESERVED.has(slug.toLowerCase())) return skip.push(`${kind}: slug "${slug}" trùng tên thư mục hệ thống`);
        jobs.push({
            kind, slug, out: path.join(dir(slug), 'index.html'), outDir: dir(slug), depth: dir(slug).split('/').length,
            template: `${template}?s=${encodeURIComponent(slug)}`, wait: '#contentByline',
            canonical: SITE + canonicalPath(slug)
        });
    };
    posts.forEach(p => addJob('sản phẩm', p, s => `sanpham/${s}`, 'post-detail.html', s => `/sanpham/${s}/`));
    blogs.forEach(b => addJob('blog', b, s => `blog/${s}`, 'blog-detail.html', s => `/blog/${s}/`));
    pages.forEach(p => addJob('trang', p, s => s, 'page.html', s => `/${s}/`));
    if (blogs.length) jobs.push({ kind: 'danh sách blog', slug: '', out: 'blog/index.html', outDir: 'blog', depth: 1, template: 'blog.html', wait: '#blogGrid', waitChildren: true, canonical: SITE + '/blog/' });
    jobs.push({ kind: 'trang chủ', slug: '', out: 'index.html', outDir: '', depth: 0, template: 'index.html', wait: '#productGrid', waitChildren: true, optionalWait: true, inPlace: true });

    skip.forEach(s => warn('Bỏ qua – ' + s));
    log(`🔧 Sẽ tạo ${jobs.length} trang tĩnh: ${posts.length} sản phẩm, ${blogs.length} blog, ${pages.length} trang đích + danh sách blog + trang chủ`);

    const { server, port } = await startServer();
    const browser = await chromium.launch();
    let ok = 0, fail = 0;
    const written = [];

    try {
        for (const job of jobs) {
            const label = `${job.kind}${job.slug ? ' "' + job.slug + '"' : ''}`;
            try {
                const html = await renderPage(browser, port, job);
                const target = path.join(ROOT, job.out);
                fs.mkdirSync(path.dirname(target), { recursive: true });
                const finalHtml = html.replace(/\s+$/, '') + '\n';   // luôn đúng 1 dấu xuống dòng cuối file (tránh file thay đổi sau mỗi lần chạy)
                if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== finalHtml) fs.writeFileSync(target, finalHtml);
                if (!job.inPlace && job.slug) written.push(job.outDir.split(path.sep).join('/'));
                if (job.kind === 'danh sách blog') written.push('blog-index');
                ok++;
                log(`  ✅ ${label} → /${job.out.split(path.sep).join('/')}  (${Math.round(Buffer.byteLength(finalHtml) / 1024)} KB)`);
            } catch (e) {
                fail++;
                console.error(`  ❌ ${label}: ${e.message}`);
            }
        }
    } finally {
        await browser.close();
        server.close();
    }

    // Dọn thư mục của bài đã xóa/đổi slug (chỉ xóa nếu đúng là file do script này tạo)
    let oldList = [];
    try { oldList = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).dirs || []; } catch (e) { }
    // Danh sách THEO KẾ HOẠCH (không phải theo kết quả): trang dựng lỗi vẫn giữ nguyên bản cũ, không bị xóa nhầm
    const nowDirs = jobs.filter(j => !j.inPlace && j.slug).map(j => j.outDir.split(path.sep).join('/'));
    for (const d of oldList) {
        if (nowDirs.includes(d)) continue;
        const idx = path.join(ROOT, d, 'index.html');
        const dirAbs = path.join(ROOT, d);
        if (!dirAbs.startsWith(ROOT + path.sep) || !fs.existsSync(idx)) continue;
        if (fs.readFileSync(idx, 'utf8').includes(`name="${MARKER_NAME}"`) && fs.readdirSync(dirAbs).every(f => f === 'index.html')) {
            fs.rmSync(dirAbs, { recursive: true, force: true });
            log(`  🧹 Đã xóa trang tĩnh cũ /${d}/`);
        }
    }
    // Hết bài blog -> bỏ luôn trang danh sách /blog/ do script tạo trước đó
    if (!blogs.length) {
        const bi = path.join(ROOT, 'blog', 'index.html');
        if (fs.existsSync(bi) && fs.readFileSync(bi, 'utf8').includes(`name="${MARKER_NAME}"`)) {
            fs.rmSync(bi);
            try { fs.rmdirSync(path.join(ROOT, 'blog')); } catch (e) { /* còn file khác thì giữ lại */ }
            log('  🧹 Đã xóa trang danh sách blog cũ /blog/');
        }
    }
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, JSON.stringify({ dirs: nowDirs.sort() }, null, 2) + '\n');

    fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), buildSitemap(posts, blogs, pages));
    log('🗺️  Đã cập nhật sitemap.xml');
    log(`\nKết quả: ${ok} thành công, ${fail} lỗi.`);
    process.exit(fail ? 1 : 0);
})().catch(e => { console.error('❌ Lỗi không mong muốn:', e); process.exit(1); });
