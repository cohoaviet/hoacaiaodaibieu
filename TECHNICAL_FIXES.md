# TECHNICAL FIXES & PERFORMANCE REPORT — hoacaiaodaibieu.vn

## 1. Các lỗi kỹ thuật đã khắc phục trực tiếp
| File | Thay đổi | Lý do | Tác động SEO / GEO / UX |
|---|---|---|---|
| `assets/css/{tokens,base,components,pages}.css` | Xây mới Design System CSS thuần modular | Thay thế `site.css` cũ + bỏ style tiêm động `!important` | Dễ bảo trì, đồng bộ toàn site, không tràn ngang mobile |
| `assets/js/site.js` & `assets/js/contact-form.js` | Tách JS public gọn nhẹ, thuần vanilla | Bỏ `cms-core.js` (196 KiB) khỏi trang public, bỏ `AdShield` (`api.ipify.org`, `ipapi.co`) & bỏ animation rung `chvShake` | Giảm **~91% JS**, loại request bên thứ 3 thừa |
| `assets/thumbs/*.webp` (83 file) | Sinh thumbnail 560px phái sinh (giữ nguyên `assets/uploads/`) | Thẻ card không cần tải ảnh gốc 1000×750px | Giảm **70.3%** dung lượng ảnh card (7.51 MB → 2.23 MB) |
| `tools/build-static.js` | Tạo static builder Node.js zero-dependency | Xuất 19 HTML tĩnh semantic + `Product` schema + `<details>` FAQ + `srcset` | Dựng site nhanh (< 0.5s), không cần Playwright |
| `index.html`, 18 trang live, 4 template | Sửa `hoacaidaibieu@gmail.com` → `hoacaiaodaibieu@gmail.com` | Khắc phục lỗi sai chính tả email | Nhất quán NAP / Entity / liên hệ B2B |
| `blog.html` | Bổ sung `<meta name="robots" content="noindex, follow">` | Tránh trùng lặp index với `/blog/` | Sạch index |
| `lien-he/index.html` | Thêm mới trang Liên hệ & form soạn báo giá minh bạch | Thiếu trang NAP/ContactPage độc lập | Tăng trust, GEO ContactPage & chuyển đổi |
| `robots.txt` | Phân tách 3 nhóm bot (Search / AI Retrieval / AI Training) | Minh bạch chính sách crawler, giữ đọc `noindex` cho template | Chuẩn SEO & AI Search |
| `llms.txt` | Thêm mới bản đồ ngắn gọn thương hiệu & sản phẩm | Hỗ trợ AI agent hiểu cấu trúc website | Bổ sung GEO |
| `admin.html` & `tools/prerender.js` | Thống nhất `buildSitemapXml()` / `buildSitemap()` | Khắc phục 2 định dạng sitemap lệch nhau | Đồng nhất `<loc>` + `<lastmod>` (gồm `/lien-he/`) |

## 2. Số liệu đo lường dung lượng thực tế (Before vs After)

| Tài nguyên tải trên trang Public | Trước Redesign | Sau Redesign | Thay đổi |
|---|---:|---:|---:|
| Public JS (`site.js` trên SP/Blog/Landing) | 200.663 B (195.96 KiB) / **46.59 KiB gzip** | 13.974 B (13.65 KiB) / **4.07 KiB gzip** | **-93.0% raw / -91.3% gzip** |
| Public JS (`site.js` + `contact-form.js` trên `/` & `/lien-he/`) | 200.663 B / **46.59 KiB gzip** | 17.087 B (16.69 KiB) / **4.94 KiB gzip** | **-91.5% raw / -89.4% gzip** |
| Public CSS (tổng 4 file modular) | 34.499 B (33.69 KiB) + JS-injected CSS | 35.524 B (34.69 KiB) / **6.51 KiB gzip** | Sạch, không `!important` hack |
| Thumbnails cho card/gallery (83 ảnh) | 7.51 MB (ảnh gốc) | **2.23 MB** (`assets/thumbs/`) | **-70.3%** dung lượng ảnh card |
| Third-party requests khi tải trang | GTM + `api.ipify.org` + `ipapi.co` | **Chỉ GTM (`GTM-WMSC3TD7`)** | Loại bỏ 2 request IP thừa |

> **Lưu ý trung thực về Core Web Vitals & Lighthouse:** Môi trường sandbox không có mạng/Lighthouse CLI và dữ liệu field (CrUX) chỉ có sau khi triển khai trên domain thật. Do đó báo cáo này chỉ ghi nhận số liệu **đo thực tế cục bộ** (bytes/gzip/DOM/screenshots) và khuyến nghị chạy PageSpeed Insights & Lighthouse Mobile/Desktop sau khi đẩy lên GitHub Pages.
