# BÁO CÁO KHẢO SÁT HIỆN TRẠNG SEO & GEO (GIAI ĐOẠN 0)

**Website:** https://hoacaiaodaibieu.vn/  
**Thương hiệu:** Cờ Hoa Việt  
**Ngày kiểm tra:** 25/12/2026  
**Phạm vi kiểm tra:** Mã nguồn cục bộ tại `hoacaiaodaibieu-main_20261225` (không có thư mục `.git`, không có quyền truy cập trực tiếp production server / Google Search Console / Bing Webmaster Tools).

> **Lưu ý về phương pháp:** Các phát hiện dưới đây được xác minh trực tiếp từ mã nguồn HTML, JS, JSON, XML, manifest và tài nguyên ảnh trong repository. Các hạng mục liên quan đến HTTP status code trên production, redirect host/HTTPS/www, log crawler và dữ liệu Search Console/Bing **chưa xác minh trực tiếp trên server** và được liệt kê rõ để chủ website kiểm tra.

---

## 1. Kiến trúc và stack thực tế

- **Mô hình:** Website tĩnh (Static Site) triển khai trên GitHub Pages, kết hợp CMS phía trình duyệt (client-side CMS).
- **Cơ chế dữ liệu:** Nội dung sản phẩm (`posts`: 8 mục), bài viết (`blogs`: 4 mục), trang danh mục/landing (`pages`: 4 mục) và từ khóa (`tags`: 25 mục) được lưu trong `assets/data.json` (phiên bản 4.2, `exportDate: 2026-12-21T14:04:29.854Z`).
- **Cơ chế render (SSG kết hợp CSR):**
  - Script `tools/prerender.js` dùng Playwright Chromium dựng sẵn các file HTML tĩnh từ các file mẫu gốc:
    - `index.html` → trang chủ (ghi đè tại chỗ)
    - `blog.html` → `/blog/index.html`
    - `post-detail.html` → `/sanpham/{slug}/index.html`
    - `blog-detail.html` → `/blog/{slug}/index.html`
    - `page.html` → `/{slug}/index.html`
  - Ngoài ra `tools/publish-scheduled.js` xử lý đăng bài hẹn giờ từ `assets/unpublished.json` sang `assets/data.json`.
  - Theo `tools/HUONG-DAN.md`, việc build được chạy qua GitHub Actions (`Tạo trang HTML tĩnh`) — lưu ý thư mục `.github/` không có mặt trong bản giải nén cục bộ này.
- **Định tuyến dự phòng:** `404.html` thực hiện redirect JavaScript sang các file mẫu kèm `?s=...` hoặc về `index.html`.
- **Quản trị:** `admin.html` (318 KB) và `ads-tracker.html` (21 KB), xác thực phía client bằng PBKDF2-SHA256 lưu trong trình duyệt (`localStorage`/IndexedDB). **Không có backend server.**
- **Tracking:** Google Tag Manager (`GTM-WMSC3TD7`).
- **Phông chữ & tài nguyên:** 131 file trong `assets/uploads/` (toàn bộ là `.webp`/`.png`/`.svg`; 10 ảnh > 150 KB, lớn nhất ~258.8 KB).

---

## 2. Danh sách URL và trạng thái tệp tĩnh trong repository

> *Ghi chú: Cột "HTTP trên production" là dự kiến theo cấu trúc GitHub Pages, **chưa xác minh trực tiếp qua network**.*

