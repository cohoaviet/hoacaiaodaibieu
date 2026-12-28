# UI/UX REDESIGN REPORT — hoacaiaodaibieu.vn

## 1. Hệ thống thiết kế (Design System)
- **Định hướng:** Trang trọng, chuẩn mực B2B / Đại hội / Hội nghị / Doanh nghiệp; loại bỏ cảm giác rối mắt, lạm dụng emoji và hiệu ứng rung (`chvShake`).
- **Bảng màu thương hiệu:** Đỏ đô `#8B1E24`, Đỏ đậm `#5F1317`, Đỏ nhạt `#FAF3F3`, Vàng đồng `#C59A3D`, Vàng nhạt `#FDF8EC`, Xanh Zalo `#0068FF`, Nền trắng ngà `#FAF9F7`, Card `#FFFFFF`, Chữ chính `#1C1917`, Chữ phụ `#57534E`, Viền `#E7E2DC`.
- **Typography:** Hệ sans-serif chuẩn hệ thống (`system-ui`, `Segoe UI`, `Roboto`), `16px` / `line-height: 1.65–1.75`, **không phụ thuộc CDN font ngoài**.
- **Icon:** SVG nội tuyến đồng nét, nhẹ, không tải thư viện icon ngoài.
- **Tổ chức CSS modular:** `tokens.css` (1.62 KiB), `base.css` (2.95 KiB), `components.css` (13.42 KiB), `pages.css` (16.71 KiB).

## 2. Cải tiến bố cục chính
- **Header 1 tầng sạch sẽ:** Thay 3 thanh header/pill cũ bằng Topbar gọn + Sticky Header 1 hàng (Logo | 7 mục điều hướng | Tìm kiếm | Báo giá Zalo). Mobile dùng drawer trượt phải + thanh sticky bottom 3 nút (`Gọi HN`, `Gọi HCM`, `Zalo`).
- **Trang chủ (`/`):** Hero 2 cột với collage ảnh thực tế (ảnh chính đỏ đô `hoa-cai-ao-dai-bieu-banner-cohoaviet.webp`) → Trust strip 4 cột → 4 danh mục dẫn thẳng về 4 landing page → Grid 8 sản phẩm có tab lọc + ô tìm kiếm nhanh → Quy trình đặt hàng 4 bước → 4 bài blog → Khu vực 2 cơ sở + Form soạn yêu cầu báo giá Zalo/Email minh bạch → Footer 4 cột cân đối.
- **Trang sản phẩm (`/sanpham/{slug}/`):** Above-the-fold 2 cột (Gallery ảnh lớn + thumbnail strip + Lightbox có phím mũi tên & Escape bên trái; Breadcrumb + H1 + Mô tả + Bảng quy cách + CTA Zalo/HN/HCM bên phải) → Nội dung chi tiết đầy đủ từ `data.json` + sidebar cố định → FAQ accordion `<details><summary>` → 4 sản phẩm liên quan.
- **Trang Landing Page (`/{slug}/`):** Hero nền đỏ đô trang trọng + Trust strip + Nội dung chi tiết giữ nguyên + FAQ `<details>` + 4 sản phẩm liên quan.
- **Trang Blog (`/blog/` & `/blog/{slug}/`):** Bộ lọc chủ đề + tìm kiếm + Geo Direct Answer Box + nội dung đầy đủ + FAQ `<details>` + sản phẩm gợi ý & bài viết khác.
- **Trang Liên hệ mới (`/lien-he/`):** 2 cơ sở HN & TP.HCM, liên kết Google Maps, MST `0107346603`, email chuẩn `hoacaiaodaibieu@gmail.com`, form soạn yêu cầu báo giá rõ ràng (không giả lập gửi backend).

## 3. Khả năng truy cập (Accessibility)
- Có `.skip-link` bỏ qua điều hướng, `:focus-visible` màu vàng đồng rõ ràng, `aria-label` đầy đủ cho nút icon/nav/gallery/lightbox, bảng bọc `.table-scroll` cuộn ngang trên mobile, FAQ `<details>` hoạt động không cần JS, 100% ảnh có `alt` mô tả và `width`/`height`.
