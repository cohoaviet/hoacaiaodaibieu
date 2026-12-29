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
 * 6. Bảo mật Tài khoản SHA-256 + Ẩn lượt xem với khách thường + Chống tấn công DoS + Đo lường Google Ads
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
    'all': 'Hoa Cài Áo Đại Biểu, Huy Hiệu & Bảng Tên Nổi Bật',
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

const CATEGORY_DESCRIPTIONS = {
    'all': '<strong>Xưởng Cờ Hoa Việt</strong> trực tiếp sản xuất <strong>hoa cài áo đại biểu</strong> (hoa hồng đỏ, nơ 8 cánh, nơ xếp ly), <strong>huy hiệu tròn in logo</strong>, huy hiệu lá cờ và <strong>bảng tên nhân viên</strong> phủ bóng epoxy. Thiết kế mẫu miễn phí, nhận đơn hàng số lượng lớn toàn quốc (HN: 0975 121 636 – HCM: 0906 111 852).',
    'hoa-cai-ao': '<strong>Hoa cài áo đại biểu &amp; sự kiện</strong> gia công từ ruy băng lụa satin cắt nhiệt chống tưa chỉ, kết hợp mặt huy hiệu tròn in logo hoặc đuôi nheo theo yêu cầu cho đại hội, hội nghị, lễ kỷ niệm.',
    'hoa-cai-ao-dai-bieu': 'Các mẫu <strong>hoa cài áo đại biểu</strong> trang trọng dành cho đại hội Đảng bộ, hội nghị khách hàng, lễ khánh thành và kỷ niệm thành lập, gắn ghim cài hoặc nam châm tiện lợi.',
    'hoa-cai-ao-su-kien': '<strong>Hoa cài áo sự kiện</strong> phối ruy băng nổi bật giúp phân biệt đại biểu, khách mời VIP và ban tổ chức, hỗ trợ in nội dung chương trình theo nhận diện đơn vị.',
    'huy-hieu-tron': '<strong>Huy hiệu tròn in logo</strong> (size 44mm, 50mm, 58mm) và <strong>huy hiệu hình lá cờ</strong> phủ màng bóng hoặc epoxy bền đẹp, nhận in lấy nhanh cho hội khóa, họp lớp và doanh nghiệp.',
    'bang-ten': '<strong>Bảng tên – Thẻ tên nhân viên</strong> chất liệu nhôm, đồng, inox, mica phủ bóng epoxy chống trầy xước, tùy chọn ghim cài hoặc nam châm hít không làm hỏng áo.'
};

