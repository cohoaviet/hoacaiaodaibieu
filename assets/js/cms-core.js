/**
 * FILE: assets/js/cms-core.js
 * BẢN HỢP NHẤT HOÀN CHỈNH (FULL ALL-IN-ONE V4.0):
 * 1. Lưu ảnh vật lý trực tiếp vào thư mục "assets/uploads/" (UploadFolderManager - File System Access API + IndexedDB Cache)
 * 2. Động cơ lưu trữ IndexedDB 500MB (Khóa đồng bộ async/await chống mất bài khi chuyển trang)
 * 3. Chuẩn hóa kích thước ảnh 4:3 (800x600 & 1000x750) + Watermark "hoacaiaodaibieu.vn 0975 121 636"
 * 4. Tự động đặt tên file ảnh chuẩn SEO (assets/uploads/ten-anh-seo.webp) & Tự động sinh/gắn Tag SEO
 * 5. Định tuyến URL sạch chuẩn SEO (SEORouter):
 *    - Bài đăng: hoacaiaodaibieu.vn/sanpham/hoa-cai-ao-dai-bieu-008/
 *    - Trang tĩnh: hoacaiaodaibieu.vn/hoa-cai-ao-dai-bieu/
 * 6. Bảo mật Tài khoản SHA-256 + Ẩn lượt xem với khách thường + Chống tấn công DoS + Thu thập SĐT Google Ads
 */

const MAX_STORAGE_QUOTA_KB = 512000; // 500 MB

function escapeHTML(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ============================================================================
// VIDEO YOUTUBE (tải khi bấm) & TRÍCH DẪN BÁO CHÍ
// ============================================================================
function parseYouTubeId(input) {
    const raw = String(input || '').trim();
    if (/^[\w-]{11}$/.test(raw)) return raw;
    try {
        const u = new URL(raw.startsWith('http') ? raw : 'https://' + raw);
        const host = u.hostname.replace(/^www\.|^m\./, '');
        let id = '';
        if (host === 'youtu.be') id = u.pathname.split('/')[1] || '';
        else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
            if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
            else {
                const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{11})/);
                if (m) id = m[2];
            }
        }
        return /^[\w-]{11}$/.test(id) ? id : '';
    } catch (e) { return ''; }
}

function buildYouTubeBlock({ url, title = '', caption = '', uploadDate = '' }) {
    const id = parseYouTubeId(url);
    if (!id) return '';
    const safeTitle = escapeHTML(title.trim() || 'Video hướng dẫn từ Cờ Hoa Việt');
    const dateAttr = uploadDate ? ` data-yt-date="${escapeHTML(uploadDate)}"` : '';
    const cap = caption.trim() ? `\n  <figcaption>${escapeHTML(caption.trim())}</figcaption>` : '';
    return `<figure class="yt-embed" data-yt-id="${id}" data-yt-title="${safeTitle}"${dateAttr}>\n  <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">▶ Xem video: ${safeTitle}</a>${cap}\n</figure>`;
}

function buildPressQuoteBlock({ quote, source, url = '', date = '' }) {
    const q = String(quote || '').trim();
    const src = String(source || '').trim();
    if (!q || !src) return '';
    let safeUrl = '';
    if (url) {
        try { const u = new URL(url.trim()); if (/^https?:$/.test(u.protocol)) safeUrl = u.href; } catch (e) { }
    }
    const srcHtml = safeUrl
        ? `<a href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener">${escapeHTML(src)}</a>`
        : escapeHTML(src);
    const dateHtml = date ? `, <time datetime="${escapeHTML(date)}">${escapeHTML(date)}</time>` : '';
    const citeAttr = safeUrl ? ` cite="${escapeHTML(safeUrl)}"` : '';
    return `<blockquote class="press-quote"${citeAttr}>\n  <p>${escapeHTML(q)}</p>\n  <footer>— <cite>${srcHtml}</cite>${dateHtml}</footer>\n</blockquote>`;
}

// Khối thông tin cuối bài: người đăng + giờ xuất bản + giờ cập nhật (chữ thật trong HTML để AI/Google đọc được)
function renderContentByline(afterEl, record, label) {
    if (!afterEl || !record) return;
    const old = document.getElementById('contentByline');
    if (old) old.remove();
    if (!document.getElementById('contentBylineStyle')) {
        const st = document.createElement('style');
        st.id = 'contentBylineStyle';
        st.textContent = '.content-byline{margin:28px 0 8px;padding:14px 16px;border-top:2px solid #e2e8f0;background:#f8fafc;border-radius:0 0 8px 8px;font-size:.9rem;line-height:1.65;color:#334155}.content-byline p{margin:0 0 4px}.content-byline strong{color:#0f172a}.content-byline time{font-weight:600}';
        document.head.appendChild(st);
    }
    const TZ = 'Asia/Ho_Chi_Minh';
    const fmt = iso => {
        const d = new Date(iso);
        if (isNaN(d)) return null;
        const text = d.toLocaleString('vi-VN', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
        const attr = new Date(d.getTime() + 7 * 3600000).toISOString().slice(0, 19) + '+07:00';
        return { text: text.replace(',', ''), attr };
    };
    const brand = SEOGEOHelper.brandInfo;
    const author = record.author || brand.name;
    const pub = fmt(record.createdAt);
    const upd = fmt(record.updatedAt);

    const box = document.createElement('footer');
    box.id = 'contentByline';
    box.className = 'content-byline';

    const addLine = (parts) => {
        const p = document.createElement('p');
        parts.forEach(part => {
            if (typeof part === 'string') p.appendChild(document.createTextNode(part));
            else p.appendChild(part);
        });
        box.appendChild(p);
    };
    const strong = t => { const e = document.createElement('strong'); e.textContent = t; return e; };
    const timeEl = t => { const e = document.createElement('time'); e.dateTime = t.attr; e.textContent = t.text + ' (GMT+7)'; return e; };

    const host = new URL(brand.domain).hostname;
    addLine([strong('Đăng bởi: '), author === brand.name ? `${brand.name} (${host})` : `${author} – ${brand.name} (${host})`]);
    if (pub) addLine([strong('Giờ đăng bài: '), timeEl(pub)]);
    if (upd && (!pub || upd.attr !== pub.attr)) {
        addLine([strong('Cập nhật lần cuối: '), timeEl(upd), record.updatedBy && record.updatedBy !== author ? ' bởi ' + record.updatedBy : '']);
    }
    addLine([strong('Liên hệ đặt hàng: '), brand.hotlineHN + ' | ' + brand.hotlineHCM]);
    if (label) addLine([strong('Chuyên mục: '), label]);

    afterEl.insertAdjacentElement('afterend', box);
}

function hydrateYouTubeEmbeds(root) {
    (root || document).querySelectorAll('figure.yt-embed[data-yt-id]').forEach(fig => {
        if (fig.dataset.ready === '1') return;
        const id = fig.dataset.ytId;
        if (!/^[\w-]{11}$/.test(id)) return;
        const title = fig.dataset.ytTitle || 'Video YouTube';
        const cap = fig.querySelector('figcaption');
        const box = document.createElement('div');
        box.className = 'yt-box';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'yt-play';
        btn.setAttribute('aria-label', 'Phát video: ' + title);
        const img = document.createElement('img');
        img.className = 'yt-thumb';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 480; img.height = 360;
        img.alt = title;
        img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
        const icon = document.createElement('span');
        icon.className = 'yt-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '▶';
        btn.append(img, icon);
        btn.addEventListener('click', () => {
            const f = document.createElement('iframe');
            f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
            f.title = title;
            f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            f.allowFullscreen = true;
            f.referrerPolicy = 'strict-origin-when-cross-origin';
            box.replaceChildren(f);
        }, { once: true });
        box.appendChild(btn);
        fig.replaceChildren(box);
        if (cap) fig.appendChild(cap);
        fig.dataset.ready = '1';
    });
}

const ROLES = {
    ADMIN: 'admin',
    EDITOR: 'editor'
};

function getValidRole() {
    const r = localStorage.getItem('current_role');
    return (r === ROLES.ADMIN || r === ROLES.EDITOR) ? r : ROLES.EDITOR;   // chưa đăng nhập = quyền thấp nhất
}

let currentUser = {
    username: 'admin',
    role: getValidRole()
};

const CATEGORY_NAMES = {
    'all': 'Tất Cả Sản Phẩm Nổi Bật',
    'hoa-cai-ao': 'Hoa Cài Áo Đại Biểu & Sự Kiện',
    'hoa-cai-ao-dai-bieu': 'Hoa Cài Áo Đại Biểu',
    'hoa-cai-ao-su-kien': 'Hoa Cài Áo Sự Kiện',
    'hoa-hong-do': 'Hoa Cài Áo - Hoa Hồng Đỏ',
    'hoa-hong-8cm': 'Hoa Cài Áo - Hoa Hồng 8cm',
    'no-8-canh': 'Hoa Cài Áo - Nơ 8 Cánh',
    'no-xep-ly': 'Hoa Cài Áo - Nơ Xếp Ly',
    'huy-hieu-tron': 'Huy Hiệu Tròn In Logo',
    'huy-hieu-hinh-la-co': 'Huy Hiệu Hình Lá Cờ',
    'bang-ten': 'Bảng Tên & Thẻ Tên'
};

const BLOG_TOPIC_NAMES = {
    'all': 'Tất Cả Bài Viết Blog SEO & GEO',
    'kien-thuc-hoa-cai-ao': 'Kiến Thức Hoa Cài Áo Đại Biểu',
    'kien-thuc-huy-hieu-tron': 'Kiến Thức Huy Hiệu Tròn',
    'kinh-nghiem-su-kien': 'Kinh Nghiệm Tổ Chức Đại Hội & Hội Nghị',
    'huong-dan-dat-hang': 'Hướng Dẫn Đặt Hàng & Thiết Kế Mẫu',
    'tin-tuc-co-hoa-viet': 'Tin Tức Xưởng Cờ Hoa Việt'
};

// ============================================================================
// 0. ĐỘNG CƠ LƯU TRỮ INDEXED-DB 500MB + KHO LƯU TRỮ FILE "assets/uploads/"
// ============================================================================
const HighCapacityDB = {
    dbName: 'CoHoaViet_CMS_500MB_DB',
    storeName: 'cms_data_store',
    dbInstance: null,
    isInitialized: false,
    initPromise: null,
    memoryCache: {
        cms_posts: null,
        cms_pages: null,
        cms_blogs: null,
        cms_tags: null,
        cms_uploads_cache: null // Lưu bản sao vật lý của các ảnh trong assets/uploads/
    },

    ready() {
        if (this.isInitialized) return Promise.resolve(true);
        if (this.initPromise) return this.initPromise;

        this.initPromise = new Promise((resolve) => {
            ['cms_posts', 'cms_pages', 'cms_blogs', 'cms_tags'].forEach(key => {
                try {
                    const raw = localStorage.getItem(key);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            this.memoryCache[key] = parsed;
                        }
                    }
                } catch (e) { }
            });

            if (!window.indexedDB) {
                this.isInitialized = true;
                resolve(false);
                return;
            }

            const request = indexedDB.open(this.dbName, 4);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName);
                }
            };

            request.onsuccess = (e) => {
                this.dbInstance = e.target.result;
                const tx = this.dbInstance.transaction(this.storeName, 'readonly');
                const store = tx.objectStore(this.storeName);

                let keysLoaded = 0;
                const keys = ['cms_posts', 'cms_pages', 'cms_blogs', 'cms_tags', 'cms_uploads_cache'];

                keys.forEach(key => {
                    const getReq = store.get(key);
                    getReq.onsuccess = () => {
                        if (getReq.result !== undefined && getReq.result !== null) {
                            this.memoryCache[key] = getReq.result;
                        } else if (Array.isArray(this.memoryCache[key]) && this.memoryCache[key].length > 0) {
                            this.setItem(key, this.memoryCache[key]);
                        }
                        keysLoaded++;
                        if (keysLoaded === keys.length) {
                            if (!this.memoryCache.cms_uploads_cache || typeof this.memoryCache.cms_uploads_cache !== 'object') {
                                this.memoryCache.cms_uploads_cache = {};
                            }
                            this.isInitialized = true;
                            window.dispatchEvent(new CustomEvent('cms_db_ready'));
                            resolve(true);
                        }
                    };
                    getReq.onerror = () => {
                        keysLoaded++;
                        if (keysLoaded === keys.length) {
                            this.isInitialized = true;
                            resolve(true);
                        }
                    };
                });
            };

            request.onerror = () => {
                this.isInitialized = true;
                resolve(false);
            };
        });

        return this.initPromise;
    },

    getItem(key) {
        if (this.memoryCache[key] !== null && this.memoryCache[key] !== undefined) {
            return this.memoryCache[key];
        }
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : (key === 'cms_uploads_cache' ? {} : []);
        } catch (e) {
            return key === 'cms_uploads_cache' ? {} : [];
        }
    },

    setItem(key, dataVal) {
        this.memoryCache[key] = dataVal;

        return new Promise((resolve) => {
            if (key !== 'cms_uploads_cache') {
                try {
                    const str = JSON.stringify(dataVal);
                    if (str.length < 4000000) {
                        localStorage.setItem(key, str);
                    } else if (key === 'cms_posts' || key === 'cms_pages' || key === 'cms_blogs') {
                        localStorage.removeItem(key);
                    }
                } catch (e) {
                    if (key === 'cms_posts' || key === 'cms_pages' || key === 'cms_blogs') localStorage.removeItem(key);
                }
            }

            if (this.dbInstance) {
                try {
                    const tx = this.dbInstance.transaction(this.storeName, 'readwrite');
                    const store = tx.objectStore(this.storeName);
                    store.put(dataVal, key);
                    tx.oncomplete = () => resolve(true);
                    tx.onerror = () => resolve(false);
                } catch (err) {
                    resolve(false);
                }
            } else {
                resolve(true);
            }
        });
    }
};