| Loại | Đường dẫn file | URL dự kiến | Có trong `data.json` | Có trong `sitemap.xml` | Có trong `prerender-manifest.json` | Trạng thái |
|---|---|---|---|---|---|---|
| Trang chủ | `index.html` | `/` | — | Có | (inPlace) | Hợp lệ (cần sửa admin link & Tag SEO) |
| Danh sách Blog | `blog/index.html` | `/blog/` | — | Có | (blog-index) | Hợp lệ (lộ HTML quản trị) |
| Template Blog | `blog.html` | `/blog.html` | — | Không | Không | **Trùng lặp với `/blog/`**, thiếu redirect/noindex |
| Template Bài viết | `blog-detail.html` | `/blog-detail.html` | — | Không | Không | Template lộ URL công khai, thiếu `noindex` |
| Template Sản phẩm | `post-detail.html` | `/post-detail.html` | — | Không | Không | Template lộ URL công khai, thiếu `noindex` |
| Template Landing | `page.html` | `/page.html` | — | Không | Không | Template lộ URL công khai, thiếu `noindex` |
| Quản trị | `admin.html` | `/admin.html` | — | Không | Không | **Thiếu `noindex` + không có xác thực server** |
| Đo lường Ads | `ads-tracker.html` | `/ads-tracker.html` | — | Không | Không | **Thiếu `noindex` + không có xác thực server** |
| Lỗi/Router | `404.html` | `/404.html` | — | Không | Không | Có `noindex, follow`, nhưng **gây soft 404** |
| Danh mục/Landing | `bang-ten-the-ten/index.html` | `/bang-ten-the-ten/` | Có | Có | Có | Hợp lệ (lộ admin HTML, lỗi `og:image`) |
| Danh mục/Landing | `hoa-cai-ao-dai-bieu/index.html` | `/hoa-cai-ao-dai-bieu/` | Có | Có | Có | Hợp lệ (lộ admin HTML, lỗi `og:image`) |
| Danh mục/Landing | `hoa-cai-ao-su-kien/index.html` | `/hoa-cai-ao-su-kien/` | Có | Có | Có | Hợp lệ (lộ admin HTML, lỗi `og:image`) |
| Danh mục/Landing | `huy-hieu-tron/index.html` | `/huy-hieu-tron/` | Có | Có | Có | Hợp lệ (lộ admin HTML, lỗi `og:image`) |
| Sản phẩm | `sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/index.html` | `/sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/` | Có | Có | Có | Trùng `metaDesc` với `no-xep-ly` |
| Sản phẩm | `sanpham/huy-hieu-hinh-la-co/index.html` | `/sanpham/huy-hieu-hinh-la-co/` | Có | Có | Có | Hợp lệ |
| Sản phẩm | `sanpham/bang-ten-the-ten-nhan-vien/index.html` | `/sanpham/bang-ten-the-ten-nhan-vien/` | Có | Có | Có | Hợp lệ (`metaDesc` có cụm "Giá rẻ") |
| Sản phẩm | `sanpham/huy-hieu-tron-in-logo/index.html` | `/sanpham/huy-hieu-tron-in-logo/` | Có | Có | Có | **HTML cũ chứa lỗi `Login in ấn`** (đã sửa trong `data.json`) |
| Sản phẩm | `sanpham/hoa-cai-ao-dai-bieu-hoa-hong-8cm/index.html` | `/sanpham/hoa-cai-ao-dai-bieu-hoa-hong-8cm/` | Có | Có | Có | Hợp lệ |
| Sản phẩm | `sanpham/hoa-cai-ao-dai-bieu-no-8-canh/index.html` | `/sanpham/hoa-cai-ao-dai-bieu-no-8-canh/` | Có | Có | Có | Hợp lệ |
| Sản phẩm | `sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/index.html` | `/sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/` | Có | Có | Có | Trùng `metaDesc` với `mau-dep-...` |
| Sản phẩm | `sanpham/hoa-cai-ao-dai-bieu-hoa-hong-do/index.html` | `/sanpham/hoa-cai-ao-dai-bieu-hoa-hong-do/` | Có | Có | Có | Hợp lệ |
| **Sản phẩm mồ côi (cũ)** | `sanpham/bang-ten-the-ten/index.html` | `/sanpham/bang-ten-the-ten/` | **Không** | **Không** | **Không** | **Trùng lặp, 11 ảnh lỗi, `Login in`, `Innox`** |
| **Sản phẩm mồ côi (cũ)** | `sanpham/huy-hieu-la-co-chu-nhat/index.html` | `/sanpham/huy-hieu-la-co-chu-nhat/` | **Không** | **Không** | **Không** | **Trùng lặp, 11 ảnh lỗi, `Login in`, `Innox`** |
| **Sản phẩm mồ côi (cũ)** | `sanpham/huy-hieu-tron/index.html` | `/sanpham/huy-hieu-tron/` | **Không** | **Không** | **Không** | **Trùng lặp, 11 ảnh lỗi, `Login in`** |
| Blog | `blog/hoa-cai-ao-dai-bieu-co-nhung-mau-nao/index.html` | `/blog/hoa-cai-ao-dai-bieu-co-nhung-mau-nao/` | Có | Có | Có | Lộ admin HTML, lỗi `og:image` |
| Blog | `blog/hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop/index.html` | `/blog/hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop/` | Có | Có | Có | Title dài (86 ký tự), lộ admin HTML, lỗi `og:image` |
| Blog | `blog/kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do/index.html` | `/blog/kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do/` | Có | Có | Có | Title dài (99 ký tự), lộ admin HTML, lỗi `og:image` |
| Blog | `blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/index.html` | `/blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/` | Có | Có | Có | Title dài (100 ký tự), lộ admin HTML, lỗi `og:image` |