const BLOG_TOPIC_NAMES = {
    'all': 'Blog kiến thức và hướng dẫn',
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
        'Bảng tên thẻ tên nhân viên làm bằng chất liệu gì?',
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
        width = 0,
        height = 0,
        includeFigure = true
    }) {
        const safeAlt = escapeHTML(alt || 'Hoa cài áo đại biểu Cờ Hoa Việt');
        const safeTitle = escapeHTML(title || alt || 'Hoa cài áo đại biểu Cờ Hoa Việt');
        const safeSrc = escapeHTML(src || '');
        const safeSeo = escapeHTML(seoFilename || '');
        const safePath = escapeHTML(uploadPath || (seoFilename ? `assets/uploads/${seoFilename}` : ''));
        const safeKw = escapeHTML(keyword || '');
        const safeGeo = escapeHTML(geoContext || '');
        const wAttr = parseInt(width, 10) > 0 ? ` width="${parseInt(width, 10)}"` : '';
        const hAttr = parseInt(height, 10) > 0 ? ` height="${parseInt(height, 10)}"` : '';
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

<h2>Thông số &amp; quy cách ${escapeHTML(productName)}</h2>
<table class="spec-table">
  <thead>
    <tr><th>Hạng mục</th><th>Quy cách sản xuất tại Cờ Hoa Việt</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Kiểu dáng</strong></td><td>${escapeHTML(styleText)}</td></tr>
    <tr><td><strong>Chất liệu</strong></td><td>${escapeHTML(matText)}</td></tr>
    <tr><td><strong>Màu sắc &amp; In ấn</strong></td><td>${escapeHTML(colorText)}</td></tr>
    <tr><td><strong>Mặt sau gắn áo</strong></td><td>Ghim băng cài chắc chắn hoặc nam châm hít tiện lợi</td></tr>
    <tr><td><strong>Thiết kế &amp; Giao hàng</strong></td><td>Hỗ trợ lên mẫu duyệt trước, giao nhanh Hà Nội, TP.HCM &amp; toàn quốc</td></tr>
  </tbody>
</table>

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
  <li><strong>Cơ sở Hà Nội:</strong> Ms. Thủy – <a href="tel:0975121636">0975 121 636</a> (16E, 145 Quan Nhân, Thanh Xuân)</li>
  <li><strong>Cơ sở TP.HCM:</strong> Ms. Ngọc – <a href="tel:0906111852">0906 111 852</a> (33/59 Lâm Thị Hố, Trung Mỹ Tây)</li>
  <li><strong>Website:</strong> <a href="https://hoacaiaodaibieu.vn/">https://hoacaiaodaibieu.vn/</a></li>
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
            if (!u || String(u).startsWith('data:')) return `${domain}/${record.thumbUploadPath || 'assets/uploads/hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp'}`;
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
        const twMap = {
            'twitter:title': titleText,
            'twitter:description': descText,
            'twitter:image': ogMap['og-image']
        };
        Object.entries(twMap).forEach(([name, val]) => {
            const el = document.querySelector(`meta[name="${name}"]`);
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
        const seenFaqKeys = new Set();
        if (bodyElement) {
            const nodes = Array.from(bodyElement.querySelectorAll('h3, p'));
            for (let i = 0; i < nodes.length - 1; i++) {
                const qText = nodes[i].textContent.trim();
                const isHeadingQ = nodes[i].tagName === 'H3' && qText.endsWith('?') && qText.length >= 10;
                const isBoldPQ = nodes[i].tagName === 'P' && nodes[i].querySelector('strong') && qText.endsWith('?') && qText.length <= 160;
                if (isHeadingQ || isBoldPQ) {
                    const nextEl = nodes[i].nextElementSibling;
                    if (nextEl && nextEl.tagName === 'P' && nextEl.textContent.trim().length >= 10) {
                        const qKey = qText.toLowerCase().replace(/\s+/g, ' ');
                        if (seenFaqKeys.has(qKey)) continue;
                        seenFaqKeys.add(qKey);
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

        const graph = [...this.buildOrgAndBranchGraph(domain)];

        const breadcrumbItems = [
            { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${domain}/` }
        ];
        if (type === 'post') {
            const catName = (typeof CATEGORY_NAMES !== 'undefined' && CATEGORY_NAMES[record.category]) || 'Sản phẩm';
            breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: catName, item: `${domain}/?cat=${encodeURIComponent(record.category || 'all')}` });
            breadcrumbItems.push({ '@type': 'ListItem', position: 3, name: record.title, item: fullUrl });

            // Chỉ khai báo @type: Product (Rich Results) khi có dữ liệu thật hợp lệ:
            // offers (giá thực > 0 + priceCurrency) HOẶC review HOẶC aggregateRating hiển thị công khai.
            // Các sản phẩm báo giá theo yêu cầu không có giá/đánh giá thật sẽ dùng WebPage để tuân thủ chính sách Google.
            const priceCurrency = String(record.priceCurrency || 'VND').trim().toUpperCase();
            const priceStr = record.price !== undefined && record.price !== null ? String(record.price).trim().replace(/\s+/g, '') : '';
            const normalizedPrice = priceCurrency === 'VND' && /^\d{1,3}(\.\d{3})+$/.test(priceStr)
                ? priceStr.replace(/\./g, '')
                : priceStr.replace(/,/g, '');
            const rawPrice = normalizedPrice !== '' ? Number(normalizedPrice) : NaN;
            const hasValidOffer = Number.isFinite(rawPrice) && rawPrice > 0 && /^[A-Z]{3}$/.test(priceCurrency);
            const hasValidReview = Array.isArray(record.reviews) && record.reviews.length > 0 && record.reviews.every(r => r && r['@type'] === 'Review' && r.reviewRating && Number(r.reviewRating.ratingValue) > 0 && r.author);
            const hasValidAggRating = Boolean(
                record.aggregateRating &&
                Number(record.aggregateRating.ratingValue) > 0 &&
                Number(record.aggregateRating.reviewCount) > 0
            );

            if (hasValidOffer || hasValidReview || hasValidAggRating) {
                const productNode = {
                    '@type': 'Product',
                    name: record.title,
                    sku: record.slug || String(record.id || ''),
                    category: catName,
                    description: descText,
                    url: fullUrl,
                    image: images,
                    brand: { '@type': 'Brand', name: 'Cờ Hoa Việt' },
                    manufacturer: { '@id': `${domain}/#organization` },
                    material: record.material || undefined,
                    color: record.colors || undefined
                };
                if (hasValidOffer) {
                    const offer = {
                        '@type': 'Offer',
                        url: fullUrl,
                        priceCurrency: priceCurrency,
                        price: rawPrice
                    };
                    if (record.availability) {
                        offer.availability = /^https?:\/\//i.test(record.availability)
                            ? record.availability
                            : `https://schema.org/${record.availability}`;
                    }
                    productNode.offers = offer;
                }
                if (hasValidReview) productNode.review = record.reviews;
                if (hasValidAggRating) {
                    productNode.aggregateRating = {
                        '@type': 'AggregateRating',
                        ratingValue: Number(record.aggregateRating.ratingValue),
                        reviewCount: Number(record.aggregateRating.reviewCount)
                    };
                }
                graph.push(productNode);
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
        } else if (type === 'blog') {
            breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: 'Blog Kiến Thức', item: `${domain}/blog/` });
            breadcrumbItems.push({ '@type': 'ListItem', position: 3, name: record.title, item: fullUrl });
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
            breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: record.title, item: fullUrl });
            graph.push({
                '@type': 'WebPage',
                name: record.title,
                description: descText,
                url: fullUrl,
                primaryImageOfPage: images[0] || undefined,
                publisher: { '@id': `${domain}/#organization` }
            });
        }
        graph.push({
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems
        });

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
    },

    buildOrgAndBranchGraph(domain = 'https://hoacaiaodaibieu.vn') {
        return [
            {
                '@type': 'Organization',
                '@id': `${domain}/#organization`,
                name: 'Cờ Hoa Việt',
                url: `${domain}/`,
                logo: `${domain}/assets/uploads/icon-512.png`,
                email: 'hoacaidaibieu@gmail.com',
                taxID: '0107346603',
                telephone: '+84975121636',
                contactPoint: [
                    { '@type': 'ContactPoint', telephone: '+84975121636', contactType: 'sales', areaServed: 'VN', availableLanguage: 'Vietnamese' },
                    { '@type': 'ContactPoint', telephone: '+84906111852', contactType: 'sales', areaServed: 'VN', availableLanguage: 'Vietnamese' }
                ]
            },
            {
                '@type': 'LocalBusiness',
                '@id': `${domain}/#branch-hanoi`,
                name: 'Cờ Hoa Việt – Cơ sở Hà Nội',
                url: `${domain}/`,
                image: `${domain}/assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp`,
                telephone: '+84975121636',
                parentOrganization: { '@id': `${domain}/#organization` },
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: '16E, 145 Quan Nhân, Thanh Xuân',
                    addressLocality: 'Hà Nội',
                    addressCountry: 'VN'
                }
            },
            {
                '@type': 'LocalBusiness',
                '@id': `${domain}/#branch-hcm`,
                name: 'Cờ Hoa Việt – Cơ sở TP.HCM',
                url: `${domain}/`,
                image: `${domain}/assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp`,
                telephone: '+84906111852',
                parentOrganization: { '@id': `${domain}/#organization` },
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: '33/59 Lâm Thị Hố, Trung Mỹ Tây',
                    addressLocality: 'TP. Hồ Chí Minh',
                    addressCountry: 'VN'
                }
            }
        ];
    },

    injectHomeSeoGeoMetadata(posts = []) {
        const domain = 'https://hoacaiaodaibieu.vn';
        const graph = [
            ...this.buildOrgAndBranchGraph(domain),
            {
                '@type': 'WebSite',
                '@id': `${domain}/#website`,
                url: `${domain}/`,
                name: 'Cờ Hoa Việt – Hoa Cài Áo Đại Biểu & Huy Hiệu Tròn',
                publisher: { '@id': `${domain}/#organization` }
            }
        ];
        if (Array.isArray(posts) && posts.length) {
            graph.push({
                '@type': 'ItemList',
                name: 'Sản phẩm nổi bật tại xưởng Cờ Hoa Việt',
                itemListElement: posts.slice(0, 12).map((p, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    url: `${domain}${SEORouter.getPostPrettyPath(p)}`,
                    name: p.title
                }))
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
    },

    injectBlogIndexSeoGeoMetadata(blogs = []) {
        const domain = 'https://hoacaiaodaibieu.vn';
        const graph = [
            ...this.buildOrgAndBranchGraph(domain),
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${domain}/` },
                    { '@type': 'ListItem', position: 2, name: 'Blog Kiến Thức', item: `${domain}/blog/` }
                ]
            },
            {
                '@type': 'Blog',
                name: 'Blog Kiến Thức Hoa Cài Áo Đại Biểu & Sự Kiện | Cờ Hoa Việt',
                url: `${domain}/blog/`,
                publisher: { '@id': `${domain}/#organization` },
                blogPost: (Array.isArray(blogs) ? blogs : []).slice(0, 12).map(b => ({
                    '@type': 'BlogPosting',
                    headline: b.title,
                    url: `${domain}${SEORouter.getBlogPrettyPath(b)}`,
                    datePublished: b.createdAt || undefined
                }))
            }
        ];
        let schemaEl = document.getElementById('seoGeoJsonLd');
        if (!schemaEl) {
            schemaEl = document.createElement('script');
            schemaEl.id = 'seoGeoJsonLd';
            schemaEl.type = 'application/ld+json';
            document.head.appendChild(schemaEl);
        }
        schemaEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    },

    deduplicateContentHtml(html) {
        try {
            const box = document.createElement('div');
            box.innerHTML = String(html || '');
            arrangeMediaBeforeFaq(box);
            return box.innerHTML.trim();
        } catch (e) {
            return String(html || '');
        }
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
        aspectRatio = 'original',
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
        fitMode = 'contain',
        bgMode = 'blur'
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

    if (fitMode === 'contain') {
        const minFrameW = Math.max(orientedW, orientedH * targetRatio);
        if (minFrameW < finalWidth) finalWidth = Math.max(200, Math.round(minFrameW));
    }
    const finalHeight = Math.max(200, Math.round(finalWidth / targetRatio));
    canvas.width = finalWidth;
    canvas.height = finalHeight;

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
                    aspectRatio: seoContext.aspectRatio || 'original',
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
function getPublicAuthorName() {
    const brand = (typeof SEOGEOHelper !== 'undefined' && SEOGEOHelper.brandInfo.name) || 'Cờ Hoa Việt';
    const raw = String((currentUser && currentUser.fullName) || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    if (!raw || /quản trị|nhân viên|admin|editor/i.test(raw)) return brand;
    return raw;
}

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
    asPublished(item) {
        const out = Object.assign({}, item, { status: 'published', createdAt: new Date(item.publishAt).toISOString() });
        delete out.publishAt;
        return out;
    },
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
    hiddenOnlyTags(lists) {
        const usedLive = new Set(), usedHidden = new Set();
        ['posts', 'blogs', 'pages'].forEach(k => (lists[k] || []).forEach(it => {
            const bucket = this.isLive(it) ? usedLive : usedHidden;
            (it && it.tags || []).forEach(t => bucket.add(t));
        }));
        return new Set([...usedHidden].filter(t => !usedLive.has(t)));
    },
    upcoming() {
        const rows = [];
        [['post', PostManager.getAll()], ['blog', BlogManager.getAll()], ['page', PageManager.getAll()]].forEach(([type, list]) =>
            list.forEach(it => { if (this.isScheduledFuture(it)) rows.push({ type, item: it, at: Date.parse(it.publishAt) }); }));
        return rows.sort((a, b) => a.at - b.at);
    }
};

const AdminLinks = {
    editBlog(blog) { return 'admin.html?editBlog=' + encodeURIComponent(blog && blog.id != null ? blog.id : ''); },
    newBlog() { return 'admin.html?newBlog=1'; },
    blogTab() { return 'admin.html?tab=blogs'; },
    mountHeaderBtn(href = 'admin.html') {
        if (window.__PRERENDER__ || !AuthSecurity.isAuthenticated()) return;
        const actions = document.querySelector('.header-actions');
        if (!actions || document.getElementById('adminHeaderBtn')) return;
        const a = document.createElement('a');
        a.id = 'adminHeaderBtn';
        a.href = href;
        a.className = 'btn-admin-link';
        a.textContent = `👑 Quản trị (${currentUser.username})`;
        const menuBtn = actions.querySelector('.mobile-menu-btn');
        if (menuBtn) actions.insertBefore(a, menuBtn);
        else actions.appendChild(a);
    },
    mountViewBadge(containerEl, views, label = 'Lượt xem (Admin)') {
        if (window.__PRERENDER__ || !AuthSecurity.isAuthenticated() || !containerEl) return;
        const existing = containerEl.querySelector('.admin-view-pill');
        if (existing) existing.remove();
        const span = document.createElement('span');
        span.className = 'admin-view-pill';
        span.style.cssText = 'display:inline-block; background:#fef3c7; color:#92400e; padding:3px 10px; border-radius:20px; font-weight:700; font-size:0.82rem;';
        const strong = document.createElement('strong');
        strong.textContent = Number(views || 0).toLocaleString();
        span.append(`👁️ ${label}: `, strong);
        containerEl.appendChild(span);
    },
    mountBlogBar(beforeEl) {
        if (window.__PRERENDER__ || !AuthSecurity.isAuthenticated() || !beforeEl) return;
        if (document.getElementById('blogAdminBar')) return;
        const bar = document.createElement('div');
        bar.id = 'blogAdminBar';
        bar.style.cssText = 'display:flex; background:#fffbeb; border:1px solid #fcd34d; border-radius:8px; padding:10px 14px; margin-bottom:14px; align-items:center; gap:10px; flex-wrap:wrap; font-size:0.88rem;';
        const title = document.createElement('strong');
        title.style.color = '#92400e';
        title.textContent = '👑 Chế độ quản trị:';
        const btnNew = document.createElement('a');
        btnNew.href = this.newBlog();
        btnNew.style.cssText = 'background:#16a34a; color:#fff; text-decoration:none; padding:6px 12px; border-radius:6px; font-weight:700;';
        btnNew.textContent = '➕ Viết bài mới';
        const btnAll = document.createElement('a');
        btnAll.href = this.blogTab();
        btnAll.style.cssText = 'background:#0284c7; color:#fff; text-decoration:none; padding:6px 12px; border-radius:6px; font-weight:700;';
        btnAll.textContent = '📋 Quản lý tất cả bài';
        const note = document.createElement('span');
        note.style.color = '#78350f';
        note.textContent = 'Bấm “✏️ Sửa” trên từng bài để mở thẳng màn chỉnh sửa trong CMS.';
        bar.append(title, btnNew, btnAll, note);
        beforeEl.parentNode.insertBefore(bar, beforeEl);
    },
    mountBlogEditControls(metaBarEl, blog) {
        if (window.__PRERENDER__ || !AuthSecurity.isAuthenticated() || !blog) return;
        const editUrl = this.editBlog(blog);
        if (metaBarEl && !document.getElementById('adminBlogEditWrap')) {
            const a = document.createElement('a');
            a.id = 'adminBlogEditWrap';
            a.href = editUrl;
            a.style.cssText = 'display:inline-block; background:#f59e0b; color:#fff; text-decoration:none; padding:3px 12px; border-radius:20px; font-weight:700;';
            a.textContent = '✏️ Sửa bài này trong CMS';
            metaBarEl.appendChild(a);
        }
        if (!document.getElementById('adminEditBlogPill')) {
            const pill = document.createElement('a');
            pill.id = 'adminEditBlogPill';
            pill.href = editUrl;
            pill.style.cssText = 'display:inline-block; position:fixed; left:12px; bottom:72px; z-index:950; background:#f59e0b; color:#fff; text-decoration:none; padding:10px 16px; border-radius:30px; font-weight:700; box-shadow:0 4px 14px rgba(0,0,0,.3);';
            pill.textContent = '✏️ Sửa bài này';
            document.body.appendChild(pill);
        }
    }
};

const PostManager = {
    getAll: () => {
        const list = HighCapacityDB.getItem('cms_posts');
        return Array.isArray(list) ? list : [];
    },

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
// 2.1 QUẢN LÝ BÀI VIẾT BLOG SEO + GEO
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
// 3. QUẢN LÝ SỬA & XÓA ẢNH TOÀN HỆ THỐNG (MEDIA MANAGER)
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
            list[pIdx].thumb = 'assets/uploads/hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp';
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
        const keywordDictionary = [
            { match: ['hoa cài áo', 'Hoa cài áo đại biểu', 'hoa cai ao'], tag: 'Hoa cài áo đại biểu' },
            { match: ['hội nghị', 'hoi nghi', 'hội thảo', 'hoi thao'], tag: 'Hoa cài áo hội nghị' },
            { match: ['đại hội', 'dai hoi', 'quốc hội', 'đảng'], tag: 'Hoa cài áo đại hội' },
            { match: ['hoa hồng đỏ', 'hoa hong do', 'màu đỏ', 'đỏ đô', 'đỏ tươi'], tag: 'Hoa cài áo đại biểu hoa hồng đỏ' },
            { match: ['8 cánh', '8 canh', 'nơ 8 cánh'], tag: 'Hoa cài áo đại biểu nơ 8 cánh' },
            { match: ['xếp ly', 'xep ly', 'nơ xếp ly'], tag: 'Hoa cài áo đại biểu nơ xếp ly' },
            { match: ['theo yêu cầu', 'thiết kế riêng'], tag: 'Đặt hoa cài áo theo yêu cầu' },
            { match: ['số lượng lớn', 'giá sỉ', 'xưởng sản xuất'], tag: 'Xưởng sản xuất hoa cài áo đại biểu' },
            { match: ['huy hiệu', 'huy hieu', 'pin cài', 'badge'], tag: 'Huy hiệu tròn in logo' },
            { match: ['hoa cài sự kiện', 'hoa cai su kien', 'ruy băng', 'ruy bang'], tag: 'Hoa cài áo sự kiện' },
            { match: ['bảng tên', 'bang ten', 'thẻ tên', 'the ten'], tag: 'Bảng tên - Thẻ tên' }
        ];

        keywordDictionary.forEach(item => {
            if (item.match.some(k => combinedText.includes(k))) {
                candidateNames.add(item.tag);
            }
        });

        const cleanTitle = postTitle.trim();
        if (cleanTitle.length >= 6 && cleanTitle.length <= 45) {
            candidateNames.add(cleanTitle);
        }

        const resultingSlugs = [];
        candidateNames.forEach(name => {
            const slug = TagManager.toSlug(name);
            if (slug) {
                TagManager.saveTag({
                    name: name,
                    desc: `Tổng hợp mẫu ${name} chất lượng cao, sản xuất trực tiếp tại xưởng Cờ Hoa Việt.`
                });
                resultingSlugs.push(slug);
            }
        });

        return resultingSlugs;
    }
};

// ============================================================================
// 5. ĐẾM LƯỢT TRUY CẬP WEB (ANALYTICS)
// ============================================================================
const Analytics = {
    recordVisit: (pagePath = window.location.pathname) => {
        let stats = JSON.parse(localStorage.getItem('cms_analytics') || '{"total": 0, "pages": {}, "daily": {}, "impressions": 0}');
        const today = new Date().toISOString().split('T')[0];

        stats.impressions = (stats.impressions || stats.total || 0) + 1;

        if (!sessionStorage.getItem('visited_' + pagePath)) {
            stats.total += 1;
            stats.pages[pagePath] = (stats.pages[pagePath] || 0) + 1;
            stats.daily[today] = (stats.daily[today] || 0) + 1;
            sessionStorage.setItem('visited_' + pagePath, 'true');
        }
        localStorage.setItem('cms_analytics', JSON.stringify(stats));
        return stats;
    }
};

// ============================================================================
// 6. KHỞI TẠO DỮ LIỆU MẪU AN TOÀN
// ============================================================================
async function ensureDefaultCMSData() {
    await HighCapacityDB.ready();
    const hasLocalData = PostManager.getAll().length > 0 && PageManager.getAll().length > 0;
    let syncedOk = localStorage.getItem('cms_data_synced') === '1' || localStorage.getItem('cms_local_modified') === 'true';
    if (hasLocalData && syncedOk) {
        syncStaticDataFromGitHub(false);
    } else {
        syncedOk = (await syncStaticDataFromGitHub(false)) === true || syncedOk;
    }

    if (TagManager.getAll().length === 0) {
        TagManager.saveTag({ name: 'Hoa cài áo đại biểu', desc: 'Mẫu hoa cài áo đại biểu sự kiện trang trọng' });
        TagManager.saveTag({ name: 'Huy hiệu tròn in logo', desc: 'Huy hiệu tròn cài áo in logo theo yêu cầu' });
        TagManager.saveTag({ name: 'Hoa cài áo sự kiện', desc: 'Hoa ruy băng cài áo khách VIP' });
        TagManager.saveTag({ name: 'Bảng tên & Thẻ tên', desc: 'Bảng tên - Thẻ tên nhân viên' });
    }

    if (!syncedOk && PostManager.getAll().length === 0 && localStorage.getItem('cms_local_modified') !== 'true') {
        const samplePosts = [
            {
                id: 'post_sample_1',
                title: 'Hoa Cài Áo Đại Biểu Đỏ Đô Kết Hợp Huy Hiệu Tròn In Logo Đại Hội',
                subTitle: 'Hoa cài áo đại biểu nơ 8 cánh & Huy hiệu sự kiện in logo',
                slug: 'hoa-cai-ao-dai-bieu-008',
                category: 'hoa-cai-ao',
                colors: 'Đỏ đô, đỏ tươi, xanh dương, vàng kim, xanh lá cây,....',
                material: 'Ruy băng lụa ép nhiệt cao cấp, mặt huy hiệu nhựa/kim loại phủ màng bóng',
                styleSpec: 'Màu sắc đa dạng, kiểu hoa tròn 8 cánh hoặc cánh nhọn, gắn ghim băng hoặc nam châm',
                metaDesc: 'Chuyên sản xuất hoa cài áo đại biểu ruy băng cao cấp kết hợp mặt huy hiệu tròn in sắc nét, ghim cài chắc chắn cho các kỳ Đại hội, lễ kỷ niệm.',
                thumb: 'assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp',
                thumbSeoName: 'hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp',
                thumbUploadPath: 'assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp',
                thumbAlt: 'Hoa Cài Áo Đại Biểu Đỏ Đô Kết Hợp Huy Hiệu Tròn In Logo Đại Hội - Cờ Hoa Việt',
                content: '<p>Sản phẩm <strong>Hoa cài áo đại biểu</strong> được xếp ly tỉ mỉ từ ruy băng lụa cao cấp, phần đuôi cắt nhiệt sắc sảo chống tưa sợi. Ở chính giữa gắn mặt <strong>huy hiệu tròn</strong> in nội dung sự kiện hoặc logo doanh nghiệp.</p><img src="assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp" alt="Chi tiết hoa cài áo đại biểu" title="Chi tiết hoa cài áo đại biểu" data-seo-filename="hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp" data-upload-path="assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp" class="zoomable">',
                tags: ['hoa-cai-ao-dai-bieu', 'huy-hieu-tron-in-logo'],
                views: 342,
                createdAt: new Date().toISOString()
            },
            {
                id: 'post_sample_2',
                title: 'Bảng Tên Nhân Viên',
                subTitle: 'bảng tên đại biểu',
                slug: 'bang-ten-dai-bieu',
                category: 'bang-ten',
                colors: 'Xanh, đỏ, vàng, xanh lá cây, xanh dương, đen, nâu,....',
                material: 'Da, Hợp kim nhôm, Nhựa Mica trong suốt',
                styleSpec: 'Màu sắc đa dạng',
                metaDesc: 'Cung cấp bảng tên, thẻ tên nhân viên',
                thumb: 'assets/uploads/bang-ten-the-ten-nhan-vien-cohoaviet-011.webp',
                thumbSeoName: 'bang-ten-the-ten-nhan-vien-cohoaviet-011.webp',
                thumbUploadPath: 'assets/uploads/bang-ten-the-ten-nhan-vien-cohoaviet-011.webp',
                thumbAlt: 'Bảng tên- Thẻ Tên - Cờ Hoa Việt',
                content: '<p><strong>Bảng tên chất liệu đồng, hợp kim nhôm</strong> độ bền cao, bảo vệ thẻ nhân viên và thẻ đại biểu sự kiện không bị cong gãy hay phai màu.</p>',
                tags: ['the-bang-ten', 'huy-hieu-tron-in-logo'],
                views: 268,
                createdAt: new Date().toISOString()
            },
            {
                id: 'post_sample_3',
                title: 'Huy Hiệu Tròn Cài Áo In Logo Sự Kiện (Đủ Kích Thước 4.4cm - 5.8cm)',
                subTitle: 'Huy hiệu tròn cài áo nhựa & kim loại in logo theo yêu cầu',
                slug: 'huy-hieu-tron-cai-ao-in-logo-su-kien',
                category: 'huy-hieu-tron',
                colors: 'In full màu sắc nét theo nhận diện thương hiệu (Đỏ, xanh, vàng, trắng, đen,...)',
                material: 'Nhựa nguyên sinh ABS cứng cáp hoặc Phôi kim loại/đồng phủ màng MyLar bóng',
                styleSpec: 'Hình tròn đường kính 3.2cm, 4.4cm, 5.8cm; mặt sau gắn kim băng cài hoặc nam châm',
                metaDesc: 'Xưởng in huy hiệu tròn cài áo nhựa, huy hiệu kim loại phủ màng bóng sắc nét, giá gốc tận xưởng cho công ty, trường học.',
                thumb: 'assets/uploads/huy-hieu-tron-in-logo-cohoaviet-015.webp',
                thumbSeoName: 'huy-hieu-tron-in-logo-cohoaviet-015.webp',
                thumbUploadPath: 'assets/uploads/huy-hieu-tron-in-logo-cohoaviet-015.webp',
                thumbAlt: 'Huy Hiệu Tròn Cài Áo In Logo Sự Kiện - Cờ Hoa Việt',
                content: '<p><strong>Huy hiệu tròn cài áo</strong> là giải pháp nhận diện thương hiệu tiết kiệm và hiệu quả cao cho các chiến dịch truyền thông, lễ kỷ niệm, ra mắt sản phẩm.</p>',
                tags: ['huy-hieu-tron-in-logo'],
                views: 215,
                createdAt: new Date().toISOString()
            },
            {
                id: 'post_sample_4',
                title: 'Hoa Cài Áo Sự Kiện Phối Ruy Băng 2 Tầng Sang Trọng Cho Khách VIP',
                subTitle: 'Hoa cài áo đại biểu & khách VIP phối ruy băng cao cấp',
                slug: 'no-cai-ao-su-kien-ruy-bang-2-tang',
                category: 'hoa-cai-ao-su-kien',
                colors: 'Đỏ đô, đỏ tươi, xanh coban, vàng đồng, tím, xanh lá,...',
                material: 'Ruy băng lụa satin 2 lớp cắt nhiệt chống tưa sợi, ghim cài hợp kim',
                styleSpec: 'Kiểu hoa xếp tầng kết hợp đuôi ruy băng vát nhọn hoặc in chữ nhũ vàng',
                metaDesc: 'Thiết kế hoa cài áo sự kiện phối ruy băng 2 tầng tinh tế, đồng bộ màu sắc thương hiệu doanh nghiệp.',
                thumb: 'assets/uploads/hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp',
                thumbSeoName: 'hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp',
                thumbUploadPath: 'assets/uploads/hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp',
                thumbAlt: 'Hoa Cài Áo Sự Kiện Phối Ruy Băng 2 Tầng - Cờ Hoa Việt',
                content: '<p>Mẫu <strong>hoa cài áo sự kiện</strong> phối 2 lớp ruy băng trung tâm nổi bật, liên kết keo chuyên dụng bền chắc và ghim băng an toàn không làm xước vải vest đại biểu.</p>',
                tags: ['no-cai-ao-su-kien', 'hoa-cai-ao-dai-bieu'],
                views: 189,
                createdAt: new Date().toISOString()
            }
        ];
        await HighCapacityDB.setItem('cms_posts', samplePosts);
    }

    if (!syncedOk && PageManager.getAll().length === 0) {
        const samplePages = [
            {
                id: 'page_ads_1',
                title: 'Hoa Cài Áo Đại Biểu & Huy Hiệu Tròn In Logo - Bảng Giá Xưởng',
                slug: 'hoa-cai-ao-dai-bieu',
                promoBadge: '⭐ XƯỞNG SẢN XUẤT TRỰC TIẾP - CHIẾT KHẤU CAO CHO ĐẠI HỘI & SỰ KIỆN',
                metaDesc: 'Báo giá gốc tận xưởng hoa cài áo đại biểu nơ 8 cánh, Hoa cài áo sự kiện, huy hiệu tròn in logo, bảng tên nhân viên & thẻ tên. Thiết kế miễn phí, giao nhanh HN & HCM.',
                thumb: 'assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp',
                views: 156,
                content: `
                    <h2>1. Báo Giá Hoa Cài Áo Đại Biểu & Hoa cài áo sự kiện Sản Xuất Tại Xưởng</h2>
                    <p><strong>Cờ Hoa Việt</strong> trực tiếp dập cánh nhiệt, xếp ly ruy băng lụa satin cao cấp và in ấn mặt huy hiệu tròn sắc nét tại 2 cơ sở Hà Nội và TP.HCM, cam kết mức giá gốc cạnh tranh nhất thị trường:</p>
                    <table>
                        <thead>
                            <tr>
                                <th>Dòng Sản Phẩm</th>
                                <th>Quy Cách Kỹ Thuật</th>
                                <th>Số Lượng 50 - 200 Cái</th>
                                <th>Số Lượng > 300 Cái</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Hoa Cài Áo Đại Biểu Nơ 8 Cánh</strong></td>
                                <td>Ruy băng lụa cắt nhiệt + Mặt huy hiệu tròn in logo</td>
                                <td>Giá xưởng ưu đãi</td>
                                <td>Chiết khấu sỉ sâu + Miễn phí mẫu thiết kế</td>
                            </tr>
                            <tr>
                                <td><strong>Huy Hiệu Tròn In Logo</strong></td>
                                <td>Kích thước 4.4cm / 5.0cm / 5.8cm (Ghim băng / Nam châm)</td>
                                <td>Hỗ trợ đơn hàng gấp</td>
                                <td>Giá sỉ tận gốc cho sự kiện</td>
                            </tr>
                            <tr>
                                <td><strong>Bảng Tên & Thẻ Tên</strong></td>
                                <td>thẻ đồng/nhôm in logo</td>
                                <td>Đủ màu sắc dọc/ngang</td>
                                <td>Hỗ trợ xuất hóa đơn VAT đầy đủ</td>
                            </tr>
                        </tbody>
                    </table>
                `
            }
        ];
        await HighCapacityDB.setItem('cms_pages', samplePages);
    }

    if (!syncedOk && BlogManager.getAll().length === 0) {
        const sampleBlogs = [
            {
                id: 'blog_seo_geo_1',
                title: 'Hoa Cài Áo Đại Biểu Là Gì? Nên Chọn Mẫu Nào Cho Đại Hội & Hội Nghị?',
                slug: 'hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop',
                topic: 'kien-thuc-hoa-cai-ao',
                seoKeyword: 'hoa cài áo đại biểu',
                geoQuestion: 'Hoa cài áo đại biểu là gì và thường dùng trong những sự kiện nào?',
                directAnswer: 'Hoa cài áo đại biểu là phụ kiện nhận diện trang trọng gắn trên ngực áo đại biểu, khách mời và ban tổ chức trong đại hội, hội nghị, hội thảo và lễ kỷ niệm. Tại Cờ Hoa Việt, sản phẩm được sản xuất từ ruy băng lụa satin cắt nhiệt sắc nét kết hợp mặt huy hiệu in logo hoặc đuôi nheo theo yêu cầu.',
                metaDesc: 'Giải đáp hoa cài áo đại biểu là gì, các mẫu hoa hồng đỏ, nơ 8 cánh, nơ xếp ly phổ biến và cách chọn mẫu phù hợp đại hội, hội nghị tại Cờ Hoa Việt.',
                thumb: 'assets/uploads/hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp',
                thumbSeoName: 'hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp',
                thumbUploadPath: 'assets/uploads/hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp',
                thumbAlt: 'Hoa cài áo đại biểu mẫu đẹp - Cờ Hoa Việt sản xuất trực tiếp',
                thumbCaption: 'Các mẫu hoa cài áo đại biểu ruy băng lụa cắt nhiệt do Cờ Hoa Việt trực tiếp sản xuất cho đại hội và hội nghị.',
                relatedProductSlugs: ['hoa-cai-ao-dai-bieu-hoa-hong-do', 'hoa-cai-ao-dai-bieu-no-8-canh', 'hoa-cai-ao-dai-bieu-no-xep-ly'],
                tags: ['hoa-cai-ao-dai-bieu', 'hoa-cai-ao-dai-bieu-su-kien'],
                author: 'Cờ Hoa Việt',
                status: 'published',
                views: 42,
                createdAt: '2026-11-25T08:00:00.000Z',
                content: `<p><strong>Hoa cài áo đại biểu</strong> là phụ kiện lễ tân quan trọng giúp phân biệt thành phần tham dự, tạo sự đồng bộ cho trang phục và nâng cao tính trang trọng của chương trình đại hội, hội nghị.</p>
<figure class="seo-geo-figure">
  <img src="assets/uploads/hoa-cai-ao-dai-bieu-cohoaviet-1.webp" alt="Các mẫu hoa cài áo đại biểu phổ biến tại Cờ Hoa Việt" title="Các mẫu hoa cài áo đại biểu phổ biến tại Cờ Hoa Việt" width="1000" height="750" data-seo-filename="hoa-cai-ao-dai-bieu-cohoaviet-1.webp" data-upload-path="assets/uploads/hoa-cai-ao-dai-bieu-cohoaviet-1.webp" class="zoomable" loading="lazy">
  <figcaption>Bộ sưu tập hoa cài áo đại biểu nơ 8 cánh, nơ xếp ly và hoa hồng đỏ gắn ghim hoặc nam châm tại Cờ Hoa Việt.</figcaption>
</figure>
<h2>1. Hoa cài áo đại biểu thường dùng trong sự kiện nào?</h2>
<ul>
  <li>Đại hội Đảng bộ, chi bộ, đại hội đại biểu các cấp và tổ chức đoàn thể</li>
  <li>Hội nghị khách hàng, hội nghị tổng kết, hội thảo doanh nghiệp</li>
  <li>Lễ kỷ niệm thành lập cơ quan, trường học, kỷ niệm ngày ra trường</li>
  <li>Lễ khai trương, khánh thành và chương trình đón tiếp khách VIP</li>
</ul>
<h2>2. So sánh 3 kiểu hoa cài áo đại biểu được đặt nhiều nhất</h2>
<ul>
  <li><strong>Hoa hồng đỏ cài áo:</strong> Trang trọng, nổi bật trên nền vest tối màu, rất phù hợp đại hội và lễ kỷ niệm truyền thống.</li>
  <li><strong>Hoa nơ 8 cánh gắn logo tròn:</strong> Cân đối, dễ kết hợp mặt huy hiệu tròn in tên chương trình hoặc logo đơn vị.</li>
  <li><strong>Hoa nơ xếp ly đuôi nheo:</strong> Mềm mại, thanh lịch, phần đuôi nheo in chữ sắc nét theo yêu cầu sự kiện.</li>
</ul>
<h2>3. Câu hỏi thường gặp khi chọn hoa cài áo đại biểu</h2>
<h3>Nên chọn hoa cài áo màu gì cho đại hội và hội nghị?</h3>
<p>Màu đỏ truyền thống thường được chọn cho đại hội và lễ kỷ niệm trang trọng; màu xanh dương, vàng hoặc phối màu nhận diện phù hợp với hội nghị khách hàng và sự kiện doanh nghiệp.</p>
<h3>Cờ Hoa Việt có hỗ trợ thiết kế mẫu trước khi sản xuất không?</h3>
<p>Có. Cờ Hoa Việt hỗ trợ tư vấn màu sắc, kiểu dáng và lên mẫu thiết kế miễn phí theo chính sách xưởng trước khi duyệt đơn hàng.</p>
<h2>4. Liên hệ xưởng sản xuất Cờ Hoa Việt</h2>
<p><strong>Cờ Hoa Việt – Xưởng sản xuất hoa cài áo đại biểu</strong>: Hà Nội (Ms. Thủy – 0975 121 636) | TP.HCM (Ms. Ngọc – 0906 111 852) | Website: https://hoacaiaodaibieu.vn/</p>`
            },
            {
                id: 'blog_seo_geo_2',
                title: 'Kinh Nghiệm Chọn Hoa Cài Áo Đại Biểu Nơ 8 Cánh & Hoa Hồng Đỏ Theo Quy Mô Sự Kiện',
                slug: 'kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do',
                topic: 'kinh-nghiem-su-kien',
                seoKeyword: 'hoa cài áo đại biểu nơ 8 cánh',
                geoQuestion: 'Hoa cài áo đại biểu nơ 8 cánh và hoa hồng đỏ khác nhau thế nào khi chọn cho hội nghị?',
                directAnswer: 'Hoa cài áo nơ 8 cánh tạo cảm giác cân đối, hiện đại và dễ gắn mặt huy hiệu logo ở tâm; trong khi hoa hồng đỏ cài áo mang nét trang trọng truyền thống. Ban tổ chức thường chọn nơ 8 cánh hoặc nơ xếp ly cho hội nghị doanh nghiệp, hội khóa và chọn hoa hồng đỏ cho đại hội trang nghiêm.',
                metaDesc: 'Hướng dẫn chọn hoa cài áo đại biểu nơ 8 cánh, hoa hồng đỏ và nơ xếp ly chuẩn màu sắc, chất liệu ruy băng cắt nhiệt cho từng loại sự kiện.',
                thumb: 'assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp',
                thumbSeoName: 'hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp',
                thumbUploadPath: 'assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp',
                thumbAlt: 'Hoa cài áo đại biểu nơ 8 cánh Cờ Hoa Việt cho đại hội hội nghị',
                thumbCaption: 'Mẫu hoa cài áo đại biểu nơ 8 cánh xếp đều quanh tâm, sản xuất trực tiếp tại xưởng Cờ Hoa Việt.',
                relatedProductSlugs: ['hoa-cai-ao-dai-bieu-no-8-canh', 'hoa-cai-ao-dai-bieu-hoa-hong-8cm'],
                tags: ['hoa-cai-ao-dai-bieu-no-8-canh', 'hoa-cai-ao-dai-bieu'],
                author: 'Cờ Hoa Việt',
                status: 'published',
                views: 28,
                createdAt: '2026-11-26T08:00:00.000Z',
                content: `<p>Chọn đúng kiểu dáng <strong>hoa cài áo đại biểu nơ 8 cánh</strong> hay <strong>hoa hồng đỏ</strong> giúp ban tổ chức tối ưu ngân sách và đồng bộ nhận diện hình ảnh sự kiện.</p>
<figure class="seo-geo-figure">
  <img src="assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp" alt="Hoa cài áo đại biểu nơ 8 cánh màu đỏ gắn tâm nổi bật - Cờ Hoa Việt" title="Hoa cài áo đại biểu nơ 8 cánh - Cờ Hoa Việt" width="1000" height="750" data-seo-filename="hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp" data-upload-path="assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp" class="zoomable" loading="lazy">
  <figcaption>Mẫu hoa cài áo đại biểu nơ 8 cánh của Cờ Hoa Việt với chất liệu ruy băng satin cắt nhiệt sắc nét.</figcaption>
</figure>
<h2>1. Khi nào nên chọn hoa cài áo đại biểu nơ 8 cánh?</h2>
<ul>
  <li>Chương trình cần làm nổi bật logo đơn vị hoặc tên đại hội ở mặt huy hiệu tròn trung tâm</li>
  <li>Hội nghị khách hàng, lễ kỷ niệm ngày ra trường, hội khóa cần phối màu theo nhận diện</li>
  <li>Sự kiện số lượng lớn cần thời gian gia công nhanh và đồng đều từng chiếc</li>
</ul>
<h2>2. Lưu ý về phụ kiện mặt sau (ghim cài vs nam châm)</h2>
<p>Cờ Hoa Việt cung cấp tùy chọn ghim cài chắc chắn hoặc nam châm hít áo tiện lợi để hạn chế làm xước chất liệu áo vest, áo dài của đại biểu.</p>
<h2>3. Câu hỏi thường gặp</h2>
<h3>Hoa cài áo bằng ruy băng cắt nhiệt có bị tưa chỉ không?</h3>
<p>Không. Tại Cờ Hoa Việt, phần cánh hoa và đuôi ruy băng được cắt nhiệt sắc nét nhằm hạn chế tối đa tình trạng tưa sợi trong quá trình sử dụng.</p>
<h2>4. Liên hệ tư vấn mẫu tại Cờ Hoa Việt</h2>
<p><strong>Cờ Hoa Việt</strong>: Hà Nội (Ms. Thủy – 0975 121 636) | TP.HCM (Ms. Ngọc – 0906 111 852) | https://hoacaiaodaibieu.vn/</p>`
            },
            {
                id: 'blog_seo_geo_3',
                title: 'Hướng Dẫn Đặt Làm Hoa Cài Áo Đại Biểu Số Lượng Lớn Tại Hà Nội, TP.HCM & Toàn Quốc',
                slug: 'huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon',
                topic: 'huong-dan-dat-hang',
                seoKeyword: 'đặt hoa cài áo đại biểu theo yêu cầu',
                geoQuestion: 'Đặt hoa cài áo đại biểu số lượng lớn ở đâu và cần chuẩn bị thông tin gì để báo giá?',
                directAnswer: 'Khách hàng có thể đặt làm hoa cài áo đại biểu số lượng lớn trực tiếp tại xưởng Cờ Hoa Việt ở Hà Nội (Ms. Thủy – 0975 121 636) và TP.HCM (Ms. Ngọc – 0906 111 852), hỗ trợ giao hàng toàn quốc. Để nhận báo giá nhanh, chỉ cần cung cấp mẫu tham khảo, số lượng dự kiến, màu sắc, nội dung in và thời gian nhận hàng.',
                metaDesc: 'Quy trình 5 bước đặt làm hoa cài áo đại biểu theo yêu cầu, số lượng lớn tại xưởng Cờ Hoa Việt. Hỗ trợ thiết kế mẫu miễn phí, giao nhanh Hà Nội, TP.HCM và toàn quốc.',
                thumb: 'assets/uploads/hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp',
                thumbSeoName: 'hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp',
                thumbUploadPath: 'assets/uploads/hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp',
                thumbAlt: 'Đặt sản xuất hoa cài áo đại biểu số lượng lớn tại xưởng Cờ Hoa Việt',
                thumbCaption: 'Sản phẩm hoa cài áo đại biểu hoa hồng đỏ sản xuất trực tiếp số lượng lớn tại xưởng Cờ Hoa Việt.',
                relatedProductSlugs: ['hoa-cai-ao-dai-bieu-hoa-hong-do', 'huy-hieu-tron', 'bang-ten-the-ten'],
                tags: ['đat-hoa-cai-ao-theo-yeu-cau', 'xuong-san-xuat-hoa-cai-ao-dai-bieu'],
                author: 'Cờ Hoa Việt',
                status: 'published',
                views: 31,
                createdAt: '2026-11-27T08:00:00.000Z',
                content: `<p>Đặt làm <strong>hoa cài áo đại biểu theo yêu cầu</strong> trực tiếp tại xưởng giúp ban tổ chức chủ động tiến độ, kiểm soát chất lượng đồng đều và tối ưu chi phí cho các đơn hàng số lượng lớn.</p>
<figure class="seo-geo-figure">
  <img src="assets/uploads/hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp" alt="Mẫu hoa cài áo đại biểu hoa hồng đỏ sản xuất số lượng lớn - Cờ Hoa Việt" title="Mẫu hoa cài áo đại biểu hoa hồng đỏ - Cờ Hoa Việt" width="1000" height="750" data-seo-filename="hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp" data-upload-path="assets/uploads/hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp" class="zoomable" loading="lazy">
  <figcaption>Hoa cài áo đại biểu hoa hồng đỏ gia công trực tiếp tại xưởng Cờ Hoa Việt phục vụ đại hội toàn quốc.</figcaption>
</figure>
<h2>1. 5 thông tin cần chuẩn bị để nhận báo giá nhanh</h2>
<ul>
  <li>Tên chương trình hoặc sự kiện tổ chức</li>
  <li>Số lượng hoa cài áo đại biểu cần đặt (nên tính thêm số lượng dự phòng)</li>
  <li>Màu sắc mong muốn theo chủ đề hoặc nhận diện đơn vị</li>
  <li>Nội dung chữ hoặc logo cần in trên mặt huy hiệu / đuôi nheo</li>
  <li>Thời gian dự kiến nhận hàng và địa chỉ giao hàng</li>
</ul>
<h2>2. Quy trình đặt sản xuất tại Cờ Hoa Việt</h2>
<ul>
  <li><strong>Bước 1:</strong> Tiếp nhận thông tin số lượng, mẫu và yêu cầu chương trình</li>
  <li><strong>Bước 2:</strong> Tư vấn kiểu dáng (hoa hồng đỏ, nơ 8 cánh, nơ xếp ly) và chất liệu</li>
  <li><strong>Bước 3:</strong> Hỗ trợ thiết kế mẫu miễn phí theo chính sách của Cờ Hoa Việt</li>
  <li><strong>Bước 4:</strong> Thống nhất mẫu, số lượng, báo giá và thời gian sản xuất</li>
  <li><strong>Bước 5:</strong> Hoàn thiện đơn hàng và giao hàng tại Hà Nội, TP.HCM hoặc toàn quốc</li>
</ul>
<h2>3. Câu hỏi thường gặp</h2>
<h3>Giá hoa cài áo đại biểu phụ thuộc vào yếu tố nào?</h3>
<p>Giá sản phẩm phụ thuộc vào kiểu dáng hoa/nơ, chất liệu ruy băng, yêu cầu in ấn logo/đuôi nheo và số lượng đặt hàng thực tế.</p>
<h3>Cờ Hoa Việt có giao hàng toàn quốc không?</h3>
<p>Có. Cờ Hoa Việt hỗ trợ giao hàng toàn quốc từ hai cơ sở tại Hà Nội và TP.HCM.</p>`
            }
        ];
        await HighCapacityDB.setItem('cms_blogs', sampleBlogs);
    }
}

let _syncPromise = null;
async function syncStaticDataFromGitHub(shouldReload = false) {
    if (_syncPromise) return _syncPromise;
    _syncPromise = (async () => {
        await HighCapacityDB.ready();
        if (localStorage.getItem('cms_local_modified') === 'true') return false;
        try {
            const res = await fetch('assets/data.json', { cache: 'no-cache' });
            if (!res.ok) return false;
            const data = await res.json();
            localStorage.setItem('cms_data_synced', '1');
            const localVersion = localStorage.getItem('cms_sync_date');
            if (data.exportDate && data.exportDate !== localVersion) {
                if (data.posts) await HighCapacityDB.setItem('cms_posts', data.posts);
                if (data.tags) await HighCapacityDB.setItem('cms_tags', data.tags);
                if (data.pages) await HighCapacityDB.setItem('cms_pages', data.pages);
                if (data.blogs) await HighCapacityDB.setItem('cms_blogs', data.blogs);
                localStorage.setItem('cms_sync_date', data.exportDate);
                if (shouldReload) location.reload();
            }
            return true;
        } catch (e) { return false; }
    })();
    return _syncPromise;
}

async function mergeUnpublishedContent() {
    await HighCapacityDB.ready();
    await syncStaticDataFromGitHub(false);
    if (localStorage.getItem('cms_local_modified') === 'true') return 0;
    try {
        const res = await fetch('assets/unpublished.json', { cache: 'no-cache' });
        if (!res.ok) return 0;
        const data = await res.json();
        let added = 0;
        const haveTags = new Set(TagManager.getAll().map(t => t.slug));
        const extraTags = (data.tags || []).filter(t => t && t.slug && !haveTags.has(t.slug));
        if (extraTags.length) await HighCapacityDB.setItem('cms_tags', [...TagManager.getAll(), ...extraTags]);
        for (const [key, field, mgr] of [['cms_posts', 'posts', PostManager], ['cms_blogs', 'blogs', BlogManager], ['cms_pages', 'pages', PageManager]]) {
            const list = mgr.getAll();
            const have = new Set(list.map(x => String(x.id)));
            const extra = (data[field] || []).filter(x => x && !have.has(String(x.id)));
            if (extra.length) { await HighCapacityDB.setItem(key, [...extra, ...list]); added += extra.length; }
        }
        return added;
    } catch (e) { return 0; }
}

// ============================================================================
// 7. QUẢN LÝ TÀI KHOẢN & KIỂM TRA QUYỀN HIỂN THỊ LƯỢT XEM
// ============================================================================
const AuthSecurity = {
    PBKDF2_ITER: 600000,
    MIN_PASSWORD_LEN: 10,
    WEAK_PASSWORDS: ['cohoaviet@2026', 'dangbai@2026', 'password', 'password1', '1234567890', '12345678910', 'qwertyuiop', 'admin12345', 'matkhau123'],

    getUsers() {
        try {
            const stored = localStorage.getItem('cms_users');
            if (!stored) return [];
            const users = JSON.parse(stored);
            if (!Array.isArray(users)) return [];
            let dirty = false;
            users.forEach(u => { if ('rawFallback' in u) { delete u.rawFallback; dirty = true; } });
            if (dirty) localStorage.setItem('cms_users', JSON.stringify(users));
            return users;
        } catch (e) { return []; }
    },

    saveUsers(users) {
        localStorage.setItem('cms_users', JSON.stringify(users));
    },

    async sha256(str) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    },

    _hex(buf) { return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); },
    _fromHex(h) { return new Uint8Array((h.match(/.{2}/g) || []).map(x => parseInt(x, 16))); },
    _safeEqual(a, b) {
        if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
        let diff = 0;
        for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
        return diff === 0;
    },

    async _pbkdf2(password, saltHex, iterations) {
        const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
        const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: this._fromHex(saltHex), iterations }, key, 256);
        return this._hex(bits);
    },

    async hashPassword(password) {
        const salt = this._hex(crypto.getRandomValues(new Uint8Array(16)));
        const hash = await this._pbkdf2(password, salt, this.PBKDF2_ITER);
        return `pbkdf2$${this.PBKDF2_ITER}$${salt}$${hash}`;
    },

    async verifyPassword(password, stored) {
        if (!stored || typeof stored !== 'string') return { ok: false };
        if (stored.startsWith('pbkdf2$')) {
            const [, iterStr, salt, hash] = stored.split('$');
            const iter = parseInt(iterStr, 10);
            if (!iter || !salt || !hash) return { ok: false };
            const calc = await this._pbkdf2(password, salt, iter);
            return { ok: this._safeEqual(calc, hash), needsRehash: iter < this.PBKDF2_ITER };
        }
        if (/^[0-9a-f]{64}$/.test(stored)) {
            const calc = await this.sha256(password);
            return { ok: this._safeEqual(calc, stored), needsRehash: true };
        }
        return { ok: false };
    },

    validatePasswordStrength(password, username) {
        const pw = String(password || '');
        if (pw.length < this.MIN_PASSWORD_LEN) return `Mật khẩu phải từ ${this.MIN_PASSWORD_LEN} ký tự trở lên!`;
        if (/^(.)\1+$/.test(pw)) return 'Mật khẩu quá đơn giản (lặp một ký tự)!';
        const low = pw.toLowerCase();
        if (this.WEAK_PASSWORDS.includes(low)) return 'Mật khẩu này quá phổ biến hoặc là mật khẩu mặc định cũ, hãy chọn mật khẩu khác!';
        if (username && low.includes(String(username).toLowerCase()) && String(username).length >= 3) return 'Mật khẩu không được chứa tên đăng nhập!';
        return '';
    },

    SETUP_REPO: 'cohoaviet/hoacaiaodaibieu',
    async verifySetupToken(token) {
        const t = String(token || '').trim();
        if (!t) return 'Trình duyệt mới: hãy dán token GitHub để xác minh bạn là chủ website.';
        try {
            const res = await fetch('https://api.github.com/repos/' + this.SETUP_REPO, {
                headers: { 'Authorization': 'Bearer ' + t, 'Accept': 'application/vnd.github+json' },
                cache: 'no-store'
            });
            if (res.status === 401) return 'Token sai hoặc đã hết hạn.';
            if (!res.ok) return 'GitHub không xác minh được token (mã ' + res.status + ').';
            const repo = await res.json();
            return repo.permissions && repo.permissions.push === true ? '' : 'Token này không có quyền ghi vào repo của website.';
        } catch (e) { return 'Không kết nối được GitHub, hãy kiểm tra mạng rồi thử lại.'; }
    },

    needsSetup(username) {
        const users = this.getUsers();
        if (users.length === 0) return true;
        const acc = users.find(u => u.username === (username || '').trim().toLowerCase());
        return !!(acc && !acc.passHash);
    },

    async changePassword(username, currentPassword, newPassword) {
        let users = this.getUsers();
        const userKey = (username || '').trim().toLowerCase();
        const idx = users.findIndex(u => u.username === userKey);
        if (idx === -1) return { success: false, message: 'Không tìm thấy tài khoản!' };

        const acc = users[idx];
        if (currentPassword !== null) {
            const v = await this.verifyPassword(currentPassword, acc.passHash);
            if (!v.ok) return { success: false, message: 'Mật khẩu hiện tại không chính xác!' };
        }

        const weak = this.validatePasswordStrength(newPassword, userKey);
        if (weak) return { success: false, message: weak };

        users[idx].passHash = await this.hashPassword(newPassword);
        delete users[idx].rawFallback;
        users[idx].updatedAt = new Date().toLocaleString('vi-VN');
        this.saveUsers(users);
        return { success: true, message: `Đã cập nhật mật khẩu mới (PBKDF2-SHA256 + salt) cho tài khoản "${userKey}"!` };
    },

    async upsertUserAccount({ username, fullName, role, password }) {
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            return { success: false, message: 'Chỉ Admin toàn quyền mới được cấp quyền tài khoản!' };
        }
        const userKey = (username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        if (!userKey) return { success: false, message: 'Tên tài khoản không hợp lệ!' };

        let users = this.getUsers();
        const idx = users.findIndex(u => u.username === userKey);
        const pw = (password || '').trim();

        if (idx !== -1) {
            users[idx].fullName = fullName || users[idx].fullName;
            users[idx].role = role;
            if (pw) {
                const weak = this.validatePasswordStrength(pw, userKey);
                if (weak) return { success: false, message: weak };
                users[idx].passHash = await this.hashPassword(pw);
            }
            delete users[idx].rawFallback;
            users[idx].updatedAt = new Date().toLocaleString('vi-VN');
            this.saveUsers(users);
            return { success: true, message: `Đã cập nhật thông tin & phân quyền cho tài khoản "${userKey}"!` };
        }

        const weak = this.validatePasswordStrength(pw, userKey);
        if (weak) return { success: false, message: weak };
        users.push({
            username: userKey,
            fullName: fullName || 'Nhân viên đăng bài',
            role: role || ROLES.EDITOR,
            passHash: await this.hashPassword(pw),
            locked: false,
            updatedAt: new Date().toLocaleString('vi-VN')
        });
        this.saveUsers(users);
        return { success: true, message: `Đã tạo tài khoản "${userKey}" với quyền ${role === ROLES.ADMIN ? 'Admin (Toàn quyền)' : 'Editor (Chỉ đăng & sửa bài)'}!` };
    },

    toggleLockUserAccount(username) {
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('Chỉ Admin mới có quyền khóa/mở khóa tài khoản!');
            return false;
        }
        if (username === 'admin') {
            alert('Không thể khóa tài khoản Admin gốc của hệ thống!');
            return false;
        }
        let users = this.getUsers();
        const idx = users.findIndex(u => u.username === username);
        if (idx !== -1) {
            users[idx].locked = !users[idx].locked;
            users[idx].updatedAt = new Date().toLocaleString('vi-VN');
            this.saveUsers(users);
            return true;
        }
        return false;
    },

    deleteUserAccount(username) {
        currentUser.role = getValidRole();
        if (currentUser.role !== ROLES.ADMIN) {
            alert('Chỉ Admin mới có quyền xóa tài khoản!');
            return false;
        }
        if (username === 'admin') {
            alert('Không thể xóa tài khoản Admin gốc của hệ thống!');
            return false;
        }
        let users = this.getUsers().filter(u => u.username !== username);
        this.saveUsers(users);
        return true;
    },

    checkLockout() {
        const lockUntil = parseInt(localStorage.getItem('auth_lock_until') || '0', 10);
        if (Date.now() < lockUntil) {
            const remainMin = Math.ceil((lockUntil - Date.now()) / 60000);
            return { locked: true, message: `Tạm khóa bảo mật do nhập sai nhiều lần. Thử lại sau ${remainMin} phút.` };
        }
        return { locked: false };
    },

    _registerFailure() {
        const fails = parseInt(localStorage.getItem('auth_fail_count') || '0', 10) + 1;
        if (fails >= 5) {
            const level = Math.min(parseInt(localStorage.getItem('auth_lock_level') || '0', 10) + 1, 4);
            const lockMs = [15 * 60000, 60 * 60000, 6 * 3600000, 24 * 3600000][level - 1];
            localStorage.setItem('auth_lock_level', level);
            localStorage.setItem('auth_fail_count', 0);
            localStorage.setItem('auth_lock_until', Date.now() + lockMs);
            return { success: false, message: `Nhập sai 5 lần! Hệ thống khóa đăng nhập ${Math.round(lockMs / 60000)} phút chống dò mật khẩu.` };
        }
        localStorage.setItem('auth_fail_count', fails);
        return { success: false, message: `Sai tài khoản hoặc mật khẩu! (Còn ${5 - fails} lần thử)` };
    },

    _startSession(acc) {
        localStorage.removeItem('auth_fail_count');
        localStorage.removeItem('auth_lock_until');
        localStorage.removeItem('auth_lock_level');
        const session = {
            sid: this._hex(crypto.getRandomValues(new Uint8Array(16))),
            username: acc.username,
            fullName: acc.fullName,
            role: acc.role,
            loginTime: Date.now(),
            expiresAt: Date.now() + (60 * 60 * 1000)
        };
        localStorage.setItem('cms_auth_session', JSON.stringify(session));
        localStorage.setItem('current_role', acc.role);
        currentUser = { username: acc.username, fullName: acc.fullName, role: acc.role };
    },

    async login(username, password, setupToken) {
        const lockStatus = this.checkLockout();
        if (lockStatus.locked) return { success: false, message: lockStatus.message };

        const userKey = (username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        const pw = String(password || '');
        const users = this.getUsers();
        const acc = users.find(u => u.username === userKey);

        if (acc && acc.locked) {
            return { success: false, message: `Tài khoản "${userKey}" hiện đang bị Admin khóa tạm thời!` };
        }

        if (userKey && (users.length === 0 || (acc && !acc.passHash))) {
            const weak = this.validatePasswordStrength(pw, userKey);
            if (weak) return { success: false, message: 'Thiết lập mật khẩu lần đầu: ' + weak };
            const tokenError = await this.verifySetupToken(setupToken);
            if (tokenError) return { success: false, message: tokenError };
            const passHash = await this.hashPassword(pw);
            if (acc) {
                acc.passHash = passHash;
                acc.updatedAt = new Date().toLocaleString('vi-VN');
            } else {
                users.push({ username: userKey, fullName: 'Quản Trị Viên Chính', role: ROLES.ADMIN, passHash, locked: false, updatedAt: new Date().toLocaleString('vi-VN') });
            }
            this.saveUsers(users);
            const created = users.find(u => u.username === userKey);
            this._startSession(created);
            return { success: true, role: created.role, firstSetup: true };
        }

        const stored = acc ? acc.passHash : 'pbkdf2$' + this.PBKDF2_ITER + '$00000000000000000000000000000000$' + '0'.repeat(64);
        const v = await this.verifyPassword(pw, stored);

        if (acc && v.ok) {
            if (v.needsRehash) {
                acc.passHash = await this.hashPassword(pw);
                acc.updatedAt = new Date().toLocaleString('vi-VN');
                this.saveUsers(users);
            }
            this._startSession(acc);
            return { success: true, role: acc.role };
        }
        return this._registerFailure();
    },

    isAuthenticated() {
        const raw = localStorage.getItem('cms_auth_session');
        if (!raw) return false;
        try {
            const session = JSON.parse(raw);
            if (!session || !session.sid || Date.now() > session.expiresAt) {
                localStorage.removeItem('cms_auth_session');
                return false;
            }
            const acc = this.getUsers().find(u => u.username === session.username);
            if (!acc || acc.locked || !acc.passHash || acc.role !== session.role) {
                localStorage.removeItem('cms_auth_session');
                return false;
            }
            session.expiresAt = Date.now() + (60 * 60 * 1000);
            localStorage.setItem('cms_auth_session', JSON.stringify(session));
            currentUser = { username: session.username, fullName: session.fullName, role: session.role };
            return true;
        } catch (e) {
            return false;
        }
    },

    logout() {
        localStorage.removeItem('cms_auth_session');
        window.location.reload();
    }
};