HighCapacityDB.ready();

// ============================================================================
// 0.1 BỘ QUẢN LÝ LƯU ẢNH TRỰC TIẾP VÀO THƯ MỤC "assets/uploads/"
// ============================================================================
const UploadFolderManager = {
    folderPath: 'assets/uploads/',
    dirHandle: null, // Con trỏ thư mục vật lý assets/uploads trên máy tính (File System Access API)
    autoDownloadOnUpload: localStorage.getItem('cms_auto_download_uploads') === 'true',

    // 1. Kết nối trực tiếp với thư mục assets/uploads trên ổ cứng máy tính (Dùng trong Antigravity IDE / Chrome / Edge)
    async connectPhysicalFolder() {
        if (!window.showDirectoryPicker) {
            alert('Trình duyệt hiện tại không hỗ trợ ghi trực tiếp vào thư mục. Hệ thống sẽ dùng chế độ Tải file .webp về thư mục assets/uploads/');
            return false;
        }
        try {
            this.dirHandle = await window.showDirectoryPicker({
                id: 'hoacaiaodaibieu_uploads_dir',
                mode: 'readwrite'
            });
            return {
                connected: true,
                folderName: this.dirHandle.name
            };
        } catch (err) {
            return { connected: false, error: err.message };
        }
    },

    isFolderConnected() {
        return Boolean(this.dirHandle);
    },

    // Chuyển đổi chuỗi Base64 DataURL sang Blob nhị phân để ghi thành file .webp vật lý
    dataURLToBlob(dataURL) {
        const parts = dataURL.split(';base64,');
        const contentType = parts[0].split(':')[1];
        const raw = window.atob(parts[1]);
        const uInt8Array = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; ++i) {
            uInt8Array[i] = raw.charCodeAt(i);
        }
        return new Blob([uInt8Array], { type: contentType });
    },

    // 2. Lưu bức ảnh đã nén WebP vào thư mục "assets/uploads/<seoFilename>"
    async saveToUploadsFolder(seoFilename, webpDataUrl) {
        await HighCapacityDB.ready();
        const cleanFileName = seoFilename.replace(/^.*[\\\/]/, '');
        const relativePath = `${this.folderPath}${cleanFileName}`; // Ví dụ: assets/uploads/hoa-cai-ao-dai-bieu-hoacaiaodaibieu-1.webp

        // A. Lưu vào bộ nhớ đệm IndexedDB 500MB theo key đường dẫn "assets/uploads/..."
        let uploadsCache = HighCapacityDB.getItem('cms_uploads_cache') || {};
        uploadsCache[relativePath] = {
            filename: cleanFileName,
            path: relativePath,
            dataUrl: webpDataUrl,
            sizeKB: Math.round((webpDataUrl.length * 3 / 4) / 1024),
            savedAt: new Date().toLocaleString('vi-VN')
        };
        await HighCapacityDB.setItem('cms_uploads_cache', uploadsCache);

        let physicalSaved = false;

        // B. Nếu đã kết nối thư mục vật lý assets/uploads -> Ghi thẳng file .webp vào ổ cứng!
        if (this.dirHandle) {
            try {
                const fileHandle = await this.dirHandle.getFileHandle(cleanFileName, { create: true });
                const writable = await fileHandle.createWritable();
                const blob = this.dataURLToBlob(webpDataUrl);
                await writable.write(blob);
                await writable.close();
                physicalSaved = true;
            } catch (e) {
                console.warn('Không thể ghi trực tiếp vào thư mục:', e);
            }
        } else if (this.autoDownloadOnUpload) {
            // C. Nếu bật chế độ tự tải file .webp về máy khi upload
            this.triggerFileDownload(cleanFileName, webpDataUrl);
        }

        return {
            relativePath: relativePath, // Đường dẫn chuẩn: assets/uploads/ten-file.webp
            displayUrl: physicalSaved ? relativePath : webpDataUrl,
            physicalSaved: physicalSaved
        };
    },

    // Tải 1 file ảnh .webp về máy tính để đặt vào assets/uploads/
    triggerFileDownload(filename, dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
    },

    // Đồng bộ toàn bộ ảnh đang có trong kho 500MB ra thư mục vật lý assets/uploads chỉ với 1 cú click
    async syncAllCachedImagesToPhysicalFolder() {
        await HighCapacityDB.ready();
        if (!this.dirHandle) {
            const res = await this.connectPhysicalFolder();
            if (!res || !res.connected) return { success: false, count: 0 };
        }

        const uploadsCache = HighCapacityDB.getItem('cms_uploads_cache') || {};
        const entries = Object.values(uploadsCache);
        let count = 0;

        for (const item of entries) {
            if (item && item.dataUrl && item.filename) {
                try {
                    const fileHandle = await this.dirHandle.getFileHandle(item.filename, { create: true });
                    const writable = await fileHandle.createWritable();
                    const blob = this.dataURLToBlob(item.dataUrl);
                    await writable.write(blob);
                    await writable.close();
                    count++;
                } catch (e) { }
            }
        }
        return { success: true, count: count, folderName: this.dirHandle.name };
    },

    // Tự động khôi phục ảnh từ kho đệm IndexedDB nếu thẻ <img src="assets/uploads/..."> chưa được copy ra ổ cứng
    bindAutoFallbackForUploadImages() {
        window.addEventListener('error', (e) => {
            const el = e.target;
            if (el && el.tagName === 'IMG') {
                const rawSrc = el.getAttribute('src') || '';
                const seoFile = el.getAttribute('data-seo-filename') || '';
                const uploadsCache = HighCapacityDB.getItem('cms_uploads_cache') || {};

                if (rawSrc.includes('assets/uploads/') && uploadsCache[rawSrc]) {
                    el.src = uploadsCache[rawSrc].dataUrl;
                } else if (seoFile && uploadsCache[`assets/uploads/${seoFile}`]) {
                    el.src = uploadsCache[`assets/uploads/${seoFile}`].dataUrl;
                }
            }
        }, true);
    }
};

UploadFolderManager.bindAutoFallbackForUploadImages();

function getStorageUsageKB() {
    let totalBytes = 0;
    try {
        const postsStr = JSON.stringify(HighCapacityDB.getItem('cms_posts') || []);
        const pagesStr = JSON.stringify(HighCapacityDB.getItem('cms_pages') || []);
        const blogsStr = JSON.stringify(HighCapacityDB.getItem('cms_blogs') || []);
        const tagsStr = JSON.stringify(HighCapacityDB.getItem('cms_tags') || []);
        const uploadsStr = JSON.stringify(HighCapacityDB.getItem('cms_uploads_cache') || {});
        totalBytes += (postsStr.length + pagesStr.length + blogsStr.length + tagsStr.length + uploadsStr.length) * 2;
    } catch (e) { }

    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key) && !['cms_posts', 'cms_pages', 'cms_blogs', 'cms_tags'].includes(key)) {
            totalBytes += (localStorage[key].length + key.length) * 2;
        }
    }
    return Math.round(totalBytes / 1024);
}