---

## 3. Xác minh các dấu hiệu từ tài liệu kế hoạch

| Dấu hiệu cần kiểm tra | Kết quả xác minh | Bằng chứng cụ thể |
|---|---|---|
| Chữ/liên kết quản trị bị lộ trên blog/sản phẩm | **ĐÃ XÁC NHẬN** | Tất cả trang công khai có `<a href="admin.html">⚙️ CMS</a>`. `blog.html` & `blog/index.html` chứa `Chế độ quản trị`, `Viết bài mới`, `Quản lý tất cả bài` (ẩn bằng CSS `display:none` nhưng vẫn nằm trong HTML/DOM). Các bài blog có `Sửa bài này trong CMS`, `Lượt xem (Admin)`. Sản phẩm/trang đích có `Lượt xem (Chỉ Admin thấy)`. |
| Tồn tại song song `/blog/` và `/blog.html` | **ĐÃ XÁC NHẬN** | `blog.html` là template nguồn cho `prerender.js`, tồn tại cùng cấp với `blog/index.html`. Cả hai trả title/desc/canonical giống nhau. |
| Hai URL bảng tên gần giống nhau | **ĐÃ XÁC NHẬN (+ 2 cặp mồ côi khác)** | `sanpham/bang-ten-the-ten/` không còn trong `data.json`, `sitemap.xml` hay `prerender-manifest.json`, nhưng vẫn tồn tại file tĩnh cũ (11 ảnh lỗi, chữ `Login in`, `Innox`). **Tương tự** với `sanpham/huy-hieu-la-co-chu-nhat/` (trùng `huy-hieu-hinh-la-co`) và `sanpham/huy-hieu-tron/` (trùng `huy-hieu-tron-in-logo`). |
| Trang chủ có `Tag Từ Khóa SEO` | **ĐÃ XÁC NHẬN** | `index.html` chứa widget `<h2>Tag Từ Khóa SEO</h2>` với 27 nút hashtag trùng/gần trùng (vd: `#Hoa cài đại biểu hoa hồng đỏ` & `#Hoa Cài Áo Đại Biểu - Hoa Hồng Đỏ`, `#Huy Hiệu Lá Cờ - Chữ Nhật` & `#Huy Hiệu Hình Lá Cờ - Chữ Nhật`, `#Giới thiệu`, tiêu đề bài blog). |
| Lỗi chính tả `Login in` | **ĐÃ XÁC NHẬN** | Xuất hiện trong HTML đã dựng của `sanpham/huy-hieu-tron-in-logo/index.html` (`Login in ấn theo yêu cầu`, do bản HTML cũ hơn `data.json`), và 3 trang mồ côi (`Login in theo yêu cầu`, `Innox`). Trong `data.json` hiện tại đã là `Logo in ấn theo yêu cầu`. |
| Sitemap hợp lệ, chỉ chứa canonical | **ĐÃ XÁC NHẬN (hợp lệ XML)** | `sitemap.xml` hợp lệ XML UTF-8, gồm 18 URL canonical khớp `data.json`. Chưa có lỗi 404 trong sitemap, nhưng có thể gọn hơn bằng cách bỏ `changefreq`/`priority` (Google không dùng). |
| Chưa xác minh được | **CHƯA XÁC MINH** | Trạng thái HTTP thực tế trên server, HTTPS/www redirect chain, Google Search Console (index coverage, queries, canonical Google chọn), Bing Webmaster Tools, Lighthouse/CrUX thực địa, log crawler AI. |

