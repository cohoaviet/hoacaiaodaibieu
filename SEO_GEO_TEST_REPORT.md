# BÁO CÁO KIỂM THỬ SEO & GEO

**Website:** https://hoacaiaodaibieu.vn/  
**Ngày kiểm thử:** 25/12/2026  
**Môi trường kiểm thử:** Cục bộ (Node.js v24.22.1, Python 3.14.7) — **không có Playwright / Chromium cài sẵn và chưa kiểm thử trực tiếp trên production server**.

---

## 1. Kiểm tra cú pháp JavaScript (`node --check`)

| File | Kết quả |
|---|---|
| `assets/js/cms-core.js` | **ĐẠT** (exit code 0) |
| `tools/prerender.js` | **ĐẠT** (exit code 0) |
| `tools/publish-scheduled.js` | **ĐẠT** (exit code 0) |

---

## 2. Kiểm tra dữ liệu, cấu hình & tệp hệ thống

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| `assets/data.json` | **ĐẠT** | JSON hợp lệ UTF-8; 8 sản phẩm, 4 bài blog, 4 trang danh mục; `dup_metaDesc = 0`; không có ảnh `assets/uploads/...` bị thiếu. |
| `sitemap.xml` | **ĐẠT** | XML hợp lệ UTF-8; gồm **18 URL canonical**; đã loại bỏ `changefreq`/`priority`. |
| `robots.txt` | **ĐẠT** | Có `Disallow: /admin.html`, `Disallow: /ads-tracker.html` và `Sitemap: https://hoacaiaodaibieu.vn/sitemap.xml`. |
| `site.webmanifest` | **ĐẠT** | JSON hợp lệ; `icon-192.png` (192×192, 19 KB) và `icon-512.png` (512×512, 95.6 KB) tồn tại đúng kích thước. |
| `admin.html`, `ads-tracker.html` | **ĐẠT** (SEO meta) | Cả hai đã có `<meta name="robots" content="noindex, nofollow">`. *(Bảo mật truy cập phía server: **CHƯA ĐẠT** do hosting tĩnh GitHub Pages.)* |

---

## 3. Kết quả kiểm tra tự động 18 trang canonical & 4 file template

Tiêu chí kiểm tra cho 18 trang canonical:
- Không chứa text quản trị hiển thị (`Chế độ quản trị`, `Viết bài mới`, `Quản lý tất cả bài`, `Sửa bài này trong CMS`, `Chỉ Admin thấy`, `Lượt xem (Admin)`, `⚙️ CMS`, `Tag Từ Khóa SEO`) và không có `<a href="admin.html">`.
- Không còn lỗi chính tả `Login in`.
- Có đúng 1 `<h1>`, `<title>` duy nhất, `<meta name="description">` duy nhất, `<link rel="canonical">` trỏ về `https://hoacaiaodaibieu.vn/...`, không có `noindex`.
- Có `twitter:card`.
- Tất cả `<img>` có `alt`, `width`, `height`.
- Không còn tham chiếu `assets/uploads/...` bị lỗi.
- Không lặp `gtag('js', new Date())`.
- JSON-LD parse hợp lệ, có **1 `Organization`** và **2 `LocalBusiness`** độc lập (`#branch-hanoi` & `#branch-hcm`).

| Trang | Kết quả | Canonical |
|---|---|---|
| `index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/` |
| `blog/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/blog/` |
| `blog/hoa-cai-ao-dai-bieu-co-nhung-mau-nao/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/blog/hoa-cai-ao-dai-bieu-co-nhung-mau-nao/` |
| `blog/hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/blog/hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop/` |
| `blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/` |
| `blog/kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/blog/kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do/` |
| `bang-ten-the-ten/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/bang-ten-the-ten/` |
| `hoa-cai-ao-dai-bieu/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/hoa-cai-ao-dai-bieu/` |
| `hoa-cai-ao-su-kien/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/hoa-cai-ao-su-kien/` |
| `huy-hieu-tron/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/huy-hieu-tron/` |
| `sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/` |
| `sanpham/huy-hieu-hinh-la-co/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/huy-hieu-hinh-la-co/` |
| `sanpham/bang-ten-the-ten-nhan-vien/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/bang-ten-the-ten-nhan-vien/` |
| `sanpham/huy-hieu-tron-in-logo/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/huy-hieu-tron-in-logo/` |
| `sanpham/hoa-cai-ao-dai-bieu-hoa-hong-8cm/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/hoa-cai-ao-dai-bieu-hoa-hong-8cm/` |
| `sanpham/hoa-cai-ao-dai-bieu-no-8-canh/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/hoa-cai-ao-dai-bieu-no-8-canh/` |
| `sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/` |
| `sanpham/hoa-cai-ao-dai-bieu-hoa-hong-do/index.html` | **ĐẠT** | `https://hoacaiaodaibieu.vn/sanpham/hoa-cai-ao-dai-bieu-hoa-hong-do/` |

**File template nguồn:**

| File | `robots` | Không lộ admin / không lỗi ảnh / không trùng `gtag` |
|---|---|---|
| `blog.html` | `''` (tự chuyển về `/blog/` trên domain chính) | **ĐẠT** |
| `blog-detail.html` | `noindex, follow` | **ĐẠT** |
| `post-detail.html` | `noindex, follow` | **ĐẠT** |
| `page.html` | `noindex, follow` | **ĐẠT** |

**Tổng hợp script kiểm thử (`verify.py`):** `passed_checks = 28`, `total_issues = 0`.

---

## 4. Hạng mục CHƯA thể kiểm thử trong môi trường này

1. **Chạy lại `node tools/prerender.js`:** gói `playwright` chưa được cài trong môi trường cục bộ; cần chạy qua GitHub Actions (`Tạo trang HTML tĩnh`) sau khi đẩy mã nguồn hoặc cài Playwright cục bộ.
2. **Kiểm tra HTTP status thực tế trên production** (`200`, `301`, `404`, HTTPS, `www`/non-`www`, trailing slash). Lưu ý GitHub Pages mặc định không tạo HTTP 301 tùy chỉnh cho đường dẫn cũ — chỉ làm được ở lớp CDN/Cloudflare.
3. **Google Search Console & Bing Webmaster Tools** (tình trạng index, canonical Google chọn, lỗi crawl, dữ liệu truy vấn).
4. **Google Rich Results Test & Schema Markup Validator** (cần chạy trên URL public sau khi deploy).
5. **Lighthouse / PageSpeed Insights / Core Web Vitals thực địa (CrUX)** (chưa đo trực tiếp trong phiên làm việc này).
6. **Kiểm thử luồng đăng nhập Admin & nút chỉnh sửa trên trình duyệt thực tế** (nên mở site qua Live Server / localhost hoặc sau khi đẩy bản thử nghiệm, đăng nhập admin để xác nhận nút `Quản trị`, thanh quản trị blog và huy hiệu lượt xem vẫn hiển thị đúng cho admin và hoàn toàn biến mất khi đăng xuất).