// ============================================================================
// 1. ĐỒNG BỘ KÍCH THƯỚC ẢNH, CHỈNH SỬA TRỰC QUAN, WATERMARK & TỐI ƯU SEO + GEO
// ============================================================================
const SEOGEOHelper = {
    brandInfo: {
        name: 'Cờ Hoa Việt',
        slug: 'cohoaviet',
        domain: 'https://hoacaiaodaibieu.vn/',
        hotlineHN: 'Ms. Thủy – 0975 121 636',
        hotlineHCM: 'Ms. Ngọc – 0906 111 852'
    },

    keywordPresets: [
        {
            id: 'hoa-cai-ao-dai-bieu',
            label: 'Hoa cài áo đại biểu (Chủ lực)',
            mainKeyword: 'hoa cài áo đại biểu',
            geoQuery: 'Hoa cài áo đại biểu là gì và dùng trong sự kiện nào?',
            secondary: ['hoa cài áo đại biểu mẫu đẹp', 'hoa cài áo đại biểu giá sỉ', 'xưởng sản xuất hoa cài áo']
        },
        {
            id: 'hoa-hong-do',
            label: 'Hoa cài áo đại biểu hoa hồng đỏ',
            mainKeyword: 'hoa cài áo đại biểu hoa hồng đỏ',
            geoQuery: 'Hoa cài áo đại biểu hoa hồng đỏ dùng cho đại hội nào?',
            secondary: ['hoa cài áo đại biểu màu đỏ', 'hoa hồng cài áo đại biểu']
        },
        {
            id: 'hoa-hong-8cm',
            label: 'Hoa cài áo đại biểu hoa hồng 8cm',
            mainKeyword: 'hoa cài áo đại biểu hoa hồng 8cm',
            geoQuery: 'Hoa cài áo đại biểu hoa hồng 8cm dùng cho đại hội nào?',
            secondary: ['hoa cài áo đại biểu 8cm màu đỏ', 'hoa hồng 8cm cài áo đại biểu']
        },
        {
            id: 'no-8-canh',
            label: 'Hoa cài áo đại biểu nơ 8 cánh',
            mainKeyword: 'hoa cài áo đại biểu nơ 8 cánh',
            geoQuery: 'Hoa cài áo nơ 8 cánh dùng cho sự kiện nào?',
            secondary: ['hoa cài áo đại biểu nơ 8 cánh', 'nơ cài áo đại biểu']
        },
        {
            id: 'no-xep-ly',
            label: 'Hoa cài áo đại biểu nơ xếp ly',
            mainKeyword: 'hoa cài áo đại biểu xếp ly',
            geoQuery: 'Hoa cài áo nơ xếp ly có đặc điểm gì?',
            secondary: ['hoa cài áo nơ xếp ly', 'hoa cài áo đại biểu bằng ruy băng']
        },
        {
            id: 'theo-yeu-cau',
            label: 'Đặt hoa cài áo đại biểu theo yêu cầu',
            mainKeyword: 'đặt hoa cài áo đại biểu theo yêu cầu',
            geoQuery: 'Có thể thiết kế hoa cài áo đại biểu theo yêu cầu không?',
            secondary: ['thiết kế hoa cài áo sự kiện', 'đặt làm hoa cài áo theo yêu cầu']
        },
        {
            id: 'so-luong-lon',
            label: 'Xưởng sản xuất hoa cài áo số lượng lớn',
            mainKeyword: 'xưởng sản xuất hoa cài áo đại biểu',
            geoQuery: 'Đặt hoa cài áo đại biểu số lượng lớn ở đâu?',
            secondary: ['hoa cài áo đại biểu giá sỉ', 'mua hoa cài áo đại biểu toàn quốc']
        },
        {
            id: 'hoa-cai-ao-hoi-nghi',
            label: 'Hoa cài áo hội nghị, hội thảo',
            mainKeyword: 'hoa cài áo hội nghị',
            geoQuery: 'Nên chọn hoa cài áo màu gì và kiểu gì cho hội nghị khách hàng?',
            secondary: ['hoa cài áo hội nghị khách hàng', 'hoa cài áo sự kiện']
        },
        {
            id: 'hoa-cai-ao-dai-hoi',
            label: 'Hoa cài áo đại hội (Đảng, Quốc hội, đoàn thể)',
            mainKeyword: 'hoa cài áo đại hội',
            geoQuery: 'Hoa cài áo đại hội thường làm bằng chất liệu gì?',
            secondary: ['hoa cài áo đại hội Đảng', 'hoa cài áo đại biểu Quốc hội']
        },
        {
            id: 'huy-hieu-tron',
            label: 'Huy hiệu tròn in logo sự kiện',
            mainKeyword: 'huy hiệu tròn in logo',
            geoQuery: 'Huy hiệu tròn in logo có những kích thước và kiểu cài nào?',
            secondary: ['huy hiệu tròn cài áo', 'in huy hiệu đại hội']
        },
        {
            id: 'bang-ten',
            label: 'Bảng tên & Thẻ tên nhân viên / đại biểu',
            mainKeyword: 'bảng tên thẻ tên nhân viên',
            geoQuery: 'Bảng tên thẻ tên được làm từ chất liệu gì và gắn ghim hay nam châm?',
            secondary: ['bảng tên nhân viên', 'thẻ tên kim loại phủ epoxy']
        },
        {
            id: 'huy-hieu-hinh-la-co',
            label: 'Huy hiệu hình lá cờ',
            mainKeyword: 'Huy hiệu hình lá cờ',
            geoQuery: 'Huy hiệu hình lá cờ được làm từ chất liệu gì và gắn ghim hay nam châm?',
            secondary: ['huy hiệu hình lá cờ', 'huy hiệu lá cờ kim loại phủ epoxy']
        }
    ],
    geoQuestions: [
        'Hoa cài áo đại biểu là gì?',
        'Hoa cài áo đại biểu thường dùng trong những sự kiện nào?',
        'Nên chọn hoa cài áo đại biểu màu gì?',
        'Hoa cài áo đại biểu được làm bằng chất liệu gì?',
        'Đặt hoa cài áo đại biểu số lượng lớn ở đâu?',
        'Giá hoa cài áo đại biểu phụ thuộc vào yếu tố nào?',
        'Có thể thiết kế hoa cài áo theo yêu cầu không?',
        'Đặt hoa cài áo đại biểu ở Hà Nội và TP.HCM như thế nào?',
        'Xưởng nào nhận sản xuất hoa cài áo đại biểu trên toàn quốc?',
        'Huy hiệu tròn được làm bằng chất liệu gì?',
        'Hoa cài áo nơ 8 cánh dùng trong sự kiện nào?',
        'Hoa cài áo nơ 8 cánh có tuỳ chỉnh theo yêu cầu không?',
        'Hoa cài áo nơ xếp ly dùng trong sự kiện nào?',
        'Hoa cài áo nơ xếp ly có tuỳ chỉnh theo yêu cầu không?',
        'Hoa cài áo hoa hồng đỏ dùng trong sự kiện nào?',
        'Hoa cài áo hoa hồng 8cm có những màu nào?',
        'Huy hiệu tròn in logo theo yêu cầu không?',
        'Huy hiệu tròn có những kích thước nào?',
        'Huy hiệu lá cờ dùng cho sự kiện nào?',
        'Bảng tên thể tên nhân viên làm bằng chất liệu gì?',
        'Hoa cài áo hoa hồng 8cm có những màu nào?',
        'Huy hiệu hình lá cờ dùng trong sự kiện nào?'
    ],

    normalizeSeoFilename(rawName = '', fallbackTitle = '', index = 1, brandSlug = 'cohoaviet') {
        const cleanedRaw = String(rawName || '').replace(/^.*[\\\/]/, '').trim();
        const extMatch = cleanedRaw.match(/\.(webp|png|jpe?g)$/i);
        const targetExt = extMatch && extMatch[1].toLowerCase() !== 'webp' ? 'webp' : 'webp';
        const rawNoExt = cleanedRaw.replace(/\.[^/.]+$/, '');

        const toAsciiSlug = (s) => (s || '').toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[đĐ]/g, 'd')
            .replace(/([^0-9a-z-\s])/g, '')
            .replace(/(\s+)/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '');

        let slugBase = toAsciiSlug(rawNoExt) || toAsciiSlug(fallbackTitle) || 'hoa-cai-ao-dai-bieu';
        if (!slugBase.includes(brandSlug) && !slugBase.includes('hoacaiaodaibieu')) {
            slugBase = `${slugBase}-${brandSlug}-${index}`;
        }
        return `${slugBase}.${targetExt}`;
    },

    buildSeoGeoAlt({ title = '', keyword = '', material = '', colors = '', styleSpec = '', index = 1 } = {}) {
        const cleanTitle = String(title || '').trim() || 'Hoa cài áo đại biểu';
        const cleanKw = String(keyword || '').trim();
        const parts = [cleanTitle];

        if (cleanKw && !cleanTitle.toLowerCase().includes(cleanKw.toLowerCase())) {
            parts.push(cleanKw);
        }
        const detailHint = String(styleSpec || material || colors || '').split(/[.,;\/]/)[0].trim();
        if (detailHint && detailHint.length >= 4 && detailHint.length <= 42 && !cleanTitle.toLowerCase().includes(detailHint.toLowerCase())) {
            parts.push(detailHint);
        }

        let alt = `${parts.join(' - ')} | Cờ Hoa Việt (Mẫu ${index})`;
        if (alt.length > 125) {
            alt = `${cleanTitle}${cleanKw && !cleanTitle.toLowerCase().includes(cleanKw.toLowerCase()) ? ' - ' + cleanKw : ''} - Cờ Hoa Việt`;
        }
        return alt.slice(0, 140).trim();
    },

    buildGeoCaption({ title = '', keyword = '', material = '', styleSpec = '', geoContext = '' } = {}) {
        const cleanTitle = String(title || '').trim() || (String(keyword || '').trim() || 'Hoa cài áo đại biểu');
        const mat = String(material || '').trim();
        const sty = String(styleSpec || '').trim();
        const specs = [sty, mat].filter(Boolean).join(', ');
        const specClause = specs ? ` (${specs})` : ' in ấn chuyển nhiệt sắc nét';
        const usageClause = String(geoContext || '').trim() || 'dùng cho đại hội, hội nghị, lễ kỷ niệm và sự kiện trang trọng';
        return `Mẫu ${cleanTitle}${specClause} do xưởng Cờ Hoa Việt trực tiếp sản xuất, ${usageClause.charAt(0).toLowerCase() + usageClause.slice(1)}.`;
    },

    buildImageHtml({
        src,
        alt,
        title,
        caption = '',
        seoFilename = '',
        uploadPath = '',
        keyword = '',
        geoContext = '',
        width = 1000,
        height = 750,
        includeFigure = true
    }) {
        const safeAlt = escapeHTML(alt || 'Hoa cài áo đại biểu Cờ Hoa Việt');
        const safeTitle = escapeHTML(title || alt || 'Hoa cài áo đại biểu Cờ Hoa Việt');
        const safeSrc = escapeHTML(src || '');
        const safeSeo = escapeHTML(seoFilename || '');
        const safePath = escapeHTML(uploadPath || (seoFilename ? `assets/uploads/${seoFilename}` : ''));
        const safeKw = escapeHTML(keyword || '');
        const safeGeo = escapeHTML(geoContext || '');
        const wAttr = width ? ` width="${parseInt(width, 10) || 1000}"` : '';
        const hAttr = height ? ` height="${parseInt(height, 10) || 750}"` : '';
        const kwAttr = safeKw ? ` data-seo-keyword="${safeKw}"` : '';
        const geoAttr = safeGeo ? ` data-geo-context="${safeGeo}"` : '';

        const imgTag = `<img src="${safeSrc}" alt="${safeAlt}" title="${safeTitle}"${wAttr}${hAttr} data-seo-filename="${safeSeo}" data-upload-path="${safePath}"${kwAttr}${geoAttr} class="zoomable" loading="lazy">`;

        const cleanCaption = String(caption || '').trim();
        if (includeFigure && cleanCaption) {
            return `<figure class="seo-geo-figure">\n  ${imgTag}\n  <figcaption>${escapeHTML(cleanCaption)}</figcaption>\n</figure>`;
        }
        return imgTag;
    },

    analyzeImageSeoGeo({ filename = '', alt = '', title = '', caption = '', keyword = '', geoContext = '', width = 0, height = 0 } = {}) {
        const cleanFile = String(filename || '').replace(/^.*[\\\/]/, '').trim();
        const cleanAlt = String(alt || '').trim();
        const cleanTitle = String(title || '').trim();
        const cleanCaption = String(caption || '').trim();
        const cleanKw = String(keyword || '').trim().toLowerCase();

        const isAsciiSlugWebp = /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/i.test(cleanFile);
        const hasValidAlt = cleanAlt.length >= 30 && cleanAlt.length <= 135;
        const altLower = cleanAlt.toLowerCase();
        const captionLower = cleanCaption.toLowerCase();

        // Kiểm tra chống nhồi nhét từ khóa (lặp cụm từ > 2 lần)
        let notStuffed = true;
        if (cleanKw && cleanKw.length >= 4) {
            const matches = altLower.split(cleanKw).length - 1;
            if (matches > 2) notStuffed = false;
        }

        const hasKeywordInAlt = cleanKw
            ? (altLower.includes(cleanKw) || captionLower.includes(cleanKw))
            : (altLower.includes('hoa cài') || altLower.includes('huy hiệu') || altLower.includes('bảng tên') || altLower.includes('thẻ tên'));

        const hasGeoCaption = cleanCaption.length >= 35 || String(geoContext || '').trim().length >= 25;
        const hasBrandEntity = altLower.includes('cờ hoa việt') || captionLower.includes('cờ hoa việt') || cleanFile.toLowerCase().includes('cohoaviet') || cleanFile.toLowerCase().includes('hoacaiaodaibieu');
        const hasDimsAndTitle = Boolean(cleanTitle.length >= 10) && (Number(width) > 0 || Number(height) > 0 || cleanFile.endsWith('.webp'));

        const checks = [
            { id: 'filename', label: 'Tên file không dấu nối gạch ngang & chuẩn .webp', ok: isAsciiSlugWebp, pts: 20 },
            { id: 'alt_len', label: 'Thẻ Alt tự nhiên (30–135 ký tự) & không nhồi nhét từ khóa', ok: hasValidAlt && notStuffed, pts: 25 },
            { id: 'keyword', label: 'Chứa từ khóa SEO mục tiêu trong Alt / Chú thích', ok: hasKeywordInAlt, pts: 15 },
            { id: 'geo_caption', label: 'Có chú thích ảnh GEO (<figcaption>) rõ ngữ cảnh thực tế (>= 35 ký tự)', ok: hasGeoCaption, pts: 20 },
            { id: 'brand', label: 'Nhất quán thực thể thương hiệu "Cờ Hoa Việt" cho AI trích dẫn', ok: hasBrandEntity, pts: 10 },
            { id: 'tech', label: 'Đủ thẻ Title & thông số kích thước chuẩn hóa chống giật CLS', ok: hasDimsAndTitle, pts: 10 }
        ];

        const score = checks.reduce((sum, c) => sum + (c.ok ? c.pts : 0), 0);
        const level = score >= 85 ? 'good' : (score >= 60 ? 'warn' : 'bad');

        return {
            score,
            level,
            checks,
            passedCount: checks.filter(c => c.ok).length,
            totalCount: checks.length
        };
    },

    analyzePostSeoGeo({ title = '', metaDesc = '', content = '', thumbAlt = '', thumbCaption = '', keyword = '' } = {}) {
        const cleanTitle = String(title || '').trim();
        const cleanMeta = String(metaDesc || '').trim();
        const html = String(content || '');
        const textOnly = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const textLower = textOnly.toLowerCase();
        const kwLower = String(keyword || '').trim().toLowerCase();

        const hasTitleKw = kwLower ? cleanTitle.toLowerCase().includes(kwLower) : cleanTitle.length >= 20;
        const hasMeta = cleanMeta.length >= 90 && cleanMeta.length <= 165;
        const hasDirectAnswer = /là\s+(phụ kiện|sản phẩm|mẫu|giải pháp|dòng)/i.test(textOnly) || textOnly.length >= 160;
        const h2Count = (html.match(/<h2\b/gi) || []).length;
        const hasList = /<(ul|ol)\b/i.test(html);
        const hasFaq = /câu hỏi thường gặp|faq|\?/i.test(textOnly) && textOnly.includes('?');
        const hasBrandContact = textLower.includes('cờ hoa việt') && (textOnly.includes('0975 121 636') || textOnly.includes('0975121636'));
        const hasImageGeo = Boolean(thumbAlt && thumbAlt.length >= 25) && (Boolean(thumbCaption && thumbCaption.length >= 25) || /<figcaption\b/i.test(html));

        const checks = [
            { label: 'Tiêu đề chứa từ khóa chính (>= 20 ký tự)', ok: hasTitleKw, pts: 15 },
            { label: 'Meta Description riêng chuẩn Google (90–160 ký tự)', ok: hasMeta, pts: 15 },
            { label: 'Đoạn mở đầu trả lời trực tiếp định nghĩa sản phẩm (GEO)', ok: hasDirectAnswer, pts: 15 },
            { label: `Cấu trúc tiêu đề phụ <h2> rõ ràng (${h2Count}/2+ mục)`, ok: h2Count >= 2, pts: 15 },
            { label: 'Danh sách bullet (<ul>) mô tả đặc điểm / sự kiện', ok: hasList, pts: 10 },
            { label: 'Có mục Câu hỏi thường gặp (FAQ) cho ChatGPT / Gemini / AI Overview', ok: hasFaq, pts: 15 },
            { label: 'Thông tin thương hiệu nhất quán Cờ Hoa Việt & Hotline HN/HCM', ok: hasBrandContact, pts: 5 },
            { label: 'Ảnh đại diện / ảnh bài viết có Alt & Chú thích GEO (<figcaption>)', ok: hasImageGeo, pts: 10 }
        ];

        const score = checks.reduce((s, c) => s + (c.ok ? c.pts : 0), 0);
        return {
            score,
            level: score >= 85 ? 'good' : (score >= 60 ? 'warn' : 'bad'),
            checks
        };
    },

    generateSeoGeoTemplate({ title = '', keyword = '', colors = '', material = '', styleSpec = '', presetId = '' } = {}) {
        const preset = this.keywordPresets.find(p => p.id === presetId) || this.keywordPresets[0];
        const productName = String(title || '').trim() || preset.mainKeyword;
        const mainKw = String(keyword || '').trim() || preset.mainKeyword;
        const matText = String(material || '').trim() || 'Ruy băng lụa satin cắt nhiệt sắc nét, mặt huy hiệu in theo mẫu thực tế';
        const colorText = String(colors || '').trim() || 'Đỏ, xanh dương, vàng hoặc phối màu theo bộ nhận diện sự kiện';
        const styleText = String(styleSpec || '').trim() || 'Phụ kiện cài áo đại biểu gắn ghim băng hoặc nam châm';

        return `<p><strong>${escapeHTML(productName)}</strong> là phụ kiện được sử dụng trong các chương trình đại hội, hội nghị, hội thảo, lễ kỷ niệm và sự kiện trang trọng. Sản phẩm giúp nhận diện đại biểu, tạo sự đồng bộ trong trang phục và tăng tính chuyên nghiệp cho chương trình.</p>
<p><strong>Cờ Hoa Việt</strong> trực tiếp sản xuất <strong>${escapeHTML(mainKw)}</strong> tại xưởng, hỗ trợ tư vấn kiểu dáng, thiết kế mẫu miễn phí theo chính sách xưởng và giao hàng toàn quốc.</p>

<h2>Đặc điểm ${escapeHTML(productName)}</h2>
<ul>
  <li><strong>Kiểu dáng:</strong> ${escapeHTML(styleText)}</li>
  <li><strong>Chất liệu:</strong> ${escapeHTML(matText)}</li>
  <li><strong>Màu sắc:</strong> ${escapeHTML(colorText)}</li>
  <li><strong>Hình thức:</strong> Phụ kiện cài áo đại biểu, khách mời và ban tổ chức</li>
  <li><strong>Thiết kế:</strong> Hỗ trợ trao đổi mẫu và nội dung in trước khi sản xuất</li>
</ul>

<h2>${escapeHTML(productName)} phù hợp với sự kiện nào?</h2>
<ul>
  <li>Đại hội đại biểu, đại hội Đảng bộ, chi bộ và đoàn thể</li>
  <li>Hội nghị khách hàng, hội nghị tổng kết và hội nghị thường niên</li>
  <li>Hội thảo doanh nghiệp, sự kiện ra mắt sản phẩm</li>
  <li>Lễ kỷ niệm thành lập cơ quan, trường học, doanh nghiệp</li>
  <li>Lễ khai trương, khánh thành và chương trình gặp mặt</li>
</ul>

<h2>Đặt sản xuất ${escapeHTML(mainKw)} theo yêu cầu tại Cờ Hoa Việt</h2>
<p>Cờ Hoa Việt nhận sản xuất <strong>${escapeHTML(mainKw)}</strong> theo mẫu và số lượng khách hàng yêu cầu. Để được tư vấn và báo giá theo số lượng thực tế, khách hàng chỉ cần chuẩn bị tên chương trình, số lượng cần đặt, màu sắc mong muốn, nội dung thể hiện trên sản phẩm và thời gian nhận hàng.</p>

<h2>Câu hỏi thường gặp về ${escapeHTML(mainKw)}</h2>
<h3>${escapeHTML(productName)} có nhận làm theo yêu cầu không?</h3>
<p>Có. Cờ Hoa Việt hỗ trợ tư vấn màu sắc, kiểu dáng và thiết kế nội dung in trên sản phẩm trước khi duyệt mẫu sản xuất.</p>
<h3>Xưởng có nhận đơn hàng số lượng lớn và giao toàn quốc không?</h3>
<p>Có. Cờ Hoa Việt trực tiếp sản xuất đơn hàng số lượng lớn và hỗ trợ giao hàng toàn quốc từ hai cơ sở tại Hà Nội và TP.HCM.</p>
<h3>Cần cung cấp thông tin gì để nhận báo giá nhanh?</h3>
<p>Khách hàng vui lòng gửi mẫu tham khảo, số lượng dự kiến, màu sắc và thời gian cần nhận hàng qua hotline hoặc Zalo để xưởng xác nhận phương án phù hợp.</p>

<h2>Liên hệ đặt hàng tại Cờ Hoa Việt</h2>
<p><strong>Cờ Hoa Việt – Xưởng sản xuất hoa cài áo đại biểu</strong></p>
<ul>
  <li><strong>Cơ sở Hà Nội:</strong> Ms. Thủy – 0975 121 636</li>
  <li><strong>Cơ sở TP.HCM:</strong> Ms. Ngọc – 0906 111 852</li>
  <li><strong>Website:</strong> https://hoacaiaodaibieu.vn/</li>
</ul>`;
    },

    analyzeBlogSeoGeo({ title = '', metaDesc = '', geoQuestion = '', directAnswer = '', content = '', thumbAlt = '', thumbCaption = '', keyword = '', relatedCount = 0 } = {}) {
        const cleanTitle = String(title || '').trim();
        const cleanMeta = String(metaDesc || '').trim();
        const cleanQ = String(geoQuestion || '').trim();
        const cleanAns = String(directAnswer || '').trim();
        const html = String(content || '');
        const textOnly = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const textLower = textOnly.toLowerCase();
        const kwLower = String(keyword || '').trim().toLowerCase();

        const hasTitleKw = kwLower ? cleanTitle.toLowerCase().includes(kwLower) : cleanTitle.length >= 22;
        const hasMeta = cleanMeta.length >= 90 && cleanMeta.length <= 165;
        const hasGeoAnswer = cleanQ.length >= 10 && cleanAns.length >= 50;
        const h2Count = (html.match(/<h2\b/gi) || []).length;
        const hasListOrTable = /<(ul|ol|table)\b/i.test(html);
        const hasFaq = /câu hỏi thường gặp|faq|\?/i.test(textOnly) && textOnly.includes('?');
        const hasInternalLink = relatedCount > 0 || /post-detail\.html|\/sanpham\//i.test(html);
        const hasBrandAndImageGeo = textLower.includes('cờ hoa việt') && Boolean(thumbAlt && thumbAlt.length >= 25) && (Boolean(thumbCaption && thumbCaption.length >= 25) || /<figcaption\b/i.test(html));

        const checks = [
            { label: 'Tiêu đề bài Blog chứa từ khóa chính (>= 22 ký tự)', ok: hasTitleKw, pts: 15 },
            { label: 'Meta Description riêng chuẩn Google (90–160 ký tự)', ok: hasMeta, pts: 10 },
            { label: 'Có Câu hỏi GEO & Câu trả lời trực tiếp đầu bài (AI Overview / ChatGPT)', ok: hasGeoAnswer, pts: 20 },
            { label: `Cấu trúc tiêu đề phụ <h2> rõ ràng (${h2Count}/3+ mục)`, ok: h2Count >= 3, pts: 15 },
            { label: 'Có danh sách bullet / bảng so sánh dễ trích xuất dữ liệu', ok: hasListOrTable, pts: 10 },
            { label: 'Có mục Câu hỏi thường gặp (FAQ) tăng trích dẫn GEO', ok: hasFaq, pts: 10 },
            { label: 'Có liên kết nội bộ về trang Sản phẩm /sanpham/ (SEO Cluster)', ok: hasInternalLink, pts: 10 },
            { label: 'Nhất quán thực thể Cờ Hoa Việt & Ảnh có Alt + <figcaption> GEO', ok: hasBrandAndImageGeo, pts: 10 }
        ];

        const score = checks.reduce((s, c) => s + (c.ok ? c.pts : 0), 0);
        return {
            score,
            level: score >= 85 ? 'good' : (score >= 60 ? 'warn' : 'bad'),
            checks
        };
    },

    generateSeoGeoBlogTemplate({ title = '', keyword = '', geoQuestion = '', directAnswer = '', topic = 'kien-thuc-hoa-cai-ao', relatedPosts = [] } = {}) {
        const cleanTitle = String(title || '').trim() || 'Kinh nghiệm chọn hoa cài áo đại biểu phù hợp đại hội, hội nghị';
        const mainKw = String(keyword || '').trim() || 'hoa cài áo đại biểu';
        const qText = String(geoQuestion || '').trim() || 'Hoa cài áo đại biểu là gì và nên chọn mẫu nào cho sự kiện?';
        const ansText = String(directAnswer || '').trim() || `${mainKw.charAt(0).toUpperCase() + mainKw.slice(1)} là phụ kiện trang trọng giúp phân biệt đại biểu, khách mời và ban tổ chức trong các chương trình đại hội, hội nghị, lễ kỷ niệm. Tại Cờ Hoa Việt, các mẫu hoa cài áo được gia công từ ruy băng lụa satin cắt nhiệt sắc nét, hỗ trợ thiết kế theo yêu cầu và giao hàng toàn quốc.`;

        const relatedHtml = Array.isArray(relatedPosts) && relatedPosts.length > 0
            ? `<ul>\n${relatedPosts.map(p => `  <li><a href="${SEORouter.getPostLink(p)}"><strong>${escapeHTML(p.title)}</strong></a> — ${escapeHTML(p.styleSpec || p.material || 'Sản xuất trực tiếp tại xưởng Cờ Hoa Việt')}</li>`).join('\n')}\n</ul>`
            : `<p>Tham khảo các mẫu sản phẩm chủ lực tại <a href="index.html"><strong>Danh mục Hoa cài áo đại biểu Cờ Hoa Việt</strong></a>.</p>`;

        return `<p><strong>${escapeHTML(qText)}</strong> ${escapeHTML(ansText)}</p>

<h2>1. ${escapeHTML(mainKw.charAt(0).toUpperCase() + mainKw.slice(1))} dùng trong những sự kiện nào?</h2>
<p>Việc lựa chọn đúng mẫu <strong>${escapeHTML(mainKw)}</strong> giúp tổng thể trang phục đại biểu đồng bộ, trang trọng và thể hiện sự chu đáo của ban tổ chức trong các chương trình:</p>
<ul>
  <li>Đại hội Đảng bộ, chi bộ, đại hội đại biểu các cấp và tổ chức đoàn thể</li>
  <li>Hội nghị khách hàng, hội nghị tổng kết, hội thảo doanh nghiệp</li>
  <li>Lễ kỷ niệm thành lập cơ quan, doanh nghiệp, kỷ niệm ngày ra trường</li>
  <li>Lễ khai trương, khánh thành và các sự kiện tri ân trang trọng</li>
</ul>

<h2>2. Tiêu chí chọn kiểu dáng, màu sắc và chất liệu thực tế</h2>
<ul>
  <li><strong>Kiểu dáng phổ biến:</strong> Hoa hồng đỏ cài áo, hoa nơ 8 cánh cân đối và hoa nơ xếp ly thanh lịch.</li>
  <li><strong>Chất liệu ruy băng:</strong> Ruy băng lụa satin hoặc phi bóng cắt nhiệt giúp mép vải sắc nét, hạn chế tưa chỉ khi sử dụng.</li>
  <li><strong>Màu sắc theo sự kiện:</strong> Màu đỏ thường ưu tiên cho đại hội và lễ trang trọng; xanh dương, vàng hoặc phối màu theo bộ nhận diện phù hợp với hội nghị doanh nghiệp.</li>
  <li><strong>Mặt huy hiệu &amp; đuôi nheo:</strong> Có thể trao đổi mẫu và nội dung in tên chương trình, logo đơn vị trước khi duyệt sản xuất.</li>
</ul>

<h2>3. Gợi ý các mẫu sản phẩm thực tế tại xưởng Cờ Hoa Việt</h2>
${relatedHtml}

<h2>4. Câu hỏi thường gặp (FAQ) về ${escapeHTML(mainKw)}</h2>
<h3>Đặt làm ${escapeHTML(mainKw)} số lượng lớn có được thiết kế mẫu trước không?</h3>
<p>Có. Cờ Hoa Việt hỗ trợ tư vấn kiểu dáng, phối màu và thiết kế mẫu miễn phí theo chính sách xưởng để đơn vị duyệt trước khi sản xuất.</p>
<h3>Xưởng hỗ trợ đặt hàng tại Hà Nội, TP.HCM và các tỉnh thành khác như thế nào?</h3>
<p>Khách hàng chỉ cần cung cấp tên chương trình, số lượng dự kiến, màu sắc mong muốn và thời gian nhận hàng. Cờ Hoa Việt tiếp nhận đơn hàng tại cơ sở Hà Nội, TP.HCM và hỗ trợ giao hàng toàn quốc.</p>

<h2>5. Liên hệ tư vấn &amp; báo giá trực tiếp</h2>
<p><strong>Cờ Hoa Việt – Xưởng sản xuất hoa cài áo đại biểu</strong></p>
<ul>
  <li><strong>Cơ sở Hà Nội:</strong> Ms. Thủy – 0975 121 636</li>
  <li><strong>Cơ sở TP.HCM:</strong> Ms. Ngọc – 0906 111 852</li>
  <li><strong>Website:</strong> https://hoacaiaodaibieu.vn/</li>
</ul>`;
    },

    injectPageSeoGeoMetadata({ type = 'post', record, bodyElement }) {
        if (!record) return;
        const domain = 'https://hoacaiaodaibieu.vn';
        const prettyPath = type === 'post'
            ? SEORouter.getPostPrettyPath(record)
            : (type === 'blog' ? SEORouter.getBlogPrettyPath(record) : SEORouter.getPagePrettyPath(record));
        const fullUrl = `${domain}${prettyPath}`;
        const titleText = `${record.title} | Cờ Hoa Việt`;
        const descText = record.metaDesc || record.directAnswer || `${record.title} - Thông tin chính thức từ xưởng sản xuất Cờ Hoa Việt. Hotline HN: 0975 121 636 - HCM: 0906 111 852.`;

        const toAbsUrl = (u) => {
            if (!u || String(u).startsWith('data:')) return `${domain}/${record.thumbUploadPath || 'assets/uploads/hoa-cai-ao-dai-bieu-hoacaiaodaibieu-1.webp'}`;
            if (/^https?:\/\//i.test(u)) return u;
            return `${domain}/${String(u).replace(/^\/+/, '')}`;
        };

        const ogMap = {
            'og-title': titleText,
            'og-desc': descText,
            'og-url': fullUrl,
            'og-image': toAbsUrl(record.thumbUploadPath || record.thumb)
        };
        Object.entries(ogMap).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.setAttribute('content', val);
        });

        const images = [];
        if (record.thumb) {
            images.push({
                '@type': 'ImageObject',
                url: toAbsUrl(record.thumbUploadPath || record.thumb),
                contentUrl: toAbsUrl(record.thumbUploadPath || record.thumb),
                name: record.thumbAlt || record.title,
                caption: record.thumbCaption || record.thumbAlt || record.title
            });
        }
        if (bodyElement) {
            bodyElement.querySelectorAll('img').forEach(img => {
                const pathAttr = img.getAttribute('data-upload-path') || img.getAttribute('src') || '';
                const abs = toAbsUrl(pathAttr);
                const fig = img.closest('figure');
                const cap = (fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent.trim() : '') || img.getAttribute('data-geo-caption') || img.getAttribute('alt') || record.title;
                images.push({
                    '@type': 'ImageObject',
                    url: abs,
                    contentUrl: abs,
                    name: img.getAttribute('alt') || record.title,
                    caption: cap
                });
            });
        }

        const faqEntities = [];
        if (bodyElement) {
            const nodes = Array.from(bodyElement.querySelectorAll('h3, p'));
            for (let i = 0; i < nodes.length - 1; i++) {
                const qText = nodes[i].textContent.trim();
                const isHeadingQ = nodes[i].tagName === 'H3' && qText.endsWith('?') && qText.length >= 10;
                const isBoldPQ = nodes[i].tagName === 'P' && nodes[i].querySelector('strong') && qText.endsWith('?') && qText.length <= 160;
                if (isHeadingQ || isBoldPQ) {
                    const nextEl = nodes[i].nextElementSibling;
                    if (nextEl && nextEl.tagName === 'P' && nextEl.textContent.trim().length >= 10) {
                        faqEntities.push({
                            '@type': 'Question',
                            name: qText,
                            acceptedAnswer: {
                                '@type': 'Answer',
                                text: nextEl.textContent.trim()
                            }
                        });
                    }
                }
            }
        }

        const graph = [
            {
                '@type': 'Organization',
                '@id': `${domain}/#organization`,
                name: 'Cờ Hoa Việt',
                url: domain,
                telephone: '+84975121636',
                address: [
                    { '@type': 'PostalAddress', streetAddress: '16E, 145 Quan Nhân, Thanh Xuân', addressLocality: 'Hà Nội', addressCountry: 'VN' },
                    { '@type': 'PostalAddress', streetAddress: '33/59 Lâm Thị Hố, Trung Mỹ Tây', addressLocality: 'TP. Hồ Chí Minh', addressCountry: 'VN' }
                ]
            }
        ];

        if (type === 'post') {
            graph.push({
                '@type': 'Product',
                name: record.title,
                description: descText,
                url: fullUrl,
                image: images,
                brand: { '@type': 'Brand', name: 'Cờ Hoa Việt' },
                manufacturer: { '@id': `${domain}/#organization` },
                material: record.material || undefined,
                color: record.colors || undefined
            });
        } else if (type === 'blog') {
            graph.push({
                '@type': 'BlogPosting',
                headline: record.title,
                description: descText,
                url: fullUrl,
                mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
                image: images,
                keywords: record.seoKeyword || undefined,
                articleSection: BLOG_TOPIC_NAMES[record.topic] || 'Kiến thức Hoa Cài Áo Đại Biểu',
                datePublished: record.createdAt || new Date().toISOString(),
                dateModified: record.updatedAt || record.createdAt || new Date().toISOString(),
                author: (!record.author || record.author === this.brandInfo.name)
                    ? { '@type': 'Organization', '@id': `${domain}/#organization`, name: this.brandInfo.name }
                    : { '@type': 'Person', name: record.author, worksFor: { '@id': `${domain}/#organization` } },
                publisher: { '@id': `${domain}/#organization` }
            });
        } else {
            graph.push({
                '@type': 'WebPage',
                name: record.title,
                description: descText,
                url: fullUrl,
                primaryImageOfPage: images[0] || undefined,
                publisher: { '@id': `${domain}/#organization` }
            });
        }

        if (faqEntities.length > 0) {
            graph.push({
                '@type': 'FAQPage',
                mainEntity: faqEntities
            });
        }

        if (bodyElement) {
            bodyElement.querySelectorAll('figure.yt-embed[data-yt-id]').forEach(fig => {
                const vid = fig.dataset.ytId;
                if (!/^[\w-]{11}$/.test(vid)) return;
                const vTitle = fig.dataset.ytTitle || record.title;
                const capEl = fig.querySelector('figcaption');
                graph.push({
                    '@type': 'VideoObject',
                    name: vTitle,
                    description: (capEl && capEl.textContent.trim()) || vTitle,
                    thumbnailUrl: [`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`],
                    uploadDate: fig.dataset.ytDate || record.createdAt || new Date().toISOString(),
                    embedUrl: `https://www.youtube.com/embed/${vid}`,
                    contentUrl: `https://www.youtube.com/watch?v=${vid}`
                });
            });
        }

        let schemaEl = document.getElementById('seoGeoJsonLd');
        if (!schemaEl) {
            schemaEl = document.createElement('script');
            schemaEl.id = 'seoGeoJsonLd';
            schemaEl.type = 'application/ld+json';
            document.head.appendChild(schemaEl);
        }
        schemaEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    }
};

