# PRE-DESIGN AUDIT — hoacaiaodaibieu.vn

> **Ngày kiểm toán:** 28/12/2026  
> **Thư mục nguồn:** `hoacaiaodaibieu-main_20261228/`  
> **Phạm vi:** Đọc và phân tích toàn bộ source code, dữ liệu, tài nguyên, JS/CSS, SEO và cấu hình hosting. **Chưa chỉnh sửa bất kỳ file production nào.**

---

## 1. Tóm tắt điều hành (Executive Summary)

Website **hoacaiaodaibieu.vn** (thương hiệu **Cờ Hoa Việt**) là một website tĩnh kết hợp **CMS tự xây dựng chạy trên trình duyệt (client-side)** và script **prerender tĩnh bằng Playwright** để xuất HTML chuẩn SEO cho **GitHub Pages** (có `CNAME: hoacaiaodaibieu.vn`).

### Các chỉ số tổng quan
| Hạng mục | Số liệu thực tế | Ghi chú |
|---|---|---|
| Tổng số file HTML | **28** | 18 URL live trong `sitemap.xml` + 3 trang legacy + 4 file template + 3 trang hệ thống (`404`, `admin`, `ads-tracker`) |
| Dữ liệu `assets/data.json` | **177.95 KB** (v`4.2`) | `8` sản phẩm (`posts`), `4` bài blog (`blogs`), `4` landing page (`pages`), `25` tag (`tags`) |
| Ảnh & icon trong `assets/uploads/` | **139 file / 12.34 MB** | `135` `.webp` + `4` `.png` (tối đa 1000×750px, không có ảnh > 1400px) |
| Ảnh mồ côi (không được tham chiếu) | **52 file / 4.71 MB (38.2%)** | Không xuất hiện trong HTML, `data.json`, CSS, JS hay manifest |
| Nhóm ảnh trùng nội dung (MD5) | **6 cặp (12 file)** | Cùng MD5 nhưng khác tên file |
| CSS chính | `site.css` (34.5 KB, 1.700 dòng) | Có thêm `admin.css` (12.5 KB) |
| JS chính | `cms-core.js` (200.7 KB, 3.954 dòng) | Bị nhúng nguyên khối trên **mọi** trang public dù phần lớn là code Admin/CMS |
| Công cụ build/tự động hóa | `tools/prerender.js`, `tools/publish-scheduled.js` | Dùng Playwright + Node.js |
| Email sai chính tả trong footer | **21 file HTML** | Ghi `hoacaidaibieu@gmail.com` (thiếu chữ `o`) trong khi JSON-LD đúng là `hoacaiaodaibieu@gmail.com` |
| Schema `Product` trên trang sản phẩm | **0 / 8 trang** | Đang thiếu schema `Product` (mới có `WebPage`, `BreadcrumbList`, `FAQPage`) |

### Điểm mạnh hiện có (cần giữ vững)
1. **Kiến trúc tĩnh + prerender sạch**: Cả 18 URL trong `sitemap.xml` đều có file `index.html` tĩnh thực sự, đã prerender (`<meta name="x-prerendered" content="cohoaviet">`), trả HTTP 200.
2. **Tối ưu ảnh cơ bản tốt**: 100% ảnh sản phẩm/blog đã ở định dạng `.webp`, kích thước hợp lý (≤ 1000px ngang, lớn nhất 258.8 KB), đều có `width`/`height` và `alt` đầy đủ trên các trang đang hoạt động.
3. **Nền tảng SEO/GEO khá kỹ**: `robots.txt` mở cho cả AI search bots (`OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`...), 16/18 trang có `FAQPage` JSON-LD, có `Organization` + 2 `LocalBusiness` (Hà Nội, TP.HCM).
4. **Dữ liệu tập trung tại `assets/data.json`**: Tách bạch tương đối tốt giữa nội dung và template, giúp dễ tái thiết kế giao diện mà không mất dữ liệu.

