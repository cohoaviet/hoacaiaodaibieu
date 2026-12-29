# ACCESSIBILITY & AI AGENT REPORT — hoacaiaodaibieu.vn (V5.0)

> Mục tiêu: Sửa triệt để lỗi PageSpeed ARIA (`Certain ARIA roles must contain particular children`) và chuẩn hóa cây trợ năng (Accessibility Tree) cho người dùng bàn phím, trình đọc màn hình lẫn AI Agents.

## 1. Các lỗi ARIA & Accessibility đã sửa
| # | Lỗi ban đầu | File / Phạm vi | Cách sửa chuẩn | Kiểm thử thực tế (Chrome) |
|---|---|---|---|---|
| 1 | **`<div class="filter-tabs" role="tablist">`** thiếu phần tử con `role="tab"`/`tabpanel` | `index.html`, `blog/index.html`, `tools/build-static.js`, `assets/js/site.js` | Đổi sang **`role="group"`**, gắn **`aria-pressed="true"/"false"`** cho từng nút lọc, thêm `<p id="filter-results-status" role="status" aria-live="polite" aria-atomic="true">` (và `#blog-results-status` trên `/blog/`) | **Đạt:** `roleGroup: "group"`, click `"Huy hiệu"` → `aria-pressed="true"`, status `"Hiển thị 2 sản phẩm"` |
| 2 | **Drawer di động đang đóng vẫn focus được & trùng `<nav>` trong A11y tree** | Toàn bộ 19 trang (`build-static.js`, `site.js`) | Gắn **`inert aria-hidden="true"`** mặc định trên `<aside class="mobile-drawer" id="mobileDrawer">`; đồng bộ `aria-expanded` trên nút mở menu; chuyển focus vào nút đóng khi mở & trả focus khi đóng | **Đạt:** `initInert: true`, `openInert: false`, `closeInert: true` |
| 3 | **Khung ảnh sản phẩm chính là `<div>` click được** | 8 trang `/sanpham/*` (`build-static.js`, `pages.css`, `site.js`) | Đổi sang **`<button type="button" class="gallery-main" aria-label="Phóng to ảnh sản phẩm">`** native HTML; gắn `aria-pressed` trên từng nút thumbnail | **Đạt:** `galleryTag: "BUTTON"`, `thumb1Pressed: "true"` |
| 4 | **Lightbox đóng không trả focus** | `assets/js/site.js` | Ghi nhận `lbTrigger` khi mở modal `role="dialog"`, focus nút đóng khi mở, trả focus về nút kích hoạt khi đóng bằng nút hoặc `Escape` | **Đã sửa và kiểm thử** |
| 5 | **Nhảy cấp Heading (`H1 → H3`)** | `blog/index.html`, `lien-he/index.html` | Bổ sung `<h2 class="sr-only">Danh sách bài viết</h2>` trên `/blog/`; nâng tiêu đề branch/form trên `/lien-he/` từ `<h3>` lên `<h2>` (giữ nguyên hiển thị) | **Đạt:** 0 heading skips trên 19/19 trang |

## 2. Kết quả quét toàn website (19/19 trang live)
- Lỗi ARIA `role="tablist"`: **`0`**
- Drawer thiếu `inert`/`aria-hidden`: **`0`**
- Heading level skips: **`0`**
- Duplicate `<nav aria-label>`: **`0`**
- `<button>` thiếu accessible name: **`0`**
- `<input>/<select>/<textarea>` thiếu `<label>`: **`0`**
- Ảnh thiếu `alt` hoặc `width`/`height`: **`0`**

## 3. Hạng mục chưa kiểm tra được
- Chưa chạy được `axe-core` / Lighthouse Accessibility online trong môi trường không có Internet; khuyến nghị xác nhận lại trên `https://pagespeed.web.dev/` ngay sau khi deploy.