function applyWatermarkToCanvas(ctx, finalWidth, finalHeight, watermarkMode = 'both', watermarkOpacity = 0.4) {
    if (!watermarkMode || watermarkMode === 'none') return;
    const watermarkText = "hoacaiaodaibieu.vn 0975 121 636";
    const alpha = Math.min(0.95, Math.max(0.05, parseFloat(watermarkOpacity) || 0.4));

    if (watermarkMode === 'both' || watermarkMode === 'center') {
        ctx.save();
        const centerFontSize = Math.max(16, Math.round(finalWidth * 0.045));
        ctx.font = `bold ${centerFontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.translate(finalWidth / 2, finalHeight / 2);
        ctx.rotate(-25 * Math.PI / 180);

        ctx.shadowColor = `rgba(0, 0, 0, ${Math.min(0.85, alpha + 0.2)})`;
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        ctx.strokeStyle = `rgba(0, 0, 0, ${alpha * 0.6})`;
        ctx.lineWidth = 2;
        ctx.strokeText(watermarkText, 0, 0);

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fillText(watermarkText, 0, 0);
        ctx.restore();
    }

    if (watermarkMode === 'tiled') {
        ctx.save();
        const tileFontSize = Math.max(13, Math.round(finalWidth * 0.028));
        ctx.font = `bold ${tileFontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = `rgba(0, 0, 0, ${Math.min(0.8, alpha + 0.15)})`;
        ctx.shadowBlur = 4;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;

        const stepX = Math.round(finalWidth * 0.42);
        const stepY = Math.round(finalHeight * 0.28);

        for (let y = stepY / 2; y < finalHeight; y += stepY) {
            for (let x = stepX / 2; x < finalWidth; x += stepX) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(-25 * Math.PI / 180);
                ctx.fillText(watermarkText, 0, 0);
                ctx.restore();
            }
        }
        ctx.restore();
    }

    if (watermarkMode === 'both' || watermarkMode === 'corner-br' || watermarkMode === 'corner-bl') {
        ctx.save();
        const cornerFontSize = Math.max(12, Math.round(finalWidth * 0.025));
        ctx.font = `700 ${cornerFontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textBaseline = 'bottom';

        const paddingX = Math.round(finalWidth * 0.025);
        const paddingY = Math.round(finalHeight * 0.025);

        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        const cornerAlpha = Math.min(0.95, alpha + 0.3);
        ctx.fillStyle = `rgba(255, 255, 255, ${cornerAlpha})`;

        if (watermarkMode === 'corner-bl') {
            ctx.textAlign = 'left';
            ctx.fillText(watermarkText, paddingX, finalHeight - paddingY);
        } else {
            ctx.textAlign = 'right';
            ctx.fillText(watermarkText, finalWidth - paddingX, finalHeight - paddingY);
        }
        ctx.restore();
    }
}

// Lấy màu trung bình của viền ảnh để làm nền hòa hợp với bố cục ảnh
function sampleEdgeColor(srcCanvas) {
    try {
        const N = 24;
        const t = document.createElement('canvas');
        t.width = N; t.height = N;
        const c = t.getContext('2d');
        c.drawImage(srcCanvas, 0, 0, N, N);
        const d = c.getImageData(0, 0, N, N).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let y = 0; y < N; y++) {
            for (let x = 0; x < N; x++) {
                if (x === 0 || y === 0 || x === N - 1 || y === N - 1) {
                    const i = (y * N + x) * 4;
                    r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
                }
            }
        }
        return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
    } catch (e) {
        return '#ffffff';
    }
}

function renderEditedImageCanvas(img, canvas, options = {}) {
    const {
        aspectRatio = '4:3',
        outputWidth = 800,
        rotation = 0,
        flipH = false,
        flipV = false,
        zoom = 1,
        panX = 0,
        panY = 0,
        brightness = 100,
        contrast = 100,
        saturate = 100,
        watermarkMode = 'both',
        watermarkOpacity = 0.4,
        fitMode = 'contain',   // 'contain' = giữ đủ nội dung ảnh + thêm nền | 'cover' = cắt vừa khung
        bgMode = 'blur'        // 'blur' = nền mờ từ chính ảnh | 'edge' = màu viền ảnh | 'white' = trắng
    } = options;

    const rot = ((Number(rotation) % 360) + 360) % 360;
    const isSwapped = (rot === 90 || rot === 270);
    const orientedW = isSwapped ? img.height : img.width;
    const orientedH = isSwapped ? img.width : img.height;

    let finalWidth = Math.max(200, parseInt(outputWidth, 10) || 800);
    let targetRatio = 4 / 3;
    if (aspectRatio === '1:1') targetRatio = 1;
    else if (aspectRatio === '16:9') targetRatio = 16 / 9;
    else if (aspectRatio === 'original') targetRatio = orientedW / Math.max(1, orientedH);

    // Ảnh nhỏ: không phóng to (tránh vỡ/mờ). Khung xuất = khung nhỏ nhất đúng tỷ lệ vẫn chứa đủ ảnh ở kích thước gốc.
    if (fitMode === 'contain') {
        const minFrameW = Math.max(orientedW, orientedH * targetRatio);
        if (minFrameW < finalWidth) finalWidth = Math.max(200, Math.round(minFrameW));
    }
    const finalHeight = Math.max(200, Math.round(finalWidth / targetRatio));
    canvas.width = finalWidth;
    canvas.height = finalHeight;

    // 1. Vẽ ảnh gốc đã xoay/lật lên canvas tạm để crop & zoom mượt không bị méo
    const orientCanvas = document.createElement('canvas');
    orientCanvas.width = orientedW;
    orientCanvas.height = orientedH;
    const oCtx = orientCanvas.getContext('2d');
    oCtx.save();
    oCtx.translate(orientedW / 2, orientedH / 2);
    oCtx.rotate((rot * Math.PI) / 180);
    oCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    oCtx.drawImage(img, -img.width / 2, -img.height / 2);
    oCtx.restore();

    // 2. Tính vùng crop theo tỷ lệ + mức zoom + độ lệch panX/panY
    const imgRatio = orientedW / Math.max(1, orientedH);
    let baseCropW = orientedW;
    let baseCropH = orientedH;
    if (imgRatio > targetRatio) {
        baseCropW = orientedH * targetRatio;
    } else {
        baseCropH = orientedW / targetRatio;
    }

    const safeZoom = Math.min(3, Math.max(1, parseFloat(zoom) || 1));
    const cropW = baseCropW / safeZoom;
    const cropH = baseCropH / safeZoom;

    const maxOffsetX = Math.max(0, (orientedW - cropW) / 2);
    const maxOffsetY = Math.max(0, (orientedH - cropH) / 2);
    const normPanX = Math.min(1, Math.max(-1, parseFloat(panX) || 0));
    const normPanY = Math.min(1, Math.max(-1, parseFloat(panY) || 0));

    const srcX = Math.max(0, Math.min(orientedW - cropW, (orientedW - cropW) / 2 + normPanX * maxOffsetX));
    const srcY = Math.max(0, Math.min(orientedH - cropH, (orientedH - cropH) / 2 + normPanY * maxOffsetY));

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, finalWidth, finalHeight);

    const adjustFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;

    if (fitMode === 'cover') {
        ctx.save();
        if ('filter' in ctx) ctx.filter = adjustFilter;
        ctx.drawImage(orientCanvas, srcX, srcY, cropW, cropH, 0, 0, finalWidth, finalHeight);
        ctx.restore();
    } else {
        // GIỮ ĐỦ NỘI DUNG: vẽ toàn bộ ảnh vừa khung (không phóng to quá kích thước gốc), phần thiếu được lấp nền
        const safeZoomC = Math.min(3, Math.max(1, parseFloat(zoom) || 1));
        const fitScale = Math.min(1, finalWidth / orientedW, finalHeight / orientedH);
        const drawW = orientedW * fitScale * safeZoomC;
        const drawH = orientedH * fitScale * safeZoomC;
        const panNX = Math.min(1, Math.max(-1, parseFloat(panX) || 0));
        const panNY = Math.min(1, Math.max(-1, parseFloat(panY) || 0));
        const dx = (finalWidth - drawW) / 2 - panNX * Math.max(0, (drawW - finalWidth) / 2);
        const dy = (finalHeight - drawH) / 2 - panNY * Math.max(0, (drawH - finalHeight) / 2);

        const hasGap = drawW < finalWidth - 0.5 || drawH < finalHeight - 0.5;
        if (hasGap) {
            let bgDone = false;
            if (bgMode === 'blur' && 'filter' in ctx) {
                // Nền mờ: phóng ảnh phủ kín khung, làm mờ, phủ nhẹ màu trắng để ảnh chính nổi bật
                const coverScale = Math.max(finalWidth / orientedW, finalHeight / orientedH) * 1.15;
                const bw = orientedW * coverScale, bh = orientedH * coverScale;
                ctx.save();
                ctx.filter = `blur(${Math.max(12, Math.round(finalWidth * 0.03))}px)`;
                ctx.drawImage(orientCanvas, (finalWidth - bw) / 2, (finalHeight - bh) / 2, bw, bh);
                ctx.restore();
                ctx.fillStyle = 'rgba(255,255,255,0.28)';
                ctx.fillRect(0, 0, finalWidth, finalHeight);
                bgDone = true;
            }
            if (!bgDone && bgMode !== 'white') {
                ctx.fillStyle = sampleEdgeColor(orientCanvas);
                ctx.fillRect(0, 0, finalWidth, finalHeight);
            }
        }

        ctx.save();
        if ('filter' in ctx) ctx.filter = adjustFilter;
        ctx.drawImage(orientCanvas, 0, 0, orientedW, orientedH, dx, dy, drawW, drawH);
        ctx.restore();
    }

    // 3. Đóng dấu watermark đồng bộ
    applyWatermarkToCanvas(ctx, finalWidth, finalHeight, watermarkMode, watermarkOpacity);

    return { width: finalWidth, height: finalHeight };
}

async function saveCanvasAsWebpUpload(canvas, { seoFilename, quality = 0.82 } = {}) {
    const safeQuality = Math.min(0.95, Math.max(0.5, parseFloat(quality) || 0.82));
    const finalName = SEOGEOHelper.normalizeSeoFilename(seoFilename || 'hoa-cai-ao-dai-bieu', 'hoa-cai-ao-dai-bieu', 1);
    let dataUrl = canvas.toDataURL('image/webp', safeQuality);
    if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/jpeg', safeQuality);
    }
    const folderSaveResult = await UploadFolderManager.saveToUploadsFolder(finalName, dataUrl);
    return {
        dataUrl: folderSaveResult.physicalSaved ? folderSaveResult.relativePath : dataUrl,
        rawBase64: dataUrl,
        uploadPath: folderSaveResult.relativePath,
        physicalSaved: folderSaveResult.physicalSaved,
        seoFilename: finalName,
        optimizedSize: Math.round((dataUrl.length * 3 / 4) / 1024) + ' KB',
        dimensions: `${canvas.width}x${canvas.height}`,
        width: canvas.width,
        height: canvas.height
    };
}

function optimizeAndUploadImage(file, targetWidth = 800, quality = 0.82, watermarkMode = 'both', watermarkOpacity = 0.4, seoContext = {}) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = async () => {
                const canvas = document.createElement('canvas');
                const safeQuality = quality;
                const dims = renderEditedImageCanvas(img, canvas, {
                    aspectRatio: seoContext.aspectRatio || '4:3',
                    outputWidth: targetWidth,
                    watermarkMode,
                    watermarkOpacity
                });

                const rawFileBase = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
                const catKey = seoContext.category || 'hoa-cai-ao';
                const catLabel = CATEGORY_NAMES[catKey] || 'Hoa cài áo đại biểu';
                const baseTitle = (seoContext.postTitle || '').trim() || catLabel;
                const imgIndex = seoContext.index || 1;

                const seoFilename = seoContext.customFilename
                    ? SEOGEOHelper.normalizeSeoFilename(seoContext.customFilename, baseTitle, imgIndex)
                    : SEOGEOHelper.normalizeSeoFilename('', `${baseTitle}`, imgIndex, 'cohoaviet');

                const autoAlt = (seoContext.customAlt || '').trim() || SEOGEOHelper.buildSeoGeoAlt({
                    title: baseTitle,
                    keyword: seoContext.seoKeyword || '',
                    material: seoContext.material || '',
                    colors: seoContext.colors || '',
                    styleSpec: seoContext.styleSpec || '',
                    index: imgIndex
                });

                const geoCaption = (seoContext.customCaption || '').trim() || SEOGEOHelper.buildGeoCaption({
                    title: baseTitle,
                    keyword: seoContext.seoKeyword || '',
                    material: seoContext.material || '',
                    styleSpec: seoContext.styleSpec || '',
                    geoContext: seoContext.geoContext || ''
                });

                const autoGeneratedTags = TagManager.autoExtractAndEnsureTags(baseTitle, catKey, rawFileBase);

                let webpDataUrl = canvas.toDataURL('image/webp', safeQuality);
                if (webpDataUrl.length > file.size * 1.3) {
                    webpDataUrl = canvas.toDataURL('image/jpeg', safeQuality);
                }

                // LƯU ẢNH VÀO THƯ MỤC "assets/uploads/" QUA UPLOAD FOLDER MANAGER
                const folderSaveResult = await UploadFolderManager.saveToUploadsFolder(seoFilename, webpDataUrl);

                resolve({
                    dataUrl: folderSaveResult.physicalSaved ? folderSaveResult.relativePath : webpDataUrl,
                    rawBase64: webpDataUrl,
                    uploadPath: folderSaveResult.relativePath,
                    physicalSaved: folderSaveResult.physicalSaved,
                    seoFilename: seoFilename,
                    autoAlt: autoAlt,
                    geoCaption: geoCaption,
                    seoKeyword: seoContext.seoKeyword || '',
                    geoContext: seoContext.geoContext || '',
                    autoTags: autoGeneratedTags,
                    originalSize: (file.size / 1024).toFixed(1) + ' KB',
                    optimizedSize: Math.round((webpDataUrl.length * 3 / 4) / 1024) + ' KB',
                    dimensions: `${dims.width}x${dims.height}`,
                    width: dims.width,
                    height: dims.height
                });
            };
            img.onerror = (err) => reject(err);
        };
    });
}

// ============================================================================
// 2. QUẢN LÝ BÀI VIẾT SẢN PHẨM (LƯU ĐỒNG BỘ VÀO KHO 500MB INDEXED-DB)
// ============================================================================
// Tên người đăng hiển thị công khai: ưu tiên họ tên thật của tài khoản, tên chung chung -> dùng tên thương hiệu
function getPublicAuthorName() {
    const brand = (typeof SEOGEOHelper !== 'undefined' && SEOGEOHelper.brandInfo.name) || 'Cờ Hoa Việt';
    const raw = String((currentUser && currentUser.fullName) || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    if (!raw || /quản trị|nhân viên|admin|editor/i.test(raw)) return brand;
    return raw;
}

// ============================================================================
// LỊCH ĐĂNG BÀI: trạng thái 'published' (đăng ngay) | 'draft' (nháp) | 'scheduled' (hẹn giờ, trường publishAt dạng ISO/UTC)
// Bài hẹn giờ chỉ công khai khi đã đến giờ; trước đó chỉ nằm trong assets/unpublished.json, KHÔNG có trong assets/data.json
// ============================================================================
const ContentStatus = {
    isLive(item, now = Date.now()) {
        if (!item) return false;
        const st = item.status || 'published';
        if (st === 'draft') return false;
        if (st === 'scheduled') {
            const t = Date.parse(item.publishAt);
            return !isNaN(t) && t <= now;
        }
        return true;
    },
    isScheduledFuture(item, now = Date.now()) {
        return !!item && item.status === 'scheduled' && !this.isLive(item, now);
    },
    // Giờ nhập trong ô datetime-local luôn hiểu theo giờ Việt Nam (GMT+7), không phụ thuộc múi giờ máy đang dùng
    vnInputToIso(raw) {
        if (!raw) return '';
        const d = new Date(raw.length === 16 ? raw + ':00+07:00' : raw + '+07:00');
        return isNaN(d) ? '' : d.toISOString();
    },
    isoToVnInput(iso) {
        const d = new Date(iso);
        return (!iso || isNaN(d)) ? '' : new Date(d.getTime() + 7 * 3600000).toISOString().slice(0, 16);
    },
    formatVn(iso) {
        const d = new Date(iso);
        if (!iso || isNaN(d)) return '';
        return d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');
    },
    // Bản sao đã "đăng": status published, giờ đăng = giờ hẹn
    asPublished(item) {
        const out = Object.assign({}, item, { status: 'published', createdAt: new Date(item.publishAt).toISOString() });
        delete out.publishAt;
        return out;
    },
    // Chuyển các bài hẹn giờ đã đến hạn thành đã đăng (trong dữ liệu của trình duyệt này). Trả về số bài đã chuyển.
    async flipDue(now = Date.now()) {
        await HighCapacityDB.ready();
        let total = 0;
        const groups = [['cms_posts', PostManager.getAll()], ['cms_blogs', BlogManager.getAll()], ['cms_pages', PageManager.getAll()]];
        for (const [key, list] of groups) {
            let changed = false;
            list.forEach((it, i) => {
                if (it && it.status === 'scheduled' && this.isLive(it, now)) { list[i] = this.asPublished(it); changed = true; total++; }
            });
            if (changed) await HighCapacityDB.setItem(key, list);
        }
        return total;
    },
    // Tag chỉ gắn với bài CHƯA đăng (tag tự sinh từ tiêu đề bài hẹn giờ/nháp): không được lộ ra web công khai
    hiddenOnlyTags(lists) {
        const usedLive = new Set(), usedHidden = new Set();
        ['posts', 'blogs', 'pages'].forEach(k => (lists[k] || []).forEach(it => {
            const bucket = this.isLive(it) ? usedLive : usedHidden;
            (it && it.tags || []).forEach(t => bucket.add(t));
        }));
        return new Set([...usedHidden].filter(t => !usedLive.has(t)));
    },
    // Danh sách bài đang hẹn giờ (chưa đến hạn), gần nhất trước
    upcoming() {
        const rows = [];
        [['post', PostManager.getAll()], ['blog', BlogManager.getAll()], ['page', PageManager.getAll()]].forEach(([type, list]) =>
            list.forEach(it => { if (this.isScheduledFuture(it)) rows.push({ type, item: it, at: Date.parse(it.publishAt) }); }));
        return rows.sort((a, b) => a.at - b.at);
    }
};

// Liên kết nhảy thẳng vào trang admin (admin.html tự mở đúng tab / đúng bài sau khi đăng nhập)
const AdminLinks = {
    editBlog(blog) { return 'admin.html?editBlog=' + encodeURIComponent(blog && blog.id != null ? blog.id : ''); },
    newBlog() { return 'admin.html?newBlog=1'; },
    blogTab() { return 'admin.html?tab=blogs'; }
};

const PostManager = {
    getAll: () => {
        const list = HighCapacityDB.getItem('cms_posts');
        return Array.isArray(list) ? list : [];
    },

    // Danh sách dùng cho trang công khai: khách chỉ thấy bài đã đăng; admin đang đăng nhập thấy cả nháp/hẹn giờ để xem trước
    getVisible: () => AuthSecurity.isAuthenticated() ? PostManager.getAll() : PostManager.getAll().filter(p => ContentStatus.isLive(p)),

    savePost: async (postData) => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        let posts = PostManager.getAll();
        const cleanId = (postData.id || '').toString().trim();

        if (cleanId !== '') {
            const index = posts.findIndex(p => String(p.id) === cleanId);
            if (index !== -1) {
                posts[index] = {
                    ...posts[index],
                    ...postData,
                    id: cleanId,
                    author: posts[index].author || postData.author || getPublicAuthorName(),
                    createdAt: (posts[index].status === 'scheduled' && postData.status === 'published') ? new Date().toISOString() : posts[index].createdAt,
                    updatedBy: getPublicAuthorName(),
                    updatedAt: new Date().toISOString()
                };
            } else {
                postData.id = 'post_' + Date.now();
                postData.createdAt = new Date().toISOString();
                postData.author = postData.author || getPublicAuthorName();
                postData.views = 1;
                posts.unshift(postData);
            }
        } else {
            postData.id = 'post_' + Date.now();
            postData.createdAt = new Date().toISOString();
            postData.author = postData.author || getPublicAuthorName();
            postData.views = 1;
            posts.unshift(postData);
        }

        await HighCapacityDB.setItem('cms_posts', posts);
        localStorage.setItem('cms_local_modified', 'true');
        return { success: true, mode: cleanId ? 'edit' : 'create', post: postData };
    },

    deletePost: async (postId) => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('CẢNH BÁO PHÂN QUYỀN: Tài khoản Editor chỉ có quyền Đăng và Sửa bài, không có quyền Xóa!');
            return false;
        }
        let posts = PostManager.getAll().filter(p => String(p.id) !== String(postId));
        await HighCapacityDB.setItem('cms_posts', posts);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    }
};

// ============================================================================
// 2.1 QUẢN LÝ BÀI VIẾT BLOG SEO + GEO (HƯỚNG DẪN, KIẾN THỨC, HỎI ĐÁP AI SEARCH)
// ============================================================================
const BlogManager = {
    getAll: () => {
        const list = HighCapacityDB.getItem('cms_blogs');
        return Array.isArray(list) ? list : [];
    },

    getPublished: () => {
        return BlogManager.getAll().filter(b => ContentStatus.isLive(b));
    },

    getVisible: () => AuthSecurity.isAuthenticated() ? BlogManager.getAll() : BlogManager.getPublished(),

    saveBlog: async (blogData) => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        let blogs = BlogManager.getAll();
        const cleanId = (blogData.id || '').toString().trim();

        if (cleanId !== '') {
            const idx = blogs.findIndex(b => String(b.id) === cleanId);
            if (idx !== -1) {
                blogs[idx] = {
                    ...blogs[idx],
                    ...blogData,
                    id: cleanId,
                    author: (blogData.author || '').trim() || blogs[idx].author || getPublicAuthorName(),
                    createdAt: (blogs[idx].status === 'scheduled' && blogData.status === 'published')
                        ? new Date().toISOString()
                        : (blogData.createdAt || blogs[idx].createdAt || new Date().toISOString()),
                    updatedBy: getPublicAuthorName(),
                    updatedAt: new Date().toISOString()
                };
            } else {
                blogData.id = 'blog_' + Date.now();
                blogData.createdAt = blogData.createdAt || new Date().toISOString();
                blogData.author = (blogData.author || '').trim() || getPublicAuthorName();
                blogData.views = 1;
                blogs.unshift(blogData);
            }
        } else {
            blogData.id = 'blog_' + Date.now();
            blogData.createdAt = blogData.createdAt || new Date().toISOString();
            blogData.author = (blogData.author || '').trim() || getPublicAuthorName();
            blogData.views = 1;
            blogs.unshift(blogData);
        }

        await HighCapacityDB.setItem('cms_blogs', blogs);
        localStorage.setItem('cms_local_modified', 'true');
        return { success: true, mode: cleanId ? 'edit' : 'create', blog: blogData };
    },

    deleteBlog: async (blogId) => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('CẢNH BÁO PHÂN QUYỀN: Tài khoản Editor chỉ có quyền Đăng và Sửa bài Blog, không có quyền Xóa!');
            return false;
        }
        let blogs = BlogManager.getAll().filter(b => String(b.id) !== String(blogId));
        await HighCapacityDB.setItem('cms_blogs', blogs);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    }
};

// ============================================================================
// 3. QUẢN LÝ SỬA & XÓA ẢNH TOÀN HỆ THỐNG (MEDIA MANAGER - HỖ TRỢ SEO & GEO)
// ============================================================================
const MediaManager = {
    _getStoreConfig(sourceType) {
        if (sourceType === 'page') return { storageKey: 'cms_pages', list: PageManager.getAll() };
        if (sourceType === 'blog') return { storageKey: 'cms_blogs', list: BlogManager.getAll() };
        return { storageKey: 'cms_posts', list: PostManager.getAll() };
    },

    _extractItemsFromList(list, sourceType) {
        const items = [];
        const isPage = sourceType === 'page';
        const isBlog = sourceType === 'blog';
        const parser = new DOMParser();

        (list || []).forEach(record => {
            const slugBase = record.slug || TagManager.toSlug(record.title || 'san-pham');
            if (record.thumb) {
                const fName = (record.thumbSeoName || (record.thumbUploadPath ? record.thumbUploadPath.replace(/^.*[\\\/]/, '') : '') || `${slugBase}-${isPage ? 'banner-' : (isBlog ? 'blog-' : '')}cohoaviet-1.webp`).replace(/^.*[\\\/]/, '');
                const uploadPath = record.thumbUploadPath || `assets/uploads/${fName}`;
                const alt = record.thumbAlt || record.title || '';
                const titleAttr = record.thumbTitle || alt;
                const caption = record.thumbCaption || '';
                const seoKeyword = record.thumbSeoKeyword || record.seoKeyword || '';
                const geoContext = record.thumbGeoContext || record.geoQuestion || '';
                const seoAudit = SEOGEOHelper.analyzeImageSeoGeo({
                    filename: fName,
                    alt,
                    title: titleAttr,
                    caption,
                    keyword: seoKeyword,
                    geoContext,
                    width: record.thumbWidth || 800,
                    height: record.thumbHeight || 600
                });

                items.push({
                    mediaId: `${sourceType}_thumb_${record.id}`,
                    sourceType,
                    postId: record.id,
                    postTitle: record.title || '(Chưa có tiêu đề)',
                    postSlug: slugBase,
                    postCategory: record.category || record.topic || 'hoa-cai-ao',
                    postMaterial: record.material || '',
                    postColors: record.colors || '',
                    postStyleSpec: record.styleSpec || '',
                    type: 'thumbnail',
                    typeLabel: isPage ? '🎯 Banner Trang Ads' : (isBlog ? '📰 Ảnh bìa Blog' : '🖼️ Ảnh đại diện'),
                    src: record.thumb,
                    alt,
                    title: titleAttr,
                    caption,
                    seoKeyword,
                    geoContext,
                    width: record.thumbWidth || 800,
                    height: record.thumbHeight || 600,
                    seoFilename: fName,
                    uploadPath,
                    inlineIndex: -1,
                    seoAudit
                });
            }

            const doc = parser.parseFromString(record.content || '', 'text/html');
            const imgs = doc.querySelectorAll('img');
            imgs.forEach((img, idx) => {
                const rawSrc = img.getAttribute('src') || '';
                const attrFile = img.getAttribute('data-seo-filename') || '';
                const attrPath = img.getAttribute('data-upload-path') || '';
                const srcFile = rawSrc && !rawSrc.startsWith('data:') ? rawSrc.replace(/^.*[\\\/]/, '').split('?')[0] : '';
                const fName = (attrFile || (attrPath ? attrPath.replace(/^.*[\\\/]/, '') : '') || srcFile || `${slugBase}-chi-tiet-${idx + 1}.webp`).replace(/^.*[\\\/]/, '');
                const uploadPath = attrPath || `assets/uploads/${fName}`;
                const fig = img.closest('figure');
                const figCap = fig ? (fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent.trim() : '') : '';
                const caption = figCap || img.getAttribute('data-geo-caption') || '';
                const alt = img.getAttribute('alt') || record.title || '';
                const titleAttr = img.getAttribute('title') || alt;
                const seoKeyword = img.getAttribute('data-seo-keyword') || record.seoKeyword || '';
                const geoContext = img.getAttribute('data-geo-context') || record.geoQuestion || '';
                const w = parseInt(img.getAttribute('width') || '1000', 10) || 1000;
                const h = parseInt(img.getAttribute('height') || '750', 10) || 750;

                const seoAudit = SEOGEOHelper.analyzeImageSeoGeo({
                    filename: fName,
                    alt,
                    title: titleAttr,
                    caption,
                    keyword: seoKeyword,
                    geoContext,
                    width: w,
                    height: h
                });

                items.push({
                    mediaId: `${sourceType}_inline_${record.id}_${idx}`,
                    sourceType,
                    postId: record.id,
                    postTitle: record.title || '(Chưa có tiêu đề)',
                    postSlug: slugBase,
                    postCategory: record.category || record.topic || 'hoa-cai-ao',
                    postMaterial: record.material || '',
                    postColors: record.colors || '',
                    postStyleSpec: record.styleSpec || '',
                    type: 'inline',
                    typeLabel: isPage ? `📄 Ảnh Trang Ads #${idx + 1}` : (isBlog ? `📰 Ảnh Blog #${idx + 1}` : `🔍 Ảnh trong bài #${idx + 1}`),
                    src: rawSrc,
                    alt,
                    title: titleAttr,
                    caption,
                    seoKeyword,
                    geoContext,
                    width: w,
                    height: h,
                    seoFilename: fName,
                    uploadPath,
                    inlineIndex: idx,
                    seoAudit
                });
            });
        });

        return items;
    },

    getAllImages: () => {
        const postImgs = MediaManager._extractItemsFromList(PostManager.getAll(), 'post');
        const blogImgs = MediaManager._extractItemsFromList(BlogManager.getAll(), 'blog');
        const pageImgs = MediaManager._extractItemsFromList(PageManager.getAll(), 'page');
        return [...postImgs, ...blogImgs, ...pageImgs];
    },

    resolvePreviewSrc(item) {
        if (!item) return '';
        const uploadsCache = HighCapacityDB.getItem('cms_uploads_cache') || {};
        if (item.uploadPath && uploadsCache[item.uploadPath] && uploadsCache[item.uploadPath].dataUrl) {
            if (!item.src || item.src.startsWith('assets/uploads/')) {
                return uploadsCache[item.uploadPath].dataUrl;
            }
        }
        return item.src || '';
    },

    getDownloadPayload(mediaId) {
        const item = MediaManager.getAllImages().find(m => m.mediaId === mediaId);
        if (!item) return null;
        const uploadsCache = HighCapacityDB.getItem('cms_uploads_cache') || {};
        const cached = uploadsCache[item.uploadPath] || uploadsCache[`assets/uploads/${item.seoFilename}`];
        return {
            filename: item.seoFilename || 'cohoaviet-image.webp',
            href: (cached && cached.dataUrl) ? cached.dataUrl : item.src
        };
    },

    updateImage: async (postId, type, inlineIndex, updates = {}, sourceType = 'post') => {
        await HighCapacityDB.ready();
        const { storageKey, list } = MediaManager._getStoreConfig(sourceType);
        const pIdx = list.findIndex(p => String(p.id) === String(postId));
        if (pIdx === -1) return false;

        const {
            newSrc = null,
            newAlt = '',
            newTitle = '',
            newCaption = '',
            newSeoKeyword = '',
            newGeoContext = '',
            newSeoName = '',
            newWidth = null,
            newHeight = null
        } = updates;

        const cleanName = newSeoName ? newSeoName.replace(/^.*[\\\/]/, '').trim() : '';

        if (type === 'thumbnail') {
            if (newSrc) list[pIdx].thumb = newSrc;
            if (newAlt !== undefined) list[pIdx].thumbAlt = newAlt;
            if (newTitle !== undefined) list[pIdx].thumbTitle = newTitle || newAlt;
            if (newCaption !== undefined) list[pIdx].thumbCaption = newCaption;
            if (newSeoKeyword !== undefined) list[pIdx].thumbSeoKeyword = newSeoKeyword;
            if (newGeoContext !== undefined) list[pIdx].thumbGeoContext = newGeoContext;
            if (newWidth) list[pIdx].thumbWidth = newWidth;
            if (newHeight) list[pIdx].thumbHeight = newHeight;
            if (cleanName) {
                list[pIdx].thumbSeoName = cleanName;
                list[pIdx].thumbUploadPath = `assets/uploads/${cleanName}`;
            }
        } else {
            const parser = new DOMParser();
            const doc = parser.parseFromString(list[pIdx].content || '', 'text/html');
            const imgs = doc.querySelectorAll('img');
            const targetImg = imgs[inlineIndex];
            if (targetImg) {
                if (newSrc) targetImg.setAttribute('src', newSrc);
                if (newAlt) targetImg.setAttribute('alt', newAlt);
                if (newTitle || newAlt) targetImg.setAttribute('title', newTitle || newAlt);
                if (newWidth) targetImg.setAttribute('width', String(newWidth));
                if (newHeight) targetImg.setAttribute('height', String(newHeight));
                if (newSeoKeyword !== undefined) {
                    if (newSeoKeyword) targetImg.setAttribute('data-seo-keyword', newSeoKeyword);
                    else targetImg.removeAttribute('data-seo-keyword');
                }
                if (newGeoContext !== undefined) {
                    if (newGeoContext) targetImg.setAttribute('data-geo-context', newGeoContext);
                    else targetImg.removeAttribute('data-geo-context');
                }
                if (cleanName) {
                    targetImg.setAttribute('data-seo-filename', cleanName);
                    targetImg.setAttribute('data-upload-path', `assets/uploads/${cleanName}`);
                }
                targetImg.classList.add('zoomable');
                targetImg.setAttribute('loading', 'lazy');

                const trimmedCap = String(newCaption || '').trim();
                const existingFigure = targetImg.closest('figure');
                if (trimmedCap) {
                    targetImg.setAttribute('data-geo-caption', trimmedCap);
                    if (existingFigure) {
                        existingFigure.className = 'seo-geo-figure';
                        let figCap = existingFigure.querySelector('figcaption');
                        if (!figCap) {
                            figCap = doc.createElement('figcaption');
                            existingFigure.appendChild(figCap);
                        }
                        figCap.textContent = trimmedCap;
                    } else {
                        const fig = doc.createElement('figure');
                        fig.className = 'seo-geo-figure';
                        targetImg.parentNode.insertBefore(fig, targetImg);
                        fig.appendChild(targetImg);
                        const figCap = doc.createElement('figcaption');
                        figCap.textContent = trimmedCap;
                        fig.appendChild(figCap);
                    }
                } else {
                    targetImg.removeAttribute('data-geo-caption');
                    if (existingFigure) {
                        const figCap = existingFigure.querySelector('figcaption');
                        if (figCap) figCap.remove();
                    }
                }
                list[pIdx].content = doc.body.innerHTML;
            }
        }

        list[pIdx].updatedAt = new Date().toISOString();
        await HighCapacityDB.setItem(storageKey, list);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    },

    addImageToTarget: async (postId, sourceType = 'post', placement = 'inline', payload = {}) => {
        await HighCapacityDB.ready();
        const { storageKey, list } = MediaManager._getStoreConfig(sourceType);
        const idx = list.findIndex(p => String(p.id) === String(postId));
        if (idx === -1) return false;

        const cleanName = (payload.seoFilename || '').replace(/^.*[\\\/]/, '').trim();
        const uploadPath = payload.uploadPath || (cleanName ? `assets/uploads/${cleanName}` : '');

        if (placement === 'thumbnail') {
            list[idx].thumb = payload.src;
            list[idx].thumbAlt = payload.alt || list[idx].title;
            list[idx].thumbTitle = payload.title || payload.alt || list[idx].title;
            list[idx].thumbCaption = payload.caption || '';
            list[idx].thumbSeoKeyword = payload.seoKeyword || '';
            list[idx].thumbGeoContext = payload.geoContext || '';
            list[idx].thumbWidth = payload.width || 800;
            list[idx].thumbHeight = payload.height || 600;
            if (cleanName) {
                list[idx].thumbSeoName = cleanName;
                list[idx].thumbUploadPath = uploadPath;
            }
        } else {
            const imgHtml = SEOGEOHelper.buildImageHtml({
                src: payload.src,
                alt: payload.alt || list[idx].title,
                title: payload.title || payload.alt || list[idx].title,
                caption: payload.caption || '',
                seoFilename: cleanName,
                uploadPath,
                keyword: payload.seoKeyword || '',
                geoContext: payload.geoContext || '',
                width: payload.width || 1000,
                height: payload.height || 750,
                includeFigure: Boolean(payload.caption)
            });
            list[idx].content = `${list[idx].content || ''}\n${imgHtml}\n`;
        }

        list[idx].updatedAt = new Date().toISOString();
        await HighCapacityDB.setItem(storageKey, list);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    },

    deleteImage: async (postId, type, inlineIndex, sourceType = 'post') => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('Chỉ tài khoản Admin toàn quyền mới được phép xóa ảnh!');
            return false;
        }

        const { storageKey, list } = MediaManager._getStoreConfig(sourceType);
        const pIdx = list.findIndex(p => String(p.id) === String(postId));
        if (pIdx === -1) return false;

        if (type === 'thumbnail') {
            list[pIdx].thumb = 'https://via.placeholder.com/800x600/b71c1c/ffffff.webp?text=Co+Hoa+Viet+800x600';
            list[pIdx].thumbCaption = '';
        } else {
            const parser = new DOMParser();
            const doc = parser.parseFromString(list[pIdx].content || '', 'text/html');
            const imgs = doc.querySelectorAll('img');
            if (imgs[inlineIndex]) {
                const fig = imgs[inlineIndex].closest('figure');
                if (fig && fig.querySelectorAll('img').length <= 1) {
                    fig.remove();
                } else {
                    imgs[inlineIndex].remove();
                }
                list[pIdx].content = doc.body.innerHTML;
            }
        }

        await HighCapacityDB.setItem(storageKey, list);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    }
};