### Vấn đề nghiêm trọng nhất (cần xử lý khi redesign)
1. **Phình to JavaScript phía người dùng**: `assets/js/cms-core.js` nặng ~200 KB chứa cả IndexedDB 500MB, Canvas Watermark Editor, Auth/PBKDF2, DoS Shield, AdShield và bộ quản trị ảnh — tất cả đều tải xuống cho khách truy cập bình thường.
2. **3 trang sản phẩm legacy bị bỏ quên trên disk** (không có trong `sitemap.xml` và `tools/prerender-manifest.json`):
   - `sanpham/bang-ten-the-ten/index.html`
   - `sanpham/huy-hieu-la-co-chu-nhat/index.html`
   - `sanpham/huy-hieu-tron/index.html`
   Cả 3 đều dùng CSS inline đời cũ, thiếu `site.css`, chứa **hàng loạt ảnh bị lỗi 404** (không tồn tại trong `assets/uploads/`).
3. **Lỗi email `hoacaidaibieu@gmail.com`** xuất hiện trong 21 file HTML (footer + các template gốc), có nguy cơ mất khách liên hệ qua email.
4. **Bảo mật & đo lường giả lập phía client**: Xác thực Admin, chống DoS, chặn IP click tặc và `ads-tracker.html` chỉ chạy trong `localStorage` của trình duyệt từng người truy cập — không có giá trị bảo vệ hay thống kê tập trung thực sự.

---

## 2. Cấu trúc source code & vai trò từng file

```text
hoacaiaodaibieu-main_20261228/
├── CNAME                          # Custom domain GitHub Pages: hoacaiaodaibieu.vn
├── favicon.ico                    # 4.4 KB
├── robots.txt                     # 68 dòng (cho phép * và các AI bot, chặn /admin.html, /ads-tracker.html)
├── sitemap.xml                    # 18 URL live (có lastmod, changefreq, priority)
├── site.webmanifest               # PWA manifest (tên Cờ Hoa Việt, theme_color #c62828)
├── index.html                     # Trang chủ (đã prerender từ chính nó)
├── 404.html                       # Bộ định tuyến deep-link JS fallback cho hosting tĩnh
├── blog.html                      # Template nguồn danh sách blog (chưa có noindex!)
├── blog-detail.html               # Template nguồn chi tiết blog (noindex, follow)
├── page.html                      # Template nguồn landing page (noindex, follow)
├── post-detail.html               # Template nguồn chi tiết sản phẩm (noindex, follow)
├── admin.html                     # Trang quản trị CMS (318 KB, 5.016 dòng, noindex, nofollow)
├── ads-tracker.html               # Trang theo dõi phiên Ads cục bộ (21 KB, 470 dòng, noindex, nofollow)
├── assets/
│   ├── data.json                  # Kho dữ liệu công khai (178 KB, v4.2, exportDate 2026-12-25)
│   ├── css/
│   │   ├── site.css               # CSS giao diện public (34.5 KB, 1.700 dòng)
│   │   └── admin.css              # CSS giao diện admin/tracker (12.5 KB)
│   ├── js/
│   │   └── cms-core.js            # Core JS gộp chung cả public + admin (200.7 KB, 3.954 dòng)
│   └── uploads/                   # 139 file ảnh/icon (12.34 MB)
├── tools/
│   ├── prerender.js               # Script Playwright tạo HTML tĩnh + sitemap.xml + manifest
│   ├── prerender-manifest.json    # Danh sách 16 thư mục được script quản lý dọn dẹp
│   └── publish-scheduled.js       # Script Node đăng bài hẹn giờ từ assets/unpublished.json
├── bang-ten-the-ten/index.html    # Landing page đã prerender
├── hoa-cai-ao-dai-bieu/index.html # Landing page đã prerender
├── hoa-cai-ao-su-kien/index.html  # Landing page đã prerender
├── huy-hieu-tron/index.html       # Landing page đã prerender
├── blog/
│   ├── index.html                 # Trang danh sách blog đã prerender
│   └── {4 bài blog}/index.html    # 4 bài blog đã prerender
└── sanpham/
    ├── {8 sản phẩm live}/index.html     # 8 sản phẩm khớp data.json & sitemap.xml
    └── {3 thư mục legacy}/index.html    # 3 trang cũ mồ côi, lỗi ảnh & CSS
```

> **Lưu ý:** Trong bản giải nén workspace hiện tại **không có** thư mục `.github/workflows/` và **không có** file `assets/unpublished.json`, dù `tools/publish-scheduled.js` được thiết kế để chạy cùng GitHub Actions.

