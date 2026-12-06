#!/usr/bin/env node
/**
 * TỰ ĐỘNG ĐĂNG CÁC BÀI HẸN GIỜ ĐÃ ĐẾN HẠN
 * ---------------------------------------------------------------------------
 * Bài hẹn giờ nằm trong assets/unpublished.json (không công khai trên web).
 * Khi đến giờ (publishAt), script chuyển bài sang assets/data.json với trạng thái "đã đăng",
 * giờ đăng bài = giờ hẹn, rồi cập nhật exportDate để trình duyệt khách tải lại dữ liệu mới.
 * GitHub Actions chạy script này định kỳ; nếu có bài được đăng, các bước sau sẽ dựng lại trang tĩnh + sitemap.
 *
 * Dùng:  node tools/publish-scheduled.js [thư-mục-gốc] [--now 2026-12-01T10:00:00Z]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const nowIdx = args.indexOf('--now');
const NOW = nowIdx >= 0 ? Date.parse(args[nowIdx + 1]) : Date.now();
if (isNaN(NOW)) { console.error('❌ Giá trị --now không hợp lệ'); process.exit(1); }
const ROOT = path.resolve(args.find((a, i) => !a.startsWith('--') && i !== nowIdx + 1) || process.cwd());
const DATA = path.join(ROOT, 'assets', 'data.json');
const UNPUB = path.join(ROOT, 'assets', 'unpublished.json');
const COLLECTIONS = ['posts', 'blogs', 'pages'];
const LABEL = { posts: 'sản phẩm', blogs: 'blog', pages: 'trang đích' };

function setOutput(name, value) {
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}
function finish(changed, count) {
    setOutput('changed', changed ? 'true' : 'false');
    setOutput('due_count', String(count));
    process.exit(0);
}

if (!fs.existsSync(UNPUB)) { console.log('Không có assets/unpublished.json: không có bài hẹn giờ.'); finish(false, 0); }
if (!fs.existsSync(DATA)) { console.error('❌ Không thấy assets/data.json'); process.exit(1); }

const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const unpub = JSON.parse(fs.readFileSync(UNPUB, 'utf8'));
let moved = 0, waiting = 0, nextAt = null;

for (const c of COLLECTIONS) {
    const pending = Array.isArray(unpub[c]) ? unpub[c] : [];
    const live = Array.isArray(data[c]) ? data[c] : [];
    const keep = [], due = [];
    for (const item of pending) {
        const t = item && item.status === 'scheduled' ? Date.parse(item.publishAt) : NaN;
        if (!isNaN(t) && t <= NOW) due.push({ item, t });
        else { keep.push(item); if (item && item.status === 'scheduled' && !isNaN(t)) { waiting++; nextAt = nextAt === null ? t : Math.min(nextAt, t); } }
    }
    if (!due.length) continue;

    due.sort((a, b) => b.t - a.t);                       // mới nhất lên đầu (cùng thứ tự với admin)
    const fresh = [];
    for (const { item, t } of due) {
        if (live.some(x => String(x.id) === String(item.id))) { console.log(`  ↪︎ ${LABEL[c]} "${item.title}" đã có sẵn trong data.json, chỉ gỡ khỏi danh sách hẹn giờ`); continue; }
        if (live.some(x => x.slug && x.slug === item.slug)) console.warn(`  ⚠️ Slug "${item.slug}" (${LABEL[c]}) trùng với một bài đã đăng`);
        const out = Object.assign({}, item, { status: 'published', createdAt: new Date(t).toISOString() });
        delete out.publishAt;
        fresh.push(out);
        moved++;
        console.log(`  ✅ Đăng ${LABEL[c]}: "${item.title}" (hẹn ${new Date(t).toISOString()})`);
    }
    data[c] = [...fresh, ...live];
    unpub[c] = keep;
}

if (!moved && JSON.stringify(unpub) === fs.readFileSync(UNPUB, 'utf8').trim()) {
    console.log(`Chưa có bài nào đến hạn. Đang chờ: ${waiting} bài${nextAt ? ', gần nhất lúc ' + new Date(nextAt).toISOString() : ''}.`);
    finish(false, 0);
}

// Tag chỉ còn bài đã đăng dùng thì công khai cùng bài; tag vẫn gắn với bài chờ đăng thì ở lại unpublished.json
const stillHidden = new Set();
COLLECTIONS.forEach(c => (unpub[c] || []).forEach(it => (it && it.tags || []).forEach(t => stillHidden.add(t))));
const publicSlugs = new Set((data.tags || []).map(t => t.slug));
unpub.tags = (Array.isArray(unpub.tags) ? unpub.tags : []).filter(tag => {
    if (stillHidden.has(tag.slug)) return true;
    if (!publicSlugs.has(tag.slug)) { data.tags = data.tags || []; data.tags.push(tag); publicSlugs.add(tag.slug); }
    return false;
});

data.exportDate = new Date(NOW).toISOString();           // buộc trình duyệt khách tải lại dữ liệu mới
unpub.exportDate = data.exportDate;
fs.writeFileSync(DATA, JSON.stringify(data));
fs.writeFileSync(UNPUB, JSON.stringify(unpub));
console.log(`\nĐã đăng ${moved} bài. Còn chờ: ${waiting} bài.`);
finish(moved > 0, moved);
