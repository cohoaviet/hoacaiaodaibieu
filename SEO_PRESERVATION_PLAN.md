# SEO PRESERVATION PLAN — hoacaiaodaibieu.vn

> **Mục tiêu tối thượng:** Tái thiết kế toàn bộ giao diện **không làm mất thứ hạng từ khóa, không gãy URL, không mất index và không mất dữ liệu** `assets/data.json`.

---

## 1. Đánh giá SEO hiện tại

### 1.1. `robots.txt`
- **Tình trạng:** Cấu hình rất tốt cho cả SEO truyền thống lẫn GEO (AI Search).
- **Chi tiết:** Cho phép `User-agent: *` và liệt kê rõ 12 AI crawler (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`, `Meta-ExternalAgent`, `DuckAssistBot`, `YouBot`, `Amazonbot`, `PhindBot`), chặn `/admin.html` và `/ads-tracker.html`. Có khai báo `Sitemap: https://hoacaiaodaibieu.vn/sitemap.xml`.
- **Cải thiện đề xuất:** Bổ sung `Disallow` cho các file template kỹ thuật (`post-detail.html`, `blog-detail.html`, `page.html`, `blog.html`) hoặc đảm bảo cả 4 đều có `<meta name="robots" content="noindex, follow">` (ưu tiên dùng `noindex` để Google đọc được và loại bỏ khỏi index an toàn).

### 1.2. `sitemap.xml`
- **Tình trạng:** Hợp lệ XML, chứa **18 URL** (`https://hoacaiaodaibieu.vn/...`), **100% tồn tại file tĩnh thực tế** và có trailing slash `/` nhất quán.
- **Vấn đề phát hiện:**
  - `tools/prerender.js` sinh sitemap chỉ có `<loc>` + `<lastmod>`.
  - `admin.html` (`SitePublisher.buildSitemapXml()`) sinh sitemap có thêm `<changefreq>` + `<priority>` → hai công cụ xuất ra 2 định dạng khác nhau.
  - **Đề xuất:** Thống nhất 1 hàm sinh `sitemap.xml` chuẩn (chỉ `<loc>` và `<lastmod>` chính xác theo `updatedAt`/`createdAt` là chuẩn Google hiện nay), bổ sung `/lien-he/` sau khi tạo mới.

### 1.3. On-Page SEO trên 18 trang live
| Tiêu chí | Kết quả audit | Đánh giá & hành động |
|---|---|---|
| `<title>` | Đủ 18/18, **nhưng** một số title bị quá ngắn (`HUY HIỆU TRÒN \| Cờ Hoa Việt` — 27 ký tự) hoặc quá dài (blog 90–104 ký tự dễ bị cắt trên SERP) | Tối ưu độ dài **50–65 ký tự** trên landing page & blog (giữ nguyên từ khóa chính!) |
| `<meta name="description">` | Đủ 18/18, độ dài rất đẹp (**132–158 ký tự**) | **Giữ nguyên** nội dung mô tả đã tối ưu |
| `<link rel="canonical">` | Đủ 18/18, self-referencing đúng 100% | **Giữ nguyên** chính xác tuyệt đối |
| Thẻ `<h1>` | Đủ 18/18, mỗi trang đúng **1 thẻ H1** | **Giữ nguyên** cấu trúc 1 H1/trang |
| Open Graph & Twitter Card | Có đủ trên các trang live | Kiểm tra `og:image` tuyệt đối HTTPS và kích thước đẹp |
| Structured Data (JSON-LD) | Có `Organization`, 2× `LocalBusiness`, `WebSite`/`WebPage`/`BlogPosting`/`Blog`, `BreadcrumbList`, `FAQPage` (16 trang) | **Bổ sung `Product` schema** cho 8 trang `/sanpham/*` |
| Prerender HTML tĩnh | 18/18 có `<meta name="x-prerendered" content="cohoaviet">` | Bắt buộc duy trì prerender HTML tĩnh sau redesign |
| Email trong Schema vs Footer | Schema đúng (`hoacaiaodaibieu@gmail.com`), **Footer sai** (`hoacaidaibieu@gmail.com`) ở 21 file HTML | **Sửa đồng bộ** để nhất quán NAP/entity SEO |
| Template `blog.html` | **Thiếu `noindex`** (dựa vào JS redirect về `/blog/`) | Bổ sung `<meta name="robots" content="noindex, follow">` |

---

## 2. Phát hiện URL có nguy cơ mất thứ hạng (Risk Matrix)

| Mức rủi ro | URL / Nhóm URL | Nguyên nhân rủi ro nếu thay đổi | Biện pháp bảo toàn bắt buộc |
|---|---|---|---|
| **RẤT CAO** | `/` (Trang chủ) | URL trụ cột toàn site (`priority 1.0`), chứa internal link tới toàn bộ trang con | Giữ nguyên file gốc, giữ `<h1>` chứa từ khóa chính, giữ toàn bộ internal link tới 4 landing page, 8 sản phẩm, 4 blog |
| **RẤT CAO** | 4 Landing page: `/hoa-cai-ao-dai-bieu/`, `/hoa-cai-ao-su-kien/`, `/huy-hieu-tron/`, `/bang-ten-the-ten/` | URL ngắn đích chạy SEO + Google Ads (`priority 0.9`), chứa nội dung dài & FAQ | **Tuyệt đối không đổi slug/đường dẫn**, không thêm prefix `/danh-muc/`, giữ nguyên nội dung chữ + FAQ + heading + ảnh chính |
| **CAO** | 8 trang sản phẩm `/sanpham/{slug}/` | Đang được index và có thể mang chuyển đổi trực tiếp (`priority 0.8`), bài viết dài 1.270–1.790 từ | **Giữ nguyên `/sanpham/{slug}/`**, giữ toàn bộ văn bản, FAQ, ảnh `alt` & đường dẫn ảnh, bổ sung thêm `Product` JSON-LD |
| **TRUNG BÌNH** | `/blog/` và 4 bài `/blog/{slug}/` | Kéo traffic thông tin & hỗ trợ internal link/GEO AI (`priority 0.7`) | **Giữ nguyên đường dẫn**, giữ `BlogPosting` + `FAQPage` + ngày đăng (`createdAt`/`updatedAt`) |
| **TRUNG BÌNH** | 3 trang Legacy ngoài sitemap: `/sanpham/bang-ten-the-ten/`, `/sanpham/huy-hieu-la-co-chu-nhat/`, `/sanpham/huy-hieu-tron/` | Vẫn có thể đang nằm trong index Google hoặc có backlink cũ; hiện bị lỗi CSS & thiếu 7–9 ảnh/trang | Kiểm tra Search Console trước khi xóa. Chuyển hướng an toàn bằng `<meta http-equiv="refresh" content="0; url=...">` + `<link rel="canonical">` về URL mới tương ứng (xem mục 3) |
| **THẤP** | `/tag/{slug}/` (25 tag) | Đang đi qua `404.html` redirect JS (không có trang tĩnh HTTP 200), nhiều tag **trùng slug** với landing page/sản phẩm | Giữ fallback trong `404.html` để không bị gãy link cũ; **không đưa** `/tag/*` vào sitemap để tránh ăn thịt từ khóa (keyword cannibalization) với trang chính |
| **THẤP** | `blog.html`, `post-detail.html`, `blog-detail.html`, `page.html` | Là template nguồn; riêng `blog.html` chưa có `noindex` | Giữ file nếu `prerender.js` cần, gắn `noindex, follow` cho cả 4 file |

---

## 3. Kế hoạch xử lý 3 URL Legacy bị trùng & lỗi ảnh

> **Lưu ý:** GitHub Pages thuần không hỗ trợ file `_redirects` hay `.htaccess` trả mã **HTTP 301**. Do đó có 2 phương án:

- **Phương án A (Giữ trên GitHub Pages):** Thay nội dung 3 file legacy bằng trang redirect tối giản có `<meta name="robots" content="noindex, follow">`, `<link rel="canonical" href="URL-mới">`, `<meta http-equiv="refresh" content="0; url=URL-mới">` và link bấm tay.
- **Phương án B (Khuyến nghị nếu dùng Cloudflare trước GitHub Pages):** Tạo **Redirect Rule 301** chính thức ở Cloudflare cho 3 URL này (tín hiệu SEO mạnh nhất).

### Bảng ánh xạ đề xuất cho 3 URL Legacy
| URL Legacy (đang lỗi ảnh) | URL đích đề xuất |
|---|---|
| `/sanpham/bang-ten-the-ten/` | `https://hoacaiaodaibieu.vn/sanpham/bang-ten-the-ten-nhan-vien/` (hoặc `/bang-ten-the-ten/` tùy từ khóa trong GSC) |
| `/sanpham/huy-hieu-la-co-chu-nhat/` | `https://hoacaiaodaibieu.vn/sanpham/huy-hieu-hinh-la-co/` |
| `/sanpham/huy-hieu-tron/` | `https://hoacaiaodaibieu.vn/sanpham/huy-hieu-tron-in-logo/` (hoặc `/huy-hieu-tron/` tùy từ khóa trong GSC) |

---

## 4. Phương án bảo toàn 100% dữ liệu & tài nguyên

1. **Sao lưu trước khi động vào code:** Tạo nhánh Git riêng `redesign/v2` và bản backup nguyên trạng (`assets/data.json`, `assets/uploads/`, `sitemap.xml`, `robots.txt`, `CNAME`, toàn bộ HTML cũ).
2. **Giữ nguyên cấu trúc JSON của `assets/data.json`:**  
   Redesign giao diện mới **đọc đúng các trường hiện có**:
   - `posts`: `id`, `slug`, `title`, `subTitle`, `category`, `seoKeyword`, `colors`, `material`, `styleSpec`, `metaDesc`, `thumb`, `thumbAlt`, `thumbCaption`, `content`, `tags`, `createdAt`, `updatedAt`, `author`, `status`.
   - `blogs`: `id`, `slug`, `title`, `topic`/`category`, `metaDesc`, `directAnswer`, `thumb`, `thumbAlt`, `content`, `tags`, `createdAt`, `updatedAt`, `status`.
   - `pages`: `id`, `slug`, `title`, `promoBadge`, `metaDesc`, `thumb`, `thumbAlt`, `content`, `createdAt`, `updatedAt`, `status`.
   - `tags`: `id`, `name`, `slug`, `desc`.
   → Nhờ vậy `admin.html`, `tools/prerender.js` và `tools/publish-scheduled.js` tiếp tục hoạt động mà không cần migration dữ liệu rủi ro.
3. **Giữ nguyên đường dẫn ảnh trong `assets/uploads/`** (đối với 87 ảnh đang dùng) để bảo toàn xếp hạng Google Images và ảnh preview Zalo/Facebook.
4. **Bảo toàn GTM `GTM-WMSC3TD7`:** Gắn nguyên mã GTM trên mọi template và trang prerender mới; kiểm tra các trigger click `tel:`, `zalo.me` và form sau khi đổi class CSS để không đứt đo lường Google Ads!
5. **Bổ sung `Product` Schema trên 8 trang sản phẩm** (sử dụng `@type: "Product"`, `name`, `description`, `image`, `brand`, `manufacturer`, `sku`/`id`, `offers` hoặc `areaServed` phù hợp sản phẩm báo giá theo yêu cầu — lưu ý kiểm tra Google Rich Results Test để không phát sinh lỗi thiếu `price` bắt buộc!).

---

## 5. Checklist kiểm tra SEO trước & sau khi Golive (QA)

### Trước khi Golive (trên bản staging / preview)
- [ ] Đối chiếu **18/18 URL** từ `sitemap.xml` cũ → tồn tại file tĩnh tương ứng, HTTP 200.
- [ ] Kiểm tra 100% `<link rel="canonical">` khớp chính xác `https://hoacaiaodaibieu.vn/.../` (có trailing slash).
- [ ] Kiểm tra tất cả trang live **KHÔNG** còn `meta name="robots" content="noindex"`.
- [ ] Kiểm tra cả 4 file template nguồn (`post-detail.html`, `blog-detail.html`, `page.html`, `blog.html`) **ĐỀU CÓ** `noindex, follow`.
- [ ] Quét toàn bộ HTML: **0 link nội bộ gãy**, **0 ảnh 404**, **0 email sai `hoacaidaibieu@gmail.com`**.
- [ ] Xác nhận **100% thẻ `<img>`** có `alt`, `width`, `height`.
- [ ] Xác nhận `GTM-WMSC3TD7` có mặt và bắn event trên click gọi/Zalo.
- [ ] Chạy **Google Rich Results Test** & **Schema Markup Validator** cho 1 trang chủ, 1 sản phẩm, 1 landing page, 1 blog.
- [ ] Chạy **Lighthouse** (Mobile & Desktop): mục tiêu Performance ≥ 90, SEO = 100, Accessibility ≥ 95.

### Sau khi Golive
- [ ] Xác minh `https://hoacaiaodaibieu.vn/robots.txt` và `sitemap.xml` truy cập bình thường.
- [ ] Gửi lại `sitemap.xml` trên **Google Search Console** và theo dõi mục *Pages / Indexing* trong 14–30 ngày.
- [ ] Kiểm tra *Coverage / 404* & *Core Web Vitals* hằng tuần trong tháng đầu.
- [ ] Lưu sẵn phương án **rollback 1-lệnh** (khôi phục commit/nhánh cũ trên GitHub Pages) nếu phát sinh lỗi index hoặc tụt chuyển đổi bất thường.
