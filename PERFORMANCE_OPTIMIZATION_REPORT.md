# PERFORMANCE OPTIMIZATION REPORT — hoacaiaodaibieu.vn (V5.0)

## 1. Bảng so sánh tài nguyên trước & sau V5.0 (đo thực tế cục bộ)

| Tài nguyên | Trước V5.0 (V4) | Sau V5.0 | Cải thiện |
|---|---:|---:|---|
| CSS render-blocking trên mọi trang | **4 request** (36.86 KiB raw / 6.99 KiB gzip) | **1 request** `bundle.min.css` (**29.90 KiB raw / 5.89 KiB gzip**) | **-75% HTTP request, -15.7% gzip** |
| Public JS chính (`site.min.js`) | 15.82 KiB raw / 4.50 KiB gzip *(V5 source)* | **13.60 KiB raw / 4.06 KiB gzip** *(so với `cms-core.js` cũ `46.59 KiB`: **-91.3%**)* | Gọn, nhanh, zero-dep |
| Form JS (`contact-form.min.js`) | 3.04 KiB raw / 1.22 KiB gzip | **2.52 KiB raw / 1.12 KiB gzip** | -8.2% gzip |
| Ảnh bị lệch tỷ lệ `width`/`height` | **23 ảnh** | **0 ảnh** (đọc tự động từ `tools/image-dims.json` — 222 ảnh) | **Đạt 100%** |
| Ảnh Hero LCP trang chủ | Chỉ 1 file `800px` | **`srcset` (`560w` + `800w`) + `fetchpriority="high" decoding="sync"`** | Mobile tải nhẹ hơn |
| Request bên thứ ba | Chỉ `GTM-WMSC3TD7` | Chỉ `GTM-WMSC3TD7` | Giữ nguyên tracking |

## 2. Thay đổi cụ thể trong source code
- **`tools/image-dims.json`:** Tạo bản đồ kích thước gốc chính xác của toàn bộ 222 ảnh (`uploads` + `thumbs`).
- **`tools/build-static.js`:**
  - Tích hợp hàm `minifyCss()` & `minifyJs()` zero-dependency tự sinh `assets/css/bundle.min.css`, `assets/js/site.min.js`, `assets/js/contact-form.min.js` ở mỗi lần build (giữ nguyên các file nguồn `tokens/base/components/pages.css`, `site.js`, `contact-form.js` để dễ bảo trì).
  - Áp dụng kích thước thật chính xác cho **mọi** thẻ `<img>` (hero, card, gallery, thumbnail, blog hero, ảnh trong bài viết) + `loading="lazy" decoding="async"` cho ảnh dưới màn hình đầu.
  - Bổ sung `srcset` + `sizes` cho ảnh Hero LCP trang chủ.

## 3. Lưu ý giới hạn GitHub Pages
- GitHub Pages thuần không hỗ trợ chỉnh sửa `.htaccess`, Nginx, Brotli tùy chỉnh hoặc `Cache-Control` header riêng. Các tối ưu trong V5.0 đều hoạt động trực tiếp trên GitHub Pages mà không tạo file cấu hình server vô hiệu.
- **Chưa kiểm tra được:** Điểm PageSpeed Insights online & Core Web Vitals thực tế (CrUX) — cần chạy lại trên `https://pagespeed.web.dev/` sau khi đẩy bản V5.0 lên domain thật.
