# FINAL TEST REPORT — hoacaiaodaibieu.vn

> **Ngày kiểm thử:** 28/12/2026  
> **Môi trường:** Máy chủ HTTP tĩnh cục bộ + Node.js `v24.22.1` + Python `3.14.7` + Google Chrome headless.

## 1. Kiểm thử Build & Static Generation
- `node tools/build-static.js`: **Thành công (exit 0)** — dựng **19/19 trang HTML tĩnh** + `sitemap.xml` (19 URL) + `tools/prerender-manifest.json` (17 thư mục quản lý, không chạm 3 thư mục legacy).
- Tạo **83 ảnh thumbnail WebP 560px** tại `assets/thumbs/` — **giữ nguyên 100%** ảnh gốc tại `assets/uploads/`.

## 2. Kiểm thử Technical SEO, Schema & Link Integrity (`verify_all.py`)
| Hạng mục | Kết quả |
|---|---|
| 18/18 URL live cũ được bảo toàn nguyên slug & canonical | **Đạt (18/18)** |
| Trang `/lien-he/` mới | **Đạt (HTTP 200, canonical, ContactPage)** |
| `<h1>` duy nhất mỗi trang | **Đạt (19/19)** |
| `<meta name="robots">` không dính `noindex` trên trang live | **Đạt (19/19)** |
| 4 template gốc (`post-detail`, `blog-detail`, `page`, `blog`) có `noindex, follow` | **Đạt (4/4)** |
| GTM `GTM-WMSC3TD7` hiện diện trên trang live & template | **Đạt (23/23)** |
| Email sai `hoacaidaibieu@gmail.com` còn sót | **0 lỗi** |
| Ảnh 404 / thiếu `alt` / thiếu `width`/`height` trên 19 trang live | **0 lỗi** |
| Link nội bộ gãy trên 19 trang live | **0 lỗi** |
| JSON-LD cú pháp hợp lệ | **Đạt (19/19)** |
| `Product` schema không có `offers`/`price`/`review` giả | **Đạt (8/8)** |
| `FAQPage` khớp 100% với thẻ `<details class="faq-item">` | **Đạt (16/16 trang có FAQ)** |
| Trang live không tải `cms-core.js` / `ipify` / `ipapi` | **Đạt (19/19)** |
| 3 thư mục legacy chưa bị xóa/sửa | **Đạt (3/3 còn nguyên)** |

## 3. Kiểm thử Responsive & Visual (Google Chrome headless)
| Trang / Viewport | Kích thước | Overflow ngang | Ảnh lỗi | Đánh giá trực quan |
|---|---:|---|---:|---|
| Trang chủ Desktop | `1440×1200` | Không | 0 | Đẹp, rõ ràng, Hero đỏ đô đồng nhất thương hiệu |
| Trang chủ Tablet | `768×1024` | Không | 0 | Gọn gàng, header & bottom bar cân đối |
| Trang chủ Mobile | `390×844` | **Không (`scrollWidth=375`)** | 0 | Đọc rõ, CTA vừa ngón tay, bottom bar 3 nút đẹp |
| Trang chủ Mobile nhỏ | `360×820` | **Không (`scrollWidth=345`)** | 0 | Không tràn, không cắt chữ |
| Sản phẩm Desktop | `1280×1050` | Không | 0 | Gallery + 7 thumbnail + spec table + CTA stack cân đối |
| Sản phẩm Mobile | `390×844` | **Không (`scrollWidth=375`)** | 0 | Gallery rõ nét, thumbnail cuộn ngang mượt |
| Landing Page Desktop | `1280×950` | Không | 0 | Hero nền đỏ đô trang trọng, sidebar dính gọn |
| Blog chi tiết Desktop | `1280×1000` | Không | 0 | Direct answer box vàng đồng nổi bật |
| Liên hệ Desktop | `1280×1000` | Không | 0 | 2 cơ sở + MST + form soạn báo giá minh bạch |

## 4. Hạng mục cần kiểm tra thêm sau khi deploy lên domain thật
1. Chạy **Google Rich Results Test** & **Schema Markup Validator** trên URL công khai `https://hoacaiaodaibieu.vn/`.
2. Chạy **PageSpeed Insights / Lighthouse** (Mobile & Desktop) để lấy điểm Core Web Vitals thực tế (CrUX) sau khi có lưu lượng.
3. Kiểm tra bằng **Google Tag Assistant** xác nhận các trigger `GTM-WMSC3TD7` (`click_call`, `click_zalo`, `click_email`, `quote_message_prepared`).
4. Gửi lại `https://hoacaiaodaibieu.vn/sitemap.xml` trong Google Search Console và theo dõi mục *Indexing / 404* trong 14–30 ngày.
5. Kiểm tra thủ công `admin.html` trên trình duyệt thật (đăng nhập, sửa thử 1 bài nháp, xuất `data.json`/`sitemap.xml`) trước khi chạy `node tools/build-static.js`.