---

## 4. Danh sách vấn đề phát hiện thêm & phân loại ưu tiên

### P0 — Nghiêm trọng (Bảo mật / Rò rỉ giao diện quản trị)
1. **Rò rỉ text & liên kết quản trị trong HTML tĩnh công khai** trên toàn bộ `index.html`, `blog.html`, `blog-detail.html`, `post-detail.html`, `page.html` và tất cả các trang prerendered.
2. **`admin.html` và `ads-tracker.html` chạy hoàn toàn phía client (GitHub Pages tĩnh)** — không có xác thực/phân quyền phía server, đồng thời thiếu thẻ `<meta name="robots" content="noindex, nofollow">`. Cần cảnh báo rõ chủ website về giới hạn bảo mật của hosting tĩnh (không thể sửa dứt điểm bằng JS/CSS).

### P1 — Ưu tiên cao (Crawl, Index, Trùng lặp, Nội dung lỗi)
3. **3 thư mục sản phẩm mồ côi cũ** (`sanpham/bang-ten-the-ten/`, `sanpham/huy-hieu-la-co-chu-nhat/`, `sanpham/huy-hieu-tron/`): không có trong `data.json` / `sitemap.xml` / `prerender-manifest.json`, mỗi trang lỗi **11 ảnh**, có lỗi `Login in`/`Innox`. *Cần chủ website duyệt trước khi xóa hoặc đặt 301 redirect tại CDN/Cloudflare.*
4. **Song song `/blog/` và `/blog.html`** + các file template gốc (`post-detail.html`, `blog-detail.html`, `page.html`) có thể bị crawler thu thập trực tiếp không kèm `noindex`.
5. **Nguy cơ Soft 404:** `404.html` tự redirect mọi URL không tồn tại sang `page.html?s=...`, và `SEORouter.resolveCurrentPost()`/`resolveCurrentPage()` tự fallback về `posts[0]`/`pages[0]` khi slug không khớp.
6. **Ảnh mặc định / `og:image` bị hỏng (404)** trên nhiều trang active:
   - `assets/uploads/hoa-cai-ao-dai-bieu-cohoaviet-1.webp` (blog templates & 4 bài blog prerendered + `cms-core.js`)
   - `assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet-1.webp` (`page.html` & 4 trang danh mục prerendered + `cms-core.js`)
   - `assets/uploads/hoa-cai-ao-dai-bieu-hoacaiaodaibieu-1.webp` (fallback trong `cms-core.js`)
7. **Lỗi `Login in ấn theo yêu cầu`** còn sót trong HTML tĩnh của `sanpham/huy-hieu-tron-in-logo/index.html`.
8. **Trùng lặp `meta description`** giữa `sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/` và `sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/`.
9. **Sai lệch Email NAP giữa HTML footer và JSON-LD:**
   - Footer các trang HTML ghi: `hoacaidaibieu@gmail.com` (thiếu chữ `o`?)
   - `cms-core.js` JSON-LD ghi: `hoacaiaodaibieu@gmail.com`
   - *Không tự sửa khi chưa có xác nhận của chủ website.*
10. **Nội dung trùng lặp (boilerplate) giữa các trang sản phẩm** — cả 8 sản phẩm dùng gần như cùng một khung mô tả và 4 câu FAQ giống nhau. *Cần dữ liệu thực tế từ chủ website (thông số, MOQ, giá, thời gian sản xuất, ảnh xưởng).*