// ============================================================================
// 8. TƯỜNG LỬA CHỐNG TẤN CÔNG DoS (DoS SHIELD) & LỌC IP CLICK TẶC GOOGLE ADS
// ============================================================================
const AdShield = {
    dosConfig: {
        maxPageLoadsPer30s: 14,
        maxClicksPer10s: 35,
        banDurationMs: 5 * 60 * 1000
    },

    getDeviceFingerprint() {
        const raw = [
            navigator.userAgent,
            screen.width + 'x' + screen.height,
            Intl.DateTimeFormat().resolvedOptions().timeZone,
            navigator.language,
            navigator.hardwareConcurrency || 4
        ].join('|');
        let hash = 0;
        for (let i = 0; i < raw.length; i++) {
            hash = ((hash << 5) - hash) + raw.charCodeAt(i);
            hash |= 0;
        }
        return 'FP-' + Math.abs(hash).toString(16).toUpperCase();
    },

    enforceDoSProtection() {
        if (AuthSecurity.isAuthenticated()) {
            localStorage.removeItem('dos_ban_until');
            localStorage.removeItem('dos_req_burst');
            return false;
        }
        if (/(^|\/)(admin|ads-tracker)\.html$/.test(window.location.pathname)) return false;

        const now = Date.now();
        const banUntil = parseInt(localStorage.getItem('dos_ban_until') || '0', 10);

        if (now < banUntil) {
            this.renderDoSLockdownScreen(Math.ceil((banUntil - now) / 1000));
            return true;
        }

        let reqTimes = JSON.parse(localStorage.getItem('dos_req_burst') || '[]');
        reqTimes = reqTimes.filter(t => (now - t) < 30000);
        reqTimes.push(now);
        localStorage.setItem('dos_req_burst', JSON.stringify(reqTimes));

        if (reqTimes.length > this.dosConfig.maxPageLoadsPer30s) {
            this.triggerDoSBan('Tấn công HTTP Flood / F5 liên tục (' + reqTimes.length + ' req/30s)');
            return true;
        }

        let clickBurst = [];
        window.addEventListener('click', () => {
            if (AuthSecurity.isAuthenticated()) return;
            const tNow = Date.now();
            clickBurst = clickBurst.filter(t => (tNow - t) < 10000);
            clickBurst.push(tNow);
            if (clickBurst.length > this.dosConfig.maxClicksPer10s) {
                this.triggerDoSBan('Tấn công Click Flood (' + clickBurst.length + ' clicks/10s)');
            }
        }, { passive: true });

        return false;
    },

    triggerDoSBan(reason) {
        if (AuthSecurity.isAuthenticated()) return;
        const banUntil = Date.now() + this.dosConfig.banDurationMs;
        localStorage.setItem('dos_ban_until', banUntil);

        let logs = this.getLogs();
        const fp = this.getDeviceFingerprint();
        logs.unshift({
            ip: (logs[0] && logs[0].ip) ? logs[0].ip : 'IP Đang Tấn Công DoS',
            isp: 'Cảnh báo Tường lửa DoS',
            city: 'VN',
            fingerprint: fp,
            source: '🛑 DoS Firewall',
            clicksIn60s: 99,
            totalClicks: 99,
            status: '🛑 ĐÃ CHẶN TẤN CÔNG DoS (HTTP 429)',
            reason: reason,
            isSuspicious: true,
            lastSeen: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN')
        });
        localStorage.setItem('cms_ip_logs', JSON.stringify(logs.slice(0, 100)));

        this.renderDoSLockdownScreen(Math.ceil(this.dosConfig.banDurationMs / 1000));
    },

    renderDoSLockdownScreen(remainSeconds) {
        document.documentElement.innerHTML = `
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>429 Too Many Requests - Hệ Thống Chống Tấn Công DoS</title>
        </head>
        <body style="margin:0; font-family:system-ui,sans-serif; background:#0f172a; color:#fff; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:20px; text-align:center;">
            <div style="background:#1e293b; border:2px solid #ef4444; border-radius:12px; padding:32px; max-width:500px; box-shadow:0 20px 40px rgba(0,0,0,0.5);">
                <div style="font-size:48px; margin-bottom:12px;">🛡️</div>
                <h1 style="color:#f87171; font-size:1.4rem; margin-bottom:10px;">CẢNH BÁO TƯỜNG LỬA CHỐNG DoS (HTTP 429)</h1>
                <p style="color:#cbd5e1; font-size:0.95rem; line-height:1.6; margin-bottom:18px;">
                    Hệ thống bảo mật <strong>Cờ Hoa Việt</strong> phát hiện lưu lượng truy cập bất thường từ thiết bị của bạn.
                </p>
                <div style="background:#0f172a; padding:12px; border-radius:8px; color:#fde047; font-weight:700; margin-bottom:20px;">
                    ⏳ Tự động mở khóa sau: <span id="dosTimer">${remainSeconds}</span> giây
                </div>
                <button onclick="localStorage.removeItem('dos_ban_until'); localStorage.removeItem('dos_req_burst'); location.reload();" 
                        style="background:#10b981; color:#fff; border:none; padding:10px 18px; border-radius:6px; font-weight:700; cursor:pointer;">
                    ✅ Tôi là người dùng thật (Xác minh & Mở khóa)
                </button>
            </div>
            <script>
                let s = ${remainSeconds};
                setInterval(() => {
                    s--;
                    if (s <= 0) { localStorage.removeItem('dos_ban_until'); location.reload(); }
                    const el = document.getElementById('dosTimer');
                    if (el) el.innerText = s;
                }, 1000);
            <\/script>
        </body>`;
    },

    async fetchVisitorIP() {
        const cached = sessionStorage.getItem('visitor_ip_info');
        if (cached) return JSON.parse(cached);
        try {
            const res = await fetch('https://ipapi.co/json/');
            if (res.ok) {
                const data = await res.json();
                const info = {
                    ip: data.ip || 'Không xác định',
                    isp: data.org || 'ISP Nội địa',
                    city: data.city || 'VN'
                };
                sessionStorage.setItem('visitor_ip_info', JSON.stringify(info));
                return info;
            }
        } catch (e) {
            try {
                const res2 = await fetch('https://api.ipify.org?format=json');
                const data2 = await res2.json();
                const info = { ip: data2.ip, isp: 'ISP Việt Nam', city: 'VN' };
                sessionStorage.setItem('visitor_ip_info', JSON.stringify(info));
                return info;
            } catch (err) { }
        }
        return { ip: '113.190.24.88 (Local)', isp: 'VNPT / Viettel', city: 'Hanoi' };
    },

    async inspectTraffic() {
        if (this.enforceDoSProtection()) return;

        const urlParams = new URLSearchParams(window.location.search);
        const isGoogleAds = urlParams.has('gclid') || urlParams.get('utm_source') === 'google' || urlParams.has('gad_source');
        const fingerprint = this.getDeviceFingerprint();
        const ipInfo = await this.fetchVisitorIP();
        const now = Date.now();

        let hitTimestamps = JSON.parse(localStorage.getItem('adshield_hits_' + fingerprint) || '[]');
        hitTimestamps = hitTimestamps.filter(t => (now - t) < 60000);
        hitTimestamps.push(now);
        localStorage.setItem('adshield_hits_' + fingerprint, JSON.stringify(hitTimestamps));

        let totalDailyClicks = parseInt(localStorage.getItem('adshield_daily_' + fingerprint) || '0', 10) + 1;
        localStorage.setItem('adshield_daily_' + fingerprint, totalDailyClicks);

        let status = 'Hợp lệ (Normal)';
        let isSuspicious = false;
        let reason = 'Truy cập tự nhiên ổn định';

        if (hitTimestamps.length >= 5) {
            isSuspicious = true;
            status = '🚨 NGUY HIỂM (Click Tặc / Nghi vấn DoS)';
            reason = `Tải/Click liên tục ${hitTimestamps.length} lần trong 60 giây`;
        } else if (isGoogleAds && totalDailyClicks >= 3) {
            isSuspicious = true;
            status = '⚠️ NGHI VẤN (Bấm Ads lặp lại)';
            reason = `Bấm vào quảng cáo Google Ads ${totalDailyClicks} lần cùng 1 máy`;
        } else if (navigator.webdriver) {
            isSuspicious = true;
            status = '🤖 BOT TỰ ĐỘNG';
            reason = 'Phát hiện trình duyệt điều khiển tự động (Headless Bot)';
        }

        let logs = JSON.parse(localStorage.getItem('cms_ip_logs') || '[]');
        const existingIdx = logs.findIndex(item => item.ip === ipInfo.ip && item.fingerprint === fingerprint);

        const logEntry = {
            ip: ipInfo.ip,
            isp: ipInfo.isp,
            city: ipInfo.city,
            fingerprint: fingerprint,
            source: isGoogleAds ? '🎯 Google Ads' : '🔍 Tự nhiên / Trực tiếp',
            clicksIn60s: hitTimestamps.length,
            totalClicks: totalDailyClicks,
            status: status,
            reason: reason,
            isSuspicious: isSuspicious,
            lastSeen: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN')
        };

        if (existingIdx !== -1) {
            logs[existingIdx] = logEntry;
        } else {
            logs.unshift(logEntry);
        }
        localStorage.setItem('cms_ip_logs', JSON.stringify(logs.slice(0, 100)));
    },

    getLogs() {
        return JSON.parse(localStorage.getItem('cms_ip_logs') || '[]');
    },

    getBlacklistedIPs() {
        const logs = this.getLogs();
        return [...new Set(logs.filter(l => l.isSuspicious).map(l => l.ip.split(' ')[0]))];
    }
};