---

## 3. Phân tích cấu trúc các loại trang hiện tại

### 3.1. Trang chủ (`index.html`)
- **Bố cục hiện tại:** 2 cột trên desktop (`left-sidebar` cố định + `main`), mobile gập sidebar thành drawer (`☰ Menu` / FAB `☰ Danh mục`).
- **Thành phần theo thứ tự:**
  1. `top-contact-bar` (mô tả xưởng + Hotline `Ms.Thuỷ 0975 121 636` + domain).
  2. `site-header` sticky (Logo SVG inline + nút hotline + nút menu mobile).
  3. `top-pages-bar` (thanh pill cuộn ngang: Trang chủ, BLOG, 4 landing page).
  4. `left-sidebar`: Danh mục sản phẩm (filter JS tại chỗ), Bảng giá & Chính sách (4 landing page), Bài viết mới (5 link blog), Nhóm sản phẩm nổi bật (tag cloud gồm 9 link), Box liên hệ.
  5. `main`: Thanh `filter-bar` (H1 + ô tìm kiếm `oninput="renderProductGrid()"`), `category-intro-box`, `product-grid` (8 card sản phẩm), `homeBlogSection` (grid 4 bài blog mới).
  6. `site-footer` (3 cột thông tin, danh mục, địa chỉ + MST `0107346603`).
  7. Widget nổi: `zalo-popup`, nút `cat-fab`, cụm `floating-contact` (Zalo + Call có hiệu ứng rung `chvShake`).
- **Nhận xét UX/UI:** Không có Hero banner riêng ở trang chủ (đi thẳng vào sidebar + filter bar + grid), mật độ chữ/badge/emoji dày đặc, thanh top bar + header + pill bar chiếm khá nhiều chiều cao màn hình mobile.

### 3.2. Danh mục sản phẩm (Category)
- **Không có URL danh mục riêng dạng `/danh-muc/{slug}/`**.
- Việc lọc danh mục hoạt động bằng **JavaScript client-side** qua query string:
  - `./?cat=hoa-cai-ao` (Hoa Cài Áo Đại Biểu)
  - `./?cat=hoa-cai-ao-su-kien` (Hoa Cài Áo Sự Kiện — logic hiện tại gộp chung cả `p.category === 'hoa-cai-ao'`)
  - `./?cat=huy-hieu-tron` (Huy Hiệu Tròn & Lá Cờ)
  - `./?cat=bang-ten` (Bảng Tên Nhân Viên)
- Ngoài ra có 4 **Landing Page tĩnh** đóng vai trò tương tự trang danh mục đích chạy Ads/SEO:
  - `/hoa-cai-ao-dai-bieu/`
  - `/hoa-cai-ao-su-kien/`
  - `/huy-hieu-tron/`
  - `/bang-ten-the-ten/`
- Và tuyến lọc theo **Tag** qua `404.html`: `/tag/{slug}/` → redirect JS về `index.html?tag={slug}`.

### 3.3. Trang chi tiết sản phẩm (`/sanpham/{slug}/` — template `post-detail.html`)
- **Bố cục:** Giữ nguyên sidebar trái như trang chủ + cột bài viết `main-article` ở phải.
- **Thành phần:** `h1.product-top-banner` → Breadcrumb → meta bar (gợi ý chạm zoom + hotline) → ảnh đại diện duy nhất (`#post-thumb`) → hộp quy cách cơ bản (`subTitle`, `colors`, `material`, `styleSpec`) → nội dung HTML dài từ `data.json` (`#post-body`, gồm ảnh chèn giữa bài, bảng, FAQ) → `#post-tags` → `contentByline` → section `related-section` (4 sản phẩm liên quan) → Lightbox phóng to ảnh khi click.
- **Điểm yếu:** Chưa có gallery thumbnail slider thực thụ (ảnh rải dọc trong bài viết dài 4.8k–11.9k ký tự), chưa có nút CTA "Đặt mẫu / Báo giá Zalo" nổi bật ngay cạnh thông tin quy cách (above-the-fold), không hiển thị giá tham khảo hoặc bảng bậc số lượng rõ ràng ở khối trên cùng, thiếu schema `Product`.