// ============================================================================
// 4. QUẢN LÝ TRANG TĨNH / LANDING PAGE QUẢNG CÁO ADS & TAG SEO
// ============================================================================
const PageManager = {
    getAll: () => {
        const list = HighCapacityDB.getItem('cms_pages');
        return Array.isArray(list) ? list : [];
    },

    getVisible: () => AuthSecurity.isAuthenticated() ? PageManager.getAll() : PageManager.getAll().filter(p => ContentStatus.isLive(p)),

    savePage: async (page) => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('Chỉ Admin mới có quyền thêm/sửa Trang tĩnh & Landing Page Quảng cáo!');
            return false;
        }
        let pages = PageManager.getAll();
        const cleanId = (page.id || '').toString().trim();

        if (cleanId !== '') {
            const idx = pages.findIndex(p => String(p.id) === cleanId);
            if (idx !== -1) {
                pages[idx] = { ...pages[idx], ...page, id: cleanId, author: pages[idx].author || page.author || getPublicAuthorName(), updatedBy: getPublicAuthorName(), createdAt: (pages[idx].status === 'scheduled' && page.status === 'published') ? new Date().toISOString() : (pages[idx].createdAt || new Date().toISOString()), updatedAt: new Date().toISOString() };
            } else {
                page.id = 'page_' + Date.now();
                page.createdAt = new Date().toISOString();
                page.author = page.author || getPublicAuthorName();
                page.views = 1;
                pages.unshift(page);
            }
        } else {
            page.id = 'page_' + Date.now();
            page.createdAt = new Date().toISOString();
            page.author = page.author || getPublicAuthorName();
            page.views = 1;
            pages.unshift(page);
        }
        await HighCapacityDB.setItem('cms_pages', pages);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    },

    deletePage: async (id) => {
        await HighCapacityDB.ready();
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('Chỉ Admin mới có quyền xóa Trang tĩnh!');
            return false;
        }
        let pages = PageManager.getAll().filter(p => String(p.id) !== String(id));
        await HighCapacityDB.setItem('cms_pages', pages);
        localStorage.setItem('cms_local_modified', 'true');
        return true;
    }
};

