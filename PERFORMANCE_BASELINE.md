# PERFORMANCE BASELINE — hoacaiaodaibieu.vn (V5.0)

> **Lưu ý trung thực về dữ liệu:** Môi trường sandbox hiện tại không có kết nối Internet và chưa cài `lighthouse` CLI nên **không thể chạy trực tiếp `pagespeed.web.dev` hoặc truy xuất Chrome UX Report (CrUX) field data**. Báo cáo này ghi nhận **đo lường cục bộ có kiểm chứng** trước khi tối ưu V5.0 (từ bản V4 và bản gốc ban đầu) — **không tự tạo điểm Lighthouse hay Core Web Vitals giả**.

## 1. Số liệu tài nguyên trước V5.0 (đo thực tế cục bộ)
| Hạng mục | Bản gốc (trước V2) | Bản V4 (trước V5.0) | Ghi chú |
|---|---:|---:|---|
| Số request CSS trên trang public | 1 (`site.css` + style tiêm JS) | **4 request riêng** | `tokens`, `base`, `components`, `pages` |
| Public CSS transfer size | 33.69 KiB raw | 36.86 KiB raw / **6.99 KiB gzip** | Chưa gộp/minify |
| Public JS transfer size | 195.96 KiB raw / **46.59 KiB gzip** (`cms-core.js`) | 13.65 KiB raw / **4.07 KiB gzip** (`site.js`) | Chưa minify |
| `contact-form.js` (`/` & `/lien-he/`) | — | 3.04 KiB raw / **1.22 KiB gzip** | Chưa minify |
| Ảnh card / thumbnail (83 ảnh) | 7.51 MB (ảnh gốc) | 2.23 MB (`assets/thumbs/`) | Đã tạo thumbnail 560px |
| Lỗi sai lệch tỷ lệ `width`/`height` ảnh | Chưa đo | **23 ảnh lệch aspect-ratio** | Ảnh banner 16:9 gắn `560×420` / `1000×750` |
| Lỗi ARIA (`role="tablist"`) | Có | **Có trên `/` và `/blog/`** | Nút lọc không có `role="tab"`/`tabpanel` |
| Drawer di động khi đóng | Chưa có `inert` | **Thiếu `inert`/`aria-hidden`** | Tạo 2 `<nav>` trùng trong A11y tree |
| Gallery chính sản phẩm | `<div>` | **`<div>` không mở được bằng bàn phím** | Trên 8 trang sản phẩm |

## 2. Xếp hạng nguyên nhân ảnh hưởng hiệu suất & trợ năng trước V5.0
1. **Critical:** Lỗi ARIA `role="tablist"` thiếu con `role="tab"` trên `/` và `/blog/` (đã được PageSpeed cảnh báo).
2. **Critical:** Drawer di động thiếu `inert` / `aria-hidden` khiến điều hướng trùng trong cây trợ năng & focus bàn phím bị lọt ra ngoài màn hình.
3. **High:** 4 file CSS render-blocking riêng lẻ thay vì 1 file gộp & minify.
4. **High:** 23 ảnh bị khai báo `width`/`height` lệch tỷ lệ gốc (gây cảnh báo layout/aspect-ratio).
5. **High:** Ảnh Hero LCP trên trang chủ chưa có `srcset` để thiết bị mobile tải bản `560w`.
6. **Medium:** Gallery chính là `<div>` thay vì `<button>` native trên 8 trang sản phẩm.
7. **Medium:** Nhảy cấp heading `H1 → H3` trên `/blog/` và `/lien-he/`.
8. **Medium:** `site.js` & `contact-form.js` chưa được minify.
9. **Low:** Tuyên bố `"chống trầy"` còn sót trong `assets/data.json` (`bang-ten-the-ten`).
10. **Low:** 3 URL legacy vẫn còn 9 ảnh hỏng/trang (Nhóm B — chờ dữ liệu Google Search Console).

## 3. Hạng mục cần đo online sau khi deploy
- Chạy **PageSpeed Insights Mobile & Desktop** cho: `/`, `/hoa-cai-ao-dai-bieu/`, `/hoa-cai-ao-su-kien/`, `/huy-hieu-tron/`, `/bang-ten-the-ten/`, `/sanpham/hoa-cai-ao-dai-bieu-no-8-canh/`, `/sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/`, `/blog/hoa-cai-ao-dai-bieu-co-nhung-mau-nao/`, `/lien-he/`.
- Theo dõi **CrUX Field Data** (phân vị 75) trong Google Search Console sau khi đủ lưu lượng.