### 3.4. Trang Blog (`/blog/` và `/blog/{slug}/`)
- `/blog/` (`blog.html`): Lọc bài viết theo 4 chủ đề (`kien-thuc-hoa-cai-ao`, `kinh-nghiem-su-kien`, `huong-dan-dat-hang`, `tin-tuc-co-hoa-viet`) bằng JS. Hiện có 4 bài.
- `/blog/{slug}/` (`blog-detail.html`): Layout bài viết 2 cột (sidebar gồm bài gần đây + danh mục + liên hệ). Có `BlogPosting` + `BreadcrumbList` + `FAQPage` JSON-LD.

### 3.5. Trang Liên hệ (Contact)
- **Hiện CHƯA CÓ trang `/lien-he/` riêng biệt.**
- Thông tin liên hệ đang nằm rải rác ở:
  - Top bar, header hotline, sidebar widget, footer (tất cả trang)
  - Popup Zalo + nút nổi gọi/Zalo
  - Khối CTA cuối landing page (`page.html`)
  - Dữ liệu hiện có:
    - **Cơ sở 1 Hà Nội:** 16E, 145 Quan Nhân, Thanh Xuân, Hà Nội — `Ms.Thuỷ 0975 121 636` (Hỗ trợ: `Mr.Tiện 0377 548 632`)
    - **Cơ sở 2 TP.HCM:** 33/59 Lâm Thị Hố, Trung Mỹ Tây, TP. Hồ Chí Minh — `Ms.Ngọc 0906 111 852`
    - **Email đúng:** `hoacaiaodaibieu@gmail.com` (đang bị gõ nhầm thành `hoacaidaibieu@gmail.com` ở 21 file HTML)
    - **MST:** `0107346603`
- Chưa có form liên hệ / gửi yêu cầu báo giá trực tuyến (chỉ dùng `tel:`, `mailto:` và `https://zalo.me/0975121636`).

---

## 4. Kiểm tra toàn bộ chức năng JavaScript

### 4.1. Phân rã `assets/js/cms-core.js` (3.954 dòng / 200.7 KB)
| Khối (dòng) | Chức năng chính | Cần cho trang public? | Ghi chú |
|---|---|---|---|
| L26–163 | YouTube lazy embed + Press quote + `renderContentByline` | **Có** (nhẹ) | Giữ lại, tách thành module nhỏ |
| L164–210 | `ROLES`, `CATEGORY_NAMES`, `CATEGORY_DESCRIPTIONS`, `BLOG_TOPIC_NAMES` | **Một phần** | Tách cấu hình danh mục cho public |
| L212–516 | `HighCapacityDB` (IndexedDB 500MB) + lưu ảnh `assets/uploads/` | **Không** (chỉ Admin) | Quá nặng cho người xem web |
| L518–1633 | Chỉnh sửa ảnh Canvas, watermark, resize, xuất WebP SEO | **Không** (chỉ Admin) | Nên nằm riêng trong `admin.js` |
| L1634–2416 | `PostManager`, `BlogManager`, `MediaManager`, `PageManager`, `TagManager`, `Analytics` | **Chỉ đọc** ở public | Nên tách `read-only` rất nhẹ hoặc render tĩnh hoàn toàn |
| L2417–2754 | Dữ liệu mẫu fallback + `syncStaticDataFromGitHub()` (`fetch assets/data.json`) + `mergeUnpublishedContent()` | **Một phần** | Public chỉ cần đọc `data.json` khi tìm kiếm/lọc động |
| L2755–3067 | `AuthSecurity` (PBKDF2 600.000 vòng, khóa đăng nhập bằng `localStorage`) | **Không** (chỉ Admin) | Rủi ro UX & không thay thế backend auth |
| L3068–3289 | `AdShield` (chống DoS/click tặc bằng `localStorage` + gọi `api.ipify.org`, `ipapi.co`) | **Không nên giữ trên client** | Gây thêm request bên thứ 3, chặn nhầm IP hoặc bị bỏ qua dễ dàng |
| L3290–3610 | `GoogleAdsOptimizer` + `AdsConversionTracker` | **Cân nhắc** | Đã có GTM `GTM-WMSC3TD7`; lưu session vào `localStorage` khách không giúp admin xem báo cáo |
| L3611–3755 | `SEORouter` (clean URL, canonical, `history.replaceState`) | **Có** | Quan trọng cho điều hướng & prerender |
| L3756–3954 | `arrangeMediaBeforeFaq`, `openCats/closeCats`, `syncImageCaptionWidths` (tiêm `<style>` `!important`), animation rung nút gọi, xử lý `file://` | **Có** (nên chuyển thành CSS thuần) | Nên đưa CSS tĩnh vào file CSS thay vì inject qua JS |