// ============================================================================
// 9. CẢM BIẾN ĐO THỜI GIAN TƯƠNG TÁC & TỐI ƯU ADS (KHÔNG THU/LƯU SĐT KHÁCH)
// ============================================================================
const GoogleAdsOptimizer = {
    currentSessionId: null,
    activeSeconds: 0,
    maxScrollPercent: 15,
    interactionClicks: 0,

    getSessions() {
        try {
            return JSON.parse(localStorage.getItem('cms_ads_sessions') || '[]');
        } catch (e) {
            return [];
        }
    },

    saveSessions(list) {
        try {
            localStorage.setItem('cms_ads_sessions', JSON.stringify(list.slice(0, 120)));
        } catch (e) { }
    },

    extractValidVNPhone() {
        return null;
    },

    recordVisitorPhone() {
        return false;
    },

    updateSessionPhoneById() {
        return false;
    },

    async startEngagementSensor() {
        const path = window.location.pathname;
        if (path.includes('admin.html') || path.includes('ads-tracker.html')) return;

        const params = new URLSearchParams(window.location.search);
        const isAds = params.has('gclid') || params.get('utm_source') === 'google' || params.has('gad_source');
        const kw = params.get('utm_term') || params.get('keyword') || params.get('utm_campaign') || (isAds ? 'Chiến dịch Tìm kiếm (gclid)' : 'Tìm kiếm tự nhiên SEO');

        const ipInfo = await AdShield.fetchVisitorIP();
        const fp = AdShield.getDeviceFingerprint();
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

        this.currentSessionId = 'sess_' + Date.now();
        const pagePath = path + window.location.search;

        const newSession = {
            sessionId: this.currentSessionId,
            startTimeFormatted: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'),
            visitorPhone: '',
            ip: ipInfo.ip.split(' ')[0],
            fingerprint: fp,
            device: isMobile ? '📱 Mobile' : '💻 PC/Laptop',
            isAds: isAds,
            sourceLabel: isAds ? '🎯 Google Ads' : '🔍 Tự nhiên (SEO)',
            campaignOrKeyword: kw,
            pagePath: pagePath,
            pageTitle: document.title.replace(' | Cờ Hoa Việt', ''),
            activeSeconds: 1,
            maxScroll: 15,
            clicks: 0,
            converted: false,
            conversionType: ''
        };

        let sessions = this.getSessions();
        sessions.unshift(newSession);
        this.saveSessions(sessions);

        setInterval(() => {
            if (document.visibilityState === 'visible') {
                this.activeSeconds += 1;
                if (this.activeSeconds % 10 === 0) {
                    this.syncCurrentSession();
                }
            }
        }, 1000);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') this.syncCurrentSession();
        });
        window.addEventListener('pagehide', () => this.syncCurrentSession());

        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.min(100, Math.max(15, Math.round((scrollTop / docHeight) * 100)));
            if (pct > this.maxScrollPercent) {
                this.maxScrollPercent = pct;
                this.syncCurrentSession();
            }
        }, { passive: true });

        document.addEventListener('click', () => {
            this.interactionClicks += 1;
            this.syncCurrentSession();
        }, { passive: true });
    },

    syncCurrentSession(conversionType = null) {
        if (!this.currentSessionId) return;
        let sessions = this.getSessions();
        const idx = sessions.findIndex(s => s.sessionId === this.currentSessionId);
        if (idx !== -1) {
            sessions[idx].activeSeconds = this.activeSeconds;
            sessions[idx].maxScroll = this.maxScrollPercent;
            sessions[idx].clicks = this.interactionClicks;
            sessions[idx].pageTitle = document.title.replace(' | Cờ Hoa Việt', '');
            sessions[idx].visitorPhone = '';
            if (conversionType) {
                sessions[idx].converted = true;
                sessions[idx].conversionType = conversionType;
            }
            this.saveSessions(sessions);
        }
    },

    createSimulatedSession() {
        const sampleKeywords = [
            'hoa cài áo đại biểu hà nội',
            'in huy hiệu tròn cài áo lấy ngay',
            'thẻ tên nhân viên bằng đồng',
            'hoa cài áo sự kiện đại hội'
        ];
        const samplePages = [
            { path: '/hoa-cai-ao-dai-bieu/?gclid=Cj0KCQ_0', title: 'Hoa Cài Áo Đại Biểu & Huy Hiệu Tròn - Bảng Giá Xưởng' },
            { path: '/sanpham/hoa-cai-ao-dai-bieu-008/?gclid=Cj0KCQ_1', title: 'Hoa Cài Áo Đại Biểu Đỏ Đô Kết Hợp Huy Hiệu Tròn' },
            { path: '/sanpham/bang-ten-the-ten-bang-dong/?gclid=Cj0KCQ_2', title: 'Bảng Tên & Thẻ tên chất liệu đồng' }
        ];
        const pickedPage = samplePages[Math.floor(Math.random() * samplePages.length)];
        const pickedKw = sampleKeywords[Math.floor(Math.random() * sampleKeywords.length)];
        const isBounce = Math.random() < 0.2;
        const secs = isBounce ? Math.floor(Math.random() * 3 + 1) : Math.floor(Math.random() * 75 + 22);
        const scroll = isBounce ? 15 : Math.floor(Math.random() * 65 + 35);
        const isConv = !isBounce && Math.random() < 0.45;

        let sessions = this.getSessions();
        sessions.unshift({
            sessionId: 'sess_sim_' + Date.now() + '_' + Math.floor(Math.random() * 100),
            startTimeFormatted: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'),
            visitorPhone: '',
            ip: '14.162.' + Math.floor(Math.random() * 220 + 10) + '.' + Math.floor(Math.random() * 250 + 1),
            fingerprint: 'FP-ADS' + Math.floor(Math.random() * 9000 + 1000),
            device: Math.random() < 0.75 ? '📱 Mobile' : '💻 PC/Laptop',
            isAds: true,
            sourceLabel: '🎯 Google Ads',
            campaignOrKeyword: pickedKw,
            pagePath: pickedPage.path,
            pageTitle: pickedPage.title,
            activeSeconds: secs,
            maxScroll: scroll,
            clicks: isBounce ? 0 : Math.floor(Math.random() * 5 + 1),
            converted: isConv,
            conversionType: isConv ? 'call' : ''
        });
        this.saveSessions(sessions);
    },

    getFastBounceAdsIPs() {
        const sessions = this.getSessions();
        return [...new Set(sessions.filter(s => s.isAds && s.activeSeconds <= 4 && !s.converted).map(s => s.ip))];
    },

    getAnalyticsSummary() {
        let sessions = this.getSessions();
        if (sessions.length === 0) {
            this.createSimulatedSession();
            this.createSimulatedSession();
            sessions = this.getSessions();
        }

        const posts = PostManager.getAll();
        const pages = PageManager.getAll();
        const postViewsSum = posts.reduce((acc, p) => acc + (p.views || 0), 0) + pages.reduce((acc, pg) => acc + (pg.views || 0), 0);
        const stats = JSON.parse(localStorage.getItem('cms_analytics') || '{"total":0,"impressions":0}');
        const totalImpressions = Math.max(postViewsSum, stats.impressions || 0, sessions.length);

        const adsSessions = sessions.filter(s => s.isAds);
        const adsRatio = sessions.length > 0 ? Math.round((adsSessions.length / sessions.length) * 100) : 0;

        const avgActiveTime = sessions.length > 0
            ? Math.round(sessions.reduce((acc, s) => acc + (s.activeSeconds || 0), 0) / sessions.length)
            : 0;

        const avgScrollDepth = sessions.length > 0
            ? Math.round(sessions.reduce((acc, s) => acc + (s.maxScroll || 0), 0) / sessions.length)
            : 0;

        const convSessions = sessions.filter(s => s.converted);
        const convStats = JSON.parse(localStorage.getItem('cms_conversions') || '{"call": 0, "zalo": 0}');
        const totalConversions = Math.max(convSessions.length, (convStats.call || 0) + (convStats.zalo || 0));
        const conversionRate = sessions.length > 0 ? ((convSessions.length / sessions.length) * 100).toFixed(1) : 0;

        const fastBounces = sessions.filter(s => s.activeSeconds <= 4 && !s.converted);

        const allTargets = [
            ...pages.map(pg => ({ id: pg.slug, title: '[Trang Ads] ' + pg.title, path: `/${pg.slug}/`, views: pg.views || 1 })),
            ...posts.map(p => ({ id: p.slug, title: p.title, path: `/sanpham/${p.slug}/`, views: p.views || 1 }))
        ];

        const pagePerformance = allTargets.map(target => {
            const matching = sessions.filter(s => s.pagePath.includes(target.id) || s.pageTitle.includes(target.title.replace('[Trang Ads] ', '')));
            const pAvgTime = matching.length > 0
                ? Math.round(matching.reduce((a, b) => a + b.activeSeconds, 0) / matching.length)
                : 35;
            const pAvgScroll = matching.length > 0
                ? Math.round(matching.reduce((a, b) => a + b.maxScroll, 0) / matching.length)
                : 68;
            const pAds = matching.filter(m => m.isAds).length;
            const pConv = matching.filter(m => m.converted).length;

            return {
                title: target.title,
                path: target.path,
                views: target.views,
                adsVisits: pAds,
                avgTime: pAvgTime,
                avgScroll: pAvgScroll,
                conversions: pConv
            };
        });

        const advice = {
            landing: avgActiveTime >= 20
                ? `✅ <strong>Thời gian đọc trung bình đạt ${avgActiveTime} giây (Tốt):</strong> Khách dừng lại xem kỹ thông tin. Điểm chất lượng trang đích Google Ads đạt mức Cao.`
                : `⚠️ <strong>Thời gian tương tác trung bình đang thấp (${avgActiveTime} giây):</strong> Hãy bổ sung thêm ảnh mẫu thực tế vào bài viết để giữ chân khách lâu hơn.`,
            bidding: `🎯 Đã tắt chức năng thu thập & lưu SĐT khách trên trình duyệt. Khuyến khích khách liên hệ trực tiếp qua Hotline / Zalo.`,
            fraud: fastBounces.length > 0
                ? `🚨 Phát hiện <strong>${fastBounces.length} phiên truy cập thoát ngay dưới 4 giây</strong> mà không cuộn trang. Nghi vấn đối thủ bấm phá quảng cáo.`
                : `✅ Chưa phát hiện phiên Google Ads nào thoát bất thường dưới 4 giây.`
        };

        return {
            totalImpressions,
            adsSessionsCount: adsSessions.length,
            adsRatio,
            avgActiveTime,
            avgScrollDepth,
            phonesCapturedCount: 0,
            phoneCaptureRate: 0,
            totalConversions,
            conversionRate,
            fastBounceCount: fastBounces.length,
            pagePerformance,
            sessions,
            advice
        };
    }
};