### P2 — Ưu tiên trung bình (On-page, Schema, GEO, Hiệu năng)
11. **Schema `Organization`/`LocalBusiness` gộp 2 địa chỉ** trong một mảng `address` thay vì tách 2 thực thể `LocalBusiness` độc lập (Hà Nội và TP.HCM) gắn với `Organization`.
12. **Trang chủ có `Tag Từ Khóa SEO`** với 27 nút hashtag lặp/rối.
13. **Thiếu `twitter:card` metadata** trên toàn bộ trang.
14. **Title blog quá dài** (86, 99, 100 ký tự trên 3 bài blog).
15. **Alt text dạng slug không dấu** (vd: `hoa cai ao dai bieu no xep ly cohoaviet 007 | Cờ Hoa Việt (Mẫu 97)` trên ảnh đại diện trang chủ và một số sản phẩm).
16. **Thẻ `<img>` của lightbox** thiếu `width`/`height` (1 cảnh báo/trang).
17. **Duplicate `gtag` init** trong `<head>` của `page.html`.
18. **Chưa có trang `/gioi-thieu/`** chính thức (đã thấy tag `#Giới thiệu` nhưng chưa có trang thực thể doanh nghiệp hoàn chỉnh).
19. **10 ảnh `.webp` dung lượng 161–259 KB** (có thể nén thêm khi chủ website duyệt).
20. **`sitemap.xml` còn `changefreq` và `priority`** (Google không sử dụng).
21. **Cụm từ quảng bá `"Giá rẻ tận xưởng"`** trong `metaDesc` của `bang-ten-the-ten-nhan-vien` nên trung tính hơn (`Báo giá trực tiếp tại xưởng`).

### P3 — Uy tín ngoài site & theo dõi dài hạn
22. Đồng bộ Google Business Profile cho từng cơ sở (HN & TP.HCM), xác nhận NAP, bổ sung ảnh xưởng thật, đánh giá khách hàng thật, kiểm tra Search Console/Bing định kỳ.

---

## 5. Phạm vi file dự kiến chỉnh sửa (an toàn trong repository)

- `index.html`, `blog.html`, `blog-detail.html`, `post-detail.html`, `page.html`, `404.html`
- `admin.html`, `ads-tracker.html` (chỉ thêm `noindex, nofollow`)
- `assets/js/cms-core.js` (tách 2 `LocalBusiness`, sửa fallback ảnh, inject admin UI chỉ khi đăng nhập & không prerender, tránh soft-404 ở `SEORouter`)
- `assets/data.json` (sửa trùng `metaDesc`, sửa cụm `Giá rẻ`, sửa alt text không dấu nổi bật ở ảnh chính)
- `tools/prerender.js` (bỏ `changefreq`/`priority` khỏi sitemap, strip `noindex` từ template nếu có, giữ nguyên chuẩn hóa)
- `sitemap.xml`, `robots.txt`
- Các file HTML tĩnh hiện có của 18 URL canonical (đồng bộ trực tiếp để bản cục bộ sạch ngay cả khi chưa chạy lại GitHub Actions Playwright).

## 6. Dữ liệu cần chủ website xác nhận (TODO)

1. Email chính thức: `hoacaiaodaibieu@gmail.com` hay `hoacaidaibieu@gmail.com`?
2. Có muốn xóa/redirect 301 ba thư mục sản phẩm mồ côi cũ (`sanpham/bang-ten-the-ten/`, `sanpham/huy-hieu-la-co-chu-nhat/`, `sanpham/huy-hieu-tron/`) hay không? (Cần kiểm tra backlink/Search Console trước.)
3. Giờ làm việc, chính sách giao hàng, số lượng đặt tối thiểu (MOQ), thời gian sản xuất và bảng giá (nếu muốn công khai) cho từng dòng sản phẩm.
4. Thông tin pháp lý đầy đủ gắn với MST `0107346603` (tên công ty chính thức, người chịu trách nhiệm nội dung/tác giả) để hoàn thiện trang `/gioi-thieu/`.
5. Xác nhận 2 cơ sở Hà Nội & TP.HCM có phải 2 địa điểm riêng đủ điều kiện Google Business Profile hay không.
6. Giải pháp bảo mật dài hạn cho `admin.html` (tách repo/công cụ nội bộ hoặc đặt sau Cloudflare Access / backend có xác thực server).