### 4.2. Các script inline & công cụ khác
- **`index.html`**: lọc danh mục (`filterByCategory`), lọc tag (`filterByTag`), tìm kiếm (`renderProductGrid`), render blog mới (`renderBlogLinks`), render pill điều hướng, popup Zalo.
- **`post-detail.html`**: Lightbox zoom ảnh, render navigation, render 4 sản phẩm liên quan.
- **`blog.html`**: lọc bài viết blog theo 4 chủ đề + JS tự redirect `blog.html` → `/blog/` trên domain thật.
- **`404.html`**: Router fallback xử lý `/sanpham/{slug}/`, `/blog/{slug}/`, `/blog/`, `/tag/{slug}/`, và kiểm tra `assets/data.json` cho `/{slug}/` để tránh soft-404.
- **`admin.html` (5.016 dòng / 318 KB)**: Quản trị CRUD bài/blog/trang/tag, `SitePublisher` (ghi thẳng ra thư mục local qua File System Access API hoặc tải file `data.json`/`sitemap.xml`/`unpublished.json`), `GitHubPublisher` (đẩy thẳng 1 commit qua Git Data API của GitHub bằng PAT token).
- **`ads-tracker.html` (470 dòng / 21 KB)**: Bảng báo cáo đọc từ `localStorage.getItem('cms_ads_sessions')` — chỉ đọc được dữ liệu trên chính máy người mở trang.
- **`tools/prerender.js` (280 dòng)**: Mở các file template bằng Chromium headless (`Playwright`), đợi `#contentByline`/`#blogGrid`/`#productGrid`, strip nút admin & `noindex`, inject `<script>` tính `<base>` + `<base href="/">`, ghi đè HTML tĩnh + `tools/prerender-manifest.json` + `sitemap.xml`.
- **`tools/publish-scheduled.js` (88 dòng)**: Chuyển bài `status: "scheduled"` đã đến hạn từ `assets/unpublished.json` sang `assets/data.json` và ghi `GITHUB_OUTPUT`.

### 4.3. Điểm đáng chú ý về chất lượng CSS/JS
- `cms-core.js` **tiêm động `<style>` có `!important`** (`imageFitStyle`, `floatShakeStyle`) để ghi đè CSS — dấu hiệu các rule CSS gốc đang xung đột.
- Các HTML trang sản phẩm đang prerender vẫn gắn `base href="/"` + script `SITE_DEPTH` để hỗ trợ chạy trên cả `github.io/repo/` và `file://`.
- `admin.html` có tham chiếu tới placeholder URL `via.placeholder.com` và ảnh không tồn tại `assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet-1.webp`.

---

## 5. Phụ thuộc Backend, Hosting & Dịch vụ bên thứ ba