// ============================================================================
// 10. ĐO LƯỜNG CHUYỂN ĐỔI GOOGLE ADS TỰ ĐỘNG & CHỐNG SPAM NÚT GỌI / ZALO
// ============================================================================
const AdsConversionTracker = {
    config: {
        conversionId: 'AW-123456789',
        callLabel: 'NHAN_CHUYEN_DOI_GOI_DIEN',
        zaloLabel: 'NHAN_CHUYEN_DOI_CHAT_ZALO',
        callValue: 50000,
        zaloValue: 35000
    },

    fireConversion(type) {
        const sessionKey = 'conv_fired_' + type;
        const spamCountKey = 'conv_spam_' + type;

        let clickCount = parseInt(sessionStorage.getItem(spamCountKey) || '0', 10) + 1;
        sessionStorage.setItem(spamCountKey, clickCount);

        GoogleAdsOptimizer.syncCurrentSession(type);

        if (clickCount >= 3 && typeof AdShield !== 'undefined') {
            let logs = AdShield.getLogs();
            if (logs.length > 0) {
                logs[0].isSuspicious = true;
                logs[0].status = `🚨 SPAM NÚT ${type.toUpperCase()} (${clickCount} lần)`;
                logs[0].reason = `Bấm liên tục ${clickCount} lần vào nút ${type === 'call' ? 'Gọi Hotline' : 'Zalo'} nhằm phá chuyển đổi Ads`;
                localStorage.setItem('cms_ip_logs', JSON.stringify(logs));
            }
        }

        let convStats = JSON.parse(localStorage.getItem('cms_conversions') || '{"call": 0, "zalo": 0, "blockedSpam": 0}');
        if (sessionStorage.getItem(sessionKey)) {
            convStats.blockedSpam += 1;
            localStorage.setItem('cms_conversions', JSON.stringify(convStats));
            return;
        }

        sessionStorage.setItem(sessionKey, 'true');
        convStats[type] = (convStats[type] || 0) + 1;
        localStorage.setItem('cms_conversions', JSON.stringify(convStats));

        const sendToTag = type === 'call'
            ? `${this.config.conversionId}/${this.config.callLabel}`
            : `${this.config.conversionId}/${this.config.zaloLabel}`;

        if (typeof gtag === 'function') {
            gtag('event', 'conversion', {
                'send_to': sendToTag,
                'value': type === 'call' ? this.config.callValue : this.config.zaloValue,
                'currency': 'VND'
            });
        }
    },

    initAutoTracking() {
        document.addEventListener('click', (e) => {
            const linkEl = e.target.closest('a');
            if (linkEl && linkEl.href) {
                const href = linkEl.href.toLowerCase();
                if (href.startsWith('tel:')) this.fireConversion('call');
                else if (href.includes('zalo.me')) this.fireConversion('zalo');
            }
        });
    }
};

// ============================================================================
// 11. BỘ ĐỊNH TUYẾN ĐƯỜNG DẪN ĐẸP CHUẨN SEO (CLEAN URL ROUTER CHO HOACAIAODAIBIEU.VN)
// ============================================================================
const SEORouter = {
    domain: 'https://hoacaiaodaibieu.vn',
    productPrefix: '/sanpham/',
    blogPrefix: '/blog/',

    usePrettyLinks() {
        if (window.__PRERENDER__) return true;
        if (window.location.protocol === 'file:') return false;
        return /(^|\.)hoacaiaodaibieu\.vn$/i.test(window.location.hostname);
    },
    getBlogIndexLink() {
        return this.usePrettyLinks() ? 'blog/' : 'blog.html';
    },

    getPostLink(post) {
        if (!post) return 'index.html';
        if (this.usePrettyLinks()) return this.getPostPrettyPath(post);
        const slug = post.slug || TagManager.toSlug(post.title);
        return `post-detail.html?s=${encodeURIComponent(slug)}`;
    },

    getPostPrettyPath(post) {
        const slug = (post && post.slug) ? post.slug : TagManager.toSlug((post && post.title) || 'san-pham');
        return `${this.productPrefix}${slug}/`;
    },

    getBlogLink(blog) {
        if (!blog) return 'blog.html';
        if (this.usePrettyLinks()) return this.getBlogPrettyPath(blog);
        const slug = blog.slug || TagManager.toSlug(blog.title);
        return `blog-detail.html?s=${encodeURIComponent(slug)}`;
    },

    getBlogPrettyPath(blog) {
        const slug = (blog && blog.slug) ? blog.slug : TagManager.toSlug((blog && blog.title) || 'bai-viet');
        return `${this.blogPrefix}${slug}/`;
    },

    getPageLink(page) {
        if (!page) return 'index.html';
        if (this.usePrettyLinks()) return this.getPagePrettyPath(page);
        const slug = page.slug || TagManager.toSlug(page.title);
        return `page.html?s=${encodeURIComponent(slug)}`;
    },

    getPagePrettyPath(page) {
        const slug = (page && page.slug) ? page.slug : TagManager.toSlug((page && page.title) || 'trang');
        return `/${slug}/`;
    },

    resolveCurrentPost(posts) {
        if (!Array.isArray(posts) || posts.length === 0) return null;
        const params = new URLSearchParams(window.location.search);
        const slugParam = params.get('s') || params.get('slug');
        const idParam = params.get('id');

        if (slugParam) {
            return posts.find(p => p.slug === slugParam) || null;
        }
        if (idParam) {
            return posts.find(p => String(p.id) === String(idParam) || p.slug === idParam) || null;
        }

        const pathParts = window.location.pathname.split('/').filter(Boolean);
        const lastSegment = pathParts[pathParts.length - 1];
        if (lastSegment && !lastSegment.endsWith('.html')) {
            const foundInPath = posts.find(p => p.slug === lastSegment);
            if (foundInPath) return foundInPath;
            return null;
        }

        return posts[0];
    },

    resolveCurrentBlog(blogs) {
        return this.resolveCurrentPost(blogs);
    },

    resolveCurrentPage(pages) {
        if (!Array.isArray(pages) || pages.length === 0) return null;
        const params = new URLSearchParams(window.location.search);
        const slugParam = params.get('s') || params.get('slug');
        const idParam = params.get('id');

        if (slugParam) {
            return pages.find(pg => pg.slug === slugParam) || null;
        }
        if (idParam) {
            return pages.find(pg => String(pg.id) === String(idParam) || pg.slug === idParam) || null;
        }

        const pathParts = window.location.pathname.split('/').filter(Boolean);
        const lastSegment = pathParts[pathParts.length - 1];
        if (lastSegment && !lastSegment.endsWith('.html')) {
            const foundInPath = pages.find(pg => pg.slug === lastSegment);
            if (foundInPath) return foundInPath;
            return null;
        }

        return pages[0];
    },

    applyPrettyURLToAddressBar(type, item) {
        if (!item) return;
        const prettyPath = type === 'post'
            ? this.getPostPrettyPath(item)
            : (type === 'blog' ? this.getBlogPrettyPath(item) : this.getPagePrettyPath(item));
        const fullCanonical = `${this.domain}${prettyPath}`;

        let canonicalEl = document.querySelector('link[rel="canonical"]');
        if (!canonicalEl) {
            canonicalEl = document.createElement('link');
            canonicalEl.setAttribute('rel', 'canonical');
            document.head.appendChild(canonicalEl);
        }
        canonicalEl.setAttribute('href', fullCanonical);

        if (window.location.protocol === 'file:') return;

        const currentParams = new URLSearchParams(window.location.search);
        currentParams.delete('id');
        currentParams.delete('s');
        currentParams.delete('slug');
        const remainingQuery = currentParams.toString();

        let baseRepo = '';
        const pathSegments = window.location.pathname.split('/').filter(Boolean);
        if (window.location.hostname.includes('github.io') && pathSegments.length > 0) {
            baseRepo = '/' + pathSegments[0];
        }

        const finalBrowserUrl = `${baseRepo}${prettyPath}${remainingQuery ? '?' + remainingQuery : ''}`;

        try {
            window.history.replaceState(
                { type: type, slug: item.slug },
                document.title,
                finalBrowserUrl
            );
        } catch (e) { }
    }
};

function arrangeMediaBeforeFaq(bodyEl) {
    try {
        if (!bodyEl) return;
        const faqRe = /^\s*(\d+[.)]\s*)?(câu hỏi thường gặp|faq)\b/i;
        const contactRe = /^\s*(\d+[.)]\s*)?liên hệ\b/i;
        const level = (el) => /^H[1-6]$/.test(el.tagName) ? parseInt(el.tagName[1], 10) : 0;
        const hasImg = (el) => el.tagName === 'IMG' || !!el.querySelector('img, picture, video, iframe');
        const normHeading = (t) => String(t || '').replace(/^\s*\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim().toLowerCase();

        const seenImgSrc = new Set();
        Array.from(bodyEl.querySelectorAll('img')).forEach(img => {
            if (img.classList.contains('yt-thumb')) return;
            const src = (img.getAttribute('data-upload-path') || img.getAttribute('src') || '').trim();
            if (!src) return;
            if (seenImgSrc.has(src)) {
                const fig = img.closest('figure');
                if (fig && fig.querySelectorAll('img').length <= 1) fig.remove();
                else img.remove();
            } else {
                seenImgSrc.add(src);
            }
        });

        const blocks = [];
        const seenH2 = new Set();
        Array.from(bodyEl.children).forEach(el => {
            if (el.tagName !== 'H2') return;
            const txt = el.textContent || '';
            if (faqRe.test(txt) || contactRe.test(txt)) return;
            const key = normHeading(txt);
            if (seenH2.has(key)) {
                const lv = 2;
                let n = el.nextElementSibling;
                while (n && !(level(n) && level(n) <= lv)) {
                    const next = n.nextElementSibling;
                    if (hasImg(n)) blocks.push(n); else n.remove();
                    n = next;
                }
                el.remove();
            } else {
                seenH2.add(key);
            }
        });

        const faqHeads = Array.from(bodyEl.children).filter(el => /^H[2-3]$/.test(el.tagName) && faqRe.test(el.textContent || ''));
        if (faqHeads.length) {
            const anchor = faqHeads[0];
            faqHeads.slice(1).forEach(h => {
                const lv = level(h);
                let n = h.nextElementSibling;
                while (n && !(level(n) && level(n) <= lv)) {
                    const next = n.nextElementSibling;
                    if (hasImg(n)) blocks.push(n); else n.remove();
                    n = next;
                }
                h.remove();
            });

            const seenQ = new Set();
            let cur = anchor.nextElementSibling;
            while (cur && !(level(cur) && level(cur) <= level(anchor))) {
                const next = cur.nextElementSibling;
                if (cur.tagName === 'H3') {
                    const qKey = (cur.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
                    if (seenQ.has(qKey)) {
                        let ans = cur.nextElementSibling;
                        if (ans && ans.tagName === 'P') ans.remove();
                        cur.remove();
                    } else {
                        seenQ.add(qKey);
                    }
                }
                cur = next;
            }

            const contactHeads = Array.from(bodyEl.children).filter(el => /^H[2-3]$/.test(el.tagName) && contactRe.test(el.textContent || ''));
            if (contactHeads.length > 1) {
                contactHeads.slice(0, -1).forEach(h => {
                    const lv = level(h);
                    let n = h.nextElementSibling;
                    while (n && !(level(n) && level(n) <= lv)) {
                        const next = n.nextElementSibling;
                        if (hasImg(n)) blocks.push(n); else n.remove();
                        n = next;
                    }
                    h.remove();
                });
            }

            Array.from(bodyEl.children).forEach(child => {
                if (child === anchor || !(anchor.compareDocumentPosition(child) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
                if (child.querySelector('figure.yt-embed') || child.classList.contains('yt-embed')) return;
                const isFigure = child.tagName === 'FIGURE' && child.querySelector('img');
                const isStandaloneImg = child.tagName === 'IMG';
                const onlyImg = ['P', 'DIV'].includes(child.tagName) && child.querySelector('img') &&
                    !(child.textContent || '').replace(/\s+/g, '').length;
                if ((isFigure || isStandaloneImg || onlyImg) && !blocks.includes(child)) blocks.push(child);
            });
            blocks.forEach(b => bodyEl.insertBefore(b, anchor));
        }
    } catch (e) { }
}

function openCats() { document.body.classList.add('cat-open'); }
function closeCats() { document.body.classList.remove('cat-open'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCats(); });
document.addEventListener('click', e => {
    if (e.target.closest('.left-sidebar .side-menu li, .left-sidebar .tag-cloud a, .left-sidebar .tag-cloud button')) {
        if (window.innerWidth <= 768) setTimeout(closeCats, 120);
    }
});

function syncImageCaptionWidths() {
    if (document.getElementById('imageFitStyle')) return;
    const st = document.createElement('style');
    st.id = 'imageFitStyle';
    st.textContent = `
html body figure:not(.yt-embed),
html body .thumb-geo-box,
html body .blog-thumb-wrap,
html body :has(> .thumb-geo-caption) {
    display: block !important;
    width: fit-content !important;
    max-width: min(100%, 760px) !important;
    height: auto !important;
    min-height: 0 !important;
    aspect-ratio: auto !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding: 0 !important;
    background: transparent !important;
    border: 0 !important;
}
html body figure:not(.yt-embed) img,
html body .post-content img:not(.yt-thumb),
html body .landing-body img:not(.yt-thumb),
html body .article-content img:not(.yt-thumb),
html body img.post-thumbnail,
html body #post-thumb,
html body #blog-thumb {
    width: auto !important;
    max-width: min(100%, 760px) !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    aspect-ratio: auto !important;
    background: transparent !important;
}
html body figure:not(.yt-embed) figcaption,
html body .thumb-geo-caption {
    box-sizing: border-box !important;
    width: 0 !important;
    min-width: 100% !important;
    max-width: none !important;
}`;
    (document.head || document.documentElement).appendChild(st);
}
syncImageCaptionWidths();

(function () {
    if (document.getElementById('floatShakeStyle')) return;
    const st = document.createElement('style');
    st.id = 'floatShakeStyle';
    st.textContent = `
@keyframes chvShake {
    0%, 55%, 100% { transform: rotate(0) scale(1); }
    60%, 72%, 84% { transform: rotate(-12deg) scale(1.08); }
    66%, 78%, 90% { transform: rotate(12deg) scale(1.08); }
}
html body .floating-contact .float-btn {
    animation: chvShake 2s ease-in-out infinite !important;
}
html body .floating-contact .float-btn.btn-call {
    animation-delay: 0.3s !important;
}
html body .floating-contact .float-btn:hover {
    animation-play-state: paused !important;
}`;
    (document.head || document.documentElement).appendChild(st);
})();

window.addEventListener('DOMContentLoaded', () => {
    AdShield.inspectTraffic();
    GoogleAdsOptimizer.startEngagementSensor();
    AdsConversionTracker.initAutoTracking();
});

if (window.location.protocol === 'file:') {
    document.addEventListener('click', function (e) {
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || e.defaultPrevented || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
        let u;
        try { u = new URL(a.href); } catch (err) { return; }
        if (u.protocol === 'file:' && u.pathname.endsWith('/')) {
            e.preventDefault();
            window.location.href = u.href.split('#')[0] + 'index.html' + u.hash;
        }
    }, true);
}