const TagManager = {
    getAll: () => HighCapacityDB.getItem('cms_tags') || [],

    // Danh sách tag dùng cho trang công khai: khách không thấy tag chỉ gắn với bài nháp/hẹn giờ
    getVisible: () => {
        const all = HighCapacityDB.getItem('cms_tags') || [];
        if (AuthSecurity.isAuthenticated()) return all;
        const hidden = ContentStatus.hiddenOnlyTags({ posts: PostManager.getAll(), blogs: BlogManager.getAll(), pages: PageManager.getAll() });
        return all.filter(t => !hidden.has(t.slug));
    },

    toSlug: (str) => {
        return (str || '').toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[đĐ]/g, 'd')
            .replace(/([^0-9a-z-\s])/g, '')
            .replace(/(\s+)/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '');
    },

    saveTag: (tagData) => {
        let tags = TagManager.getAll();
        tagData.slug = TagManager.toSlug(tagData.name);
        if (!tagData.slug) return false;

        if (tagData.id) {
            const idx = tags.findIndex(t => String(t.id) === String(tagData.id));
            if (idx !== -1) tags[idx] = tagData;
        } else {
            const existing = tags.find(t => t.slug === tagData.slug);
            if (existing) return existing;
            tagData.id = 'tag_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5);
            tags.push(tagData);
        }
        HighCapacityDB.setItem('cms_tags', tags);
        return tagData;
    },

    deleteTag: (tagId) => {
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('Chỉ Admin mới có quyền xóa Tag SEO!');
            return false;
        }
        let tags = TagManager.getAll().filter(t => String(t.id) !== String(tagId));
        HighCapacityDB.setItem('cms_tags', tags);
        return true;
    },

    autoExtractAndEnsureTags: (postTitle = '', categoryKey = 'hoa-cai-ao', rawFileName = '') => {
        const candidateNames = new Set();
        if (CATEGORY_NAMES[categoryKey] && categoryKey !== 'all') {
            candidateNames.add(CATEGORY_NAMES[categoryKey]);
        }

        const combinedText = `${postTitle} ${rawFileName}`.toLowerCase();
        const keywordDiction