| Thành phần | Công nghệ / Endpoint | Vai trò | Mức độ phụ thuộc |
|---|---|---|---|
| Hosting & Tên miền | **GitHub Pages** (`CNAME: hoacaiaodaibieu.vn`) | Phục vụ file tĩnh, HTTP 200 cho thư mục có `index.html`, gọi `404.html` khi không tìm thấy file | **Cốt lõi** |
| Xuất bản CMS (tự động) | **GitHub Git Data API** (`https://api.github.com`) | Admin đẩy `data.json`, `sitemap.xml`, `unpublished.json`, ảnh mới trực tiếp lên repo bằng Personal Access Token (PAT) | **Cao** (nếu giữ workflow `admin.html`) |
| Xuất bản CMS (thủ công) | **File System Access API** (Chrome/Edge) | Ghi trực tiếp `assets/data.json` và `sitemap.xml` ra ổ đĩa local | Trung bình |
| Prerender & hẹn giờ | **Node.js + Playwright + GitHub Actions** (`GITHUB_OUTPUT`) | Dựng HTML tĩnh SEO & xuất bản bài hẹn giờ định kỳ | **Cao** (nên kiểm tra workflow trên repo GitHub gốc) |
| Tag Manager / Ads | **Google Tag Manager** (`GTM-WMSC3TD7`) | Theo dõi sự kiện, chuyển đổi Google Ads/GA4 | **Cốt lõi** — bắt buộc giữ nguyên khi redesign |
| Tra cứu IP khách | `https://api.ipify.org?format=json`, `https://ipapi.co/json/` | Phục vụ `AdShield` phía client | **Thấp** (nên gỡ bỏ khỏi trang public để tăng tốc & riêng tư) |
| Kênh liên hệ | `tel:0975121636`, `tel:0906111852`, `tel:0377548632`, `https://zalo.me/0975121636`, `mailto:` | Chuyển đổi bán hàng trực tiếp | **Cốt lõi** |
| Backend server / Database / Form | **Không có** | Không có server PHP/Node/SQL, không có API gửi form liên hệ/báo giá | Cần cân nhắc nếu muốn thêm form báo giá (Formspree/Web3Forms/Google Apps Script) |

---

## 6. Lỗi & điểm cần khắc phục ngay khi triển khai redesign

1. **Email sai chính tả (`hoacaidaibieu@gmail.com`)** ở 21 file HTML (footer + 4 template).
2. **3 trang sản phẩm legacy mồ côi** chứa CSS cũ và ảnh lỗi 404 (`sanpham/bang-ten-the-ten/`, `sanpham/huy-hieu-la-co-chu-nhat/`, `sanpham/huy-hieu-tron/`).
3. **`blog.html` thiếu `<meta name="robots" content="noindex, follow">`**, dễ bị trùng lặp index với `/blog/` nếu bot crawl trực tiếp.
4. **Dư thừa JS phía client**: 200 KB `cms-core.js` tải trên mọi trang người dùng.
5. **52 ảnh mồ côi (4.71 MB)** và **6 cặp ảnh trùng MD5** làm nặng repo/tải về.
6. **Không có `Product` JSON-LD schema** cho 8 trang sản phẩm dù Google ưu tiên hiển thị rich snippets.
7. **Không có trang `/lien-he/`** chuyên biệt để gom địa chỉ 2 cơ sở, bản đồ, MST, giờ làm việc và form báo giá nhanh.
8. **Xung đột logic `sitemap.xml`**: `tools/prerender.js` chỉ ghi `<loc>` + `<lastmod>`, còn `admin.html` ghi thêm `<changefreq>` + `<priority>` — cần thống nhất 1 nguồn sinh duy nhất.
9. **Lệch danh mục `hoa-cai-ao-su-kien`**: Bộ lọc hiện gộp tất cả bài `category: "hoa-cai-ao"` vào cả `hoa-cai-ao-su-kien` (có thể gây hiểu nhầm khi người dùng lọc).
10. **Rủi ro từ `localStorage` của `auth`/`token`**: `GitHubPublisher` lưu PAT token ở trình duyệt nếu bật "remember"; nếu giữ CMS tĩnh, cần cảnh báo bảo mật rõ ràng cho quản trị viên.

---

## 7. Danh sách báo cáo liên quan

- [CURRENT_URL_INVENTORY.md](CURRENT_URL_INVENTORY.md) — Toàn bộ 28 file HTML, 18 URL sitemap, 3 URL legacy & trạng thái định tuyến.
- [ASSET_INVENTORY.md](ASSET_INVENTORY.md) — Kiểm kê chi tiết toàn bộ 139 file tài nguyên, ảnh trùng lặp, ảnh mồ côi & link ảnh hỏng.
- [REDESIGN_BLUEPRINT.md](REDESIGN_BLUEPRINT.md) — Đề xuất kiến trúc mới (HTML/CSS/JS thuần), hệ thống thiết kế, wireframe trang chủ & trang sản phẩm.
- [SEO_PRESERVATION_PLAN.md](SEO_PRESERVATION_PLAN.md) — Audit SEO/robots/sitemap hiện tại, đánh giá rủi ro mất hạng & kế hoạch bảo toàn 100% URL + dữ liệu.
