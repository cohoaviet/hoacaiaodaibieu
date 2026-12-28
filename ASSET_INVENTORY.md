# ASSET INVENTORY — hoacaiaodaibieu.vn

> **Phạm vi kiểm tra:** Toàn bộ `assets/uploads/`, `favicon.ico`, `assets/css/`, `assets/js/` và đối chiếu chéo với tất cả 28 file HTML, `assets/data.json`, `site.webmanifest`.  
> **Trạng thái:** Chỉ kiểm kê & phân tích, **chưa xóa hoặc sửa bất kỳ file ảnh nào**.

---

## 1. Tổng quan tài nguyên

| Thư mục / Nhóm | Số file | Dung lượng | Ghi chú |
|---|---:|---:|---|
| `assets/uploads/` — ảnh `.webp` | **135** | ~12.21 MB | Kích thước tối đa 1000×750px, không có file > 1400px |
| `assets/uploads/` — icon `.png` | **4** | ~0.13 MB | `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` |
| **Tổng `assets/uploads/`** | **139** | **12.34 MB** | — |
| `favicon.ico` (thư mục gốc) | 1 | 4.3 KB | Dùng chung cho toàn site |
| `assets/css/site.css` | 1 | 33.7 KB | 1.700 dòng, **không dùng `url(...)` / font ngoài** |
| `assets/css/admin.css` | 1 | 12.2 KB | Chỉ dùng cho `admin.html` & `ads-tracker.html` |
| `assets/js/cms-core.js` | 1 | 196.0 KB | 3.954 dòng (nặng do gộp cả admin CMS) |
| `assets/data.json` | 1 | 173.8 KB | Kho dữ liệu JSON v4.2 |

### Phân bổ ảnh theo nhóm sản phẩm
| Nhóm | Tổng file | Đang dùng | Mồ côi (`ORPHAN`) | Dung lượng |
|---|---:|---:|---:|---:|
| `bang-ten-the-ten` | 15 | 15 | 0 | 0.87 MB |
| `favicons/pwa-icons` | 4 | 4 | 0 | 0.13 MB |
| `hoa-cai-ao-chung/blog` | 6 | 5 | 1 | 0.63 MB |
| `hoa-cai-ao-su-kien` | 3 | 3 | 0 | 0.28 MB |
| `hoa-hong-8cm` | 17 | 9 | 8 | 1.14 MB |
| `hoa-hong-do` | 21 | 12 | 9 | 1.56 MB |
| `huy-hieu-la-co` | 2 | 2 | 0 | 0.18 MB |
| `huy-hieu-tron` | 16 | 14 | 2 | 1.27 MB |
| `no-8-canh` | 24 | 11 | 13 | 2.90 MB |
| `no-xep-ly` | 31 | 12 | 19 | 3.38 MB |
| **Tổng cộng** | **139** | **87** | **52** | **12.34 MB** |

> **Đánh giá hiệu suất ảnh:** 52 file ảnh mồ côi chiếm **4.71 MB (38.2%)** tổng dung lượng `assets/uploads/`. Nếu dọn gọn sau khi xác nhận không dùng ở nơi khác, repo giảm gần 40% dung lượng ảnh.

---

## 2. Phát hiện 6 cặp ảnh trùng lặp tuyệt đối (cùng MD5)

| Nhóm | File A | File B | Dung lượng | Đề xuất |
|---|---|---|---|---|
| `DUP-1` | `hoa-cai-ao-dai-bieu-cohoaviet-hoa-hong-8cm.webp` (đang dùng) | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-002.webp` (đang dùng) | 95.3 KB | Chuẩn hóa về 1 tên ở phase refactor dữ liệu |
| `DUP-2` | `hoa-cai-ao-dai-bieu-cohoaviet-hoa-hong-do-duoi-nheo.webp` (đang dùng) | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-008.webp` (đang dùng) | 120.6 KB | Chuẩn hóa về 1 tên |
| `DUP-3` | `hoa-cai-ao-dai-bieu-cohoaviet-hoa-hong-do.webp` (đang dùng) | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-015.webp` (**mồ côi**) | 64.6 KB | Có thể xóa bản mồ côi sau xác nhận |
| `DUP-4` | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh-ket-hop.webp` (đang dùng) | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp` (đang dùng) | 177.0 KB | Chuẩn hóa về 1 tên |
| `DUP-5` | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh-tuy-chinh.webp` (**mồ côi**) | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-020.webp` (**mồ côi**) | 109.0 KB | Có thể lưu trữ/archive |
| `DUP-6` | `hoa-cai-ao-dai-bieu-cohoaviet-no-xep-ly.webp` (**mồ côi**) | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-028.webp` (**mồ côi**) | 88.7 KB | Có thể lưu trữ/archive |

---

## 3. Ảnh nặng nhất (Top 10 cần tối ưu nén thêm nếu cần)

| # | File | Dung lượng | Kích thước | Trạng thái |
|---|---|---:|---|---|
| 1 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-003.webp` | 258.8 KB | 1000×750 | Đang dùng |
| 2 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-014.webp` | 234.1 KB | 1000×750 | Mồ côi |
| 3 | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh.webp` | 214.9 KB | 1000×750 | Đang dùng |
| 4 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-001.webp` | 212.7 KB | 1000×750 | Mồ côi |
| 5 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-024.webp` | 201.7 KB | 1000×750 | Mồ côi |
| 6 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-025.webp` | 193.6 KB | 1000×750 | Mồ côi |
| 7 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-002.webp` | 191.6 KB | 1000×750 | Đang dùng |
| 8 | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh-ket-hop.webp` | 177.0 KB | 1000×750 | Đang dùng (DUP-4) |
| 9 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp` | 177.0 KB | 1000×750 | Đang dùng (DUP-4) |
| 10 | `hoa-cai-ao-dai-bieu-cohoaviet-page.webp` | 165.0 KB | 1000×563 | Đang dùng trong `data.json` |

> **Nhận xét:** 100% ảnh sản phẩm đang hiển thị có thể giữ nguyên chất lượng hoặc tái nén nhẹ (`q=78`) để đưa các ảnh > 150 KB xuống ~80–120 KB, cải thiện LCP/trang chi tiết. Đồng thời nên tạo **phiên bản thumbnail 400–600px** (hoặc `srcset`) cho thẻ card ở trang chủ.

---

## 4. Các đường dẫn ảnh BỊ LỖI / KHÔNG TỒN TẠI (Missing Refs)

> **Tin vui:** Cả **18/18 URL live trong `sitemap.xml` đều KHÔNG có ảnh lỗi 404**. Toàn bộ lỗi nằm ở **3 trang legacy**, `admin.html` và chuỗi ví dụ trong `cms-core.js`.

| Đường dẫn bị thiếu | Nơi tham chiếu | Phân loại |
|---|---|---|
| `assets/uploads/bang-ten-the-ten-cohoaviet-1-2.webp`, `-2.webp`, `-3.webp`, `-4.webp`, `-5.webp`, `-6.webp` | `sanpham/bang-ten-the-ten/index.html` | Trang legacy (6 ảnh hỏng) |
| `assets/uploads/huy-hieu-la-co-chu-nhat-cohoaviet-1.jpg`, `-2.jpg`, `-3.jpg`, `-1.webp`, `-4.webp`, `-5.webp`, `-6.webp` | `sanpham/huy-hieu-la-co-chu-nhat/index.html` (+ 2 legacy khác) | Trang legacy (7 ảnh hỏng) |
| `assets/uploads/huy-hieu-tron-cohoaviet-1-2.webp`, `-2.webp`, `-3.webp`, `-4.webp`, `-5.webp`, `-6.webp` | `sanpham/huy-hieu-tron/index.html` | Trang legacy (6 ảnh hỏng) |
| `assets/uploads/hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-1.webp` | 3 trang legacy | Trang legacy |
| `assets/uploads/hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-1.webp` | 3 trang legacy + `cms-core.js` | Legacy + mẫu mặc định |
| `assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet-1.webp` | `admin.html` | Ảnh lỗi trong giao diện quản trị |
| `assets/uploads/hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-1.webp`, `hoa-cai-ao-dai-bieu-hoacaiaodaibieu-1.webp`, `ten-anh-seo.webp`, `ten-file.webp`, `...` | `assets/js/cms-core.js` / `admin.html` | Chuỗi ví dụ / fallback cũ |

---

## 5. Kiểm tra chất lượng HTML thẻ `<img>` trên 18 trang live

- **Thuộc tính `alt`:** Đạt **100%** (0 ảnh thiếu `alt` trên toàn bộ 18 URL live).
- **Thuộc tính `width`/`height`:** Đạt **100%** (0 ảnh thiếu kích thước → giảm CLS).
- **Lazy loading:** Đang áp dụng `loading="lazy"` cho ảnh dưới fold, `fetchpriority="high"` cho ảnh LCP đầu tiên.
- **Lưu ý template:** `post-detail.html` và `blog-detail.html` có 1 ảnh placeholder thiếu `alt` trước khi JS hydrate — cần đảm bảo prerender luôn điền đầy đủ.
- **Ảnh chỉ có trong `data.json` (`USED (data)`):** 4 file `*-page.webp` (`bang-ten-the-ten-cohoaviet-page.webp`, `hoa-cai-ao-dai-bieu-cohoaviet-page.webp`, `hoa-cai-ao-su-kien-cohoaviet-page.webp`, `huy-hieu-tron-in-logo-cohoaviet-page.webp`) và `hoa-cai-ao-su-kien-cohoaviet-1.webp` có tham chiếu trong `assets/data.json` nhưng không xuất hiện trực tiếp trong HTML prerender hiện tại — nên rà soát xem có muốn tận dụng làm Hero banner đẹp hơn ở redesign không.

---

## 6. Bảng kiểm kê đầy đủ 139 file trong `assets/uploads/`

> **Chú thích trạng thái:**  
> - `USED (data+html)`: Có mặt trong cả `assets/data.json` và ít nhất 1 file HTML.  
> - `USED (html)`: Chỉ tham chiếu trực tiếp trong HTML/manifest/meta (favicon, icon, banner cứng).  
> - `USED (data)`: Chỉ có tham chiếu trong `assets/data.json` (chưa thấy render ra HTML tĩnh).  
> - `ORPHAN`: Không tìm thấy tham chiếu ở bất kỳ file nào (kể cả tìm theo tên không có tiền tố).

| # | Tên file | Đuôi | KB | Kích thước | Số file tham chiếu | Trạng thái | Trùng MD5 |
|---:|---|---|---:|---|---:|---|---|
| 1 | `apple-touch-icon.png` | .png | 16.8 | 180×180 | 27 | USED (html) | - |
| 2 | `bang-ten-the-ten-banner-cohoaviet.webp` | .webp | 45.0 | 800×600 | 1 | USED (html) | - |
| 3 | `bang-ten-the-ten-cohoaviet-1.webp` | .webp | 35.8 | 800×450 | 4 | USED (data+html) | - |
| 4 | `bang-ten-the-ten-cohoaviet-page.webp` | .webp | 56.3 | 1000×563 | 1 | USED (data) | - |
| 5 | `bang-ten-the-ten-nhan-vien-cohoaviet-001.webp` | .webp | 47.3 | 1000×750 | 3 | USED (data+html) | - |
| 6 | `bang-ten-the-ten-nhan-vien-cohoaviet-002.webp` | .webp | 56.3 | 1000×750 | 3 | USED (data+html) | - |
| 7 | `bang-ten-the-ten-nhan-vien-cohoaviet-003.webp` | .webp | 144.1 | 1000×750 | 3 | USED (data+html) | - |
| 8 | `bang-ten-the-ten-nhan-vien-cohoaviet-005.webp` | .webp | 42.1 | 1000×750 | 3 | USED (data+html) | - |
| 9 | `bang-ten-the-ten-nhan-vien-cohoaviet-006.webp` | .webp | 54.2 | 1000×750 | 2 | USED (data+html) | - |
| 10 | `bang-ten-the-ten-nhan-vien-cohoaviet-007.webp` | .webp | 50.0 | 1000×750 | 2 | USED (data+html) | - |
| 11 | `bang-ten-the-ten-nhan-vien-cohoaviet-008.webp` | .webp | 58.3 | 1000×750 | 2 | USED (data+html) | - |
| 12 | `bang-ten-the-ten-nhan-vien-cohoaviet-009.webp` | .webp | 75.4 | 1000×750 | 2 | USED (data+html) | - |
| 13 | `bang-ten-the-ten-nhan-vien-cohoaviet-010.webp` | .webp | 65.8 | 1000×750 | 2 | USED (data+html) | - |
| 14 | `bang-ten-the-ten-nhan-vien-cohoaviet-011.webp` | .webp | 65.8 | 1000×750 | 10 | USED (data+html) | - |
| 15 | `bang-ten-the-ten-nhan-vien-cohoaviet-012.webp` | .webp | 50.6 | 1000×750 | 2 | USED (data+html) | - |
| 16 | `bang-ten-the-ten-nhan-vien-cohoaviet-baner.webp` | .webp | 46.6 | 1000×563 | 2 | USED (data+html) | - |
| 17 | `favicon-32x32.png` | .png | 1.2 | 32×32 | 27 | USED (html) | - |
| 18 | `hoa-cai-ao-dai-bieu-banner-cohoaviet.webp` | .webp | 105.1 | 800×450 | 21 | USED (data+html) | - |
| 19 | `hoa-cai-ao-dai-bieu-blog-cohoaviet-1.webp` | .webp | 78.1 | 800×450 | 7 | USED (data+html) | - |
| 20 | `hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp` | .webp | 104.2 | 800×640 | 10 | USED (data+html) | - |
| 21 | `hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet.webp` | .webp | 100.0 | 800×600 | 0 | ORPHAN | - |
| 22 | `hoa-cai-ao-dai-bieu-cohoaviet-1.webp` | .webp | 90.1 | 800×450 | 3 | USED (data+html) | - |
| 23 | `hoa-cai-ao-dai-bieu-cohoaviet-hoa-hong-8cm.webp` | .webp | 95.3 | 1000×750 | 2 | USED (data+html) | DUP-1 |
| 24 | `hoa-cai-ao-dai-bieu-cohoaviet-hoa-hong-do-duoi-nheo.webp` | .webp | 120.6 | 1000×750 | 7 | USED (data+html) | DUP-2 |
| 25 | `hoa-cai-ao-dai-bieu-cohoaviet-hoa-hong-do.webp` | .webp | 64.6 | 1000×750 | 2 | USED (data+html) | DUP-3 |
| 26 | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh-ket-hop.webp` | .webp | 177.0 | 1000×750 | 2 | USED (data+html) | DUP-4 |
| 27 | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh-tuy-chinh.webp` | .webp | 109.0 | 1000×750 | 0 | ORPHAN | DUP-5 |
| 28 | `hoa-cai-ao-dai-bieu-cohoaviet-no-8-canh.webp` | .webp | 214.9 | 1000×750 | 2 | USED (data+html) | - |
| 29 | `hoa-cai-ao-dai-bieu-cohoaviet-no-xep-ly-duoi-nheo.webp` | .webp | 132.7 | 1000×750 | 0 | ORPHAN | - |
| 30 | `hoa-cai-ao-dai-bieu-cohoaviet-no-xep-ly.webp` | .webp | 88.7 | 1000×750 | 0 | ORPHAN | DUP-6 |
| 31 | `hoa-cai-ao-dai-bieu-cohoaviet-page.webp` | .webp | 165.0 | 1000×563 | 1 | USED (data) | - |
| 32 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-001.webp` | .webp | 102.4 | 1000×750 | 3 | USED (data+html) | - |
| 33 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-002.webp` | .webp | 95.3 | 1000×750 | 3 | USED (data+html) | DUP-1 |
| 34 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-003.webp` | .webp | 77.9 | 1000×750 | 14 | USED (data+html) | - |
| 35 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-004.webp` | .webp | 54.5 | 1000×750 | 2 | USED (data+html) | - |
| 36 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-005.webp` | .webp | 77.2 | 1000×750 | 2 | USED (data+html) | - |
| 37 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-006.webp` | .webp | 93.3 | 1000×750 | 2 | USED (data+html) | - |
| 38 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-007.webp` | .webp | 34.0 | 1000×750 | 2 | USED (data+html) | - |
| 39 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-008.webp` | .webp | 82.2 | 1000×750 | 2 | USED (data+html) | - |
| 40 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-009.webp` | .webp | 70.2 | 1000×750 | 0 | ORPHAN | - |
| 41 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-010.webp` | .webp | 57.4 | 1000×750 | 0 | ORPHAN | - |
| 42 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-011.webp` | .webp | 86.8 | 1000×750 | 0 | ORPHAN | - |
| 43 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-012.webp` | .webp | 85.2 | 1000×750 | 0 | ORPHAN | - |
| 44 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-013.webp` | .webp | 42.3 | 1000×750 | 0 | ORPHAN | - |
| 45 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-014.webp` | .webp | 40.7 | 1000×750 | 0 | ORPHAN | - |
| 46 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-015.webp` | .webp | 50.2 | 1000×750 | 0 | ORPHAN | - |
| 47 | `hoa-cai-ao-dai-bieu-hoa-hong-8cm-cohoaviet-016.webp` | .webp | 24.9 | 1000×750 | 0 | ORPHAN | - |
| 48 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-001.webp` | .webp | 56.2 | 1000×750 | 2 | USED (data+html) | - |
| 49 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-002.webp` | .webp | 52.3 | 1000×750 | 2 | USED (data+html) | - |
| 50 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-003.webp` | .webp | 95.4 | 1000×750 | 2 | USED (data+html) | - |
| 51 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-004.webp` | .webp | 108.2 | 1000×750 | 2 | USED (data+html) | - |
| 52 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-005.webp` | .webp | 69.4 | 1000×750 | 0 | ORPHAN | - |
| 53 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-006.webp` | .webp | 90.7 | 1000×750 | 0 | ORPHAN | - |
| 54 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-007.webp` | .webp | 126.2 | 1000×750 | 2 | USED (data+html) | - |
| 55 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-008.webp` | .webp | 120.6 | 1000×750 | 4 | USED (data+html) | DUP-2 |
| 56 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-009.webp` | .webp | 39.8 | 1000×750 | 2 | USED (data+html) | - |
| 57 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-010.webp` | .webp | 49.3 | 1000×750 | 2 | USED (data+html) | - |
| 58 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-011.webp` | .webp | 92.8 | 1000×750 | 0 | ORPHAN | - |
| 59 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-012.webp` | .webp | 49.5 | 1000×750 | 0 | ORPHAN | - |
| 60 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-013.webp` | .webp | 50.5 | 1000×750 | 2 | USED (data+html) | - |
| 61 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-014.webp` | .webp | 115.2 | 1000×750 | 0 | ORPHAN | - |
| 62 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-015.webp` | .webp | 64.6 | 1000×750 | 0 | ORPHAN | DUP-3 |
| 63 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-016.webp` | .webp | 65.8 | 1000×750 | 0 | ORPHAN | - |
| 64 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-017.webp` | .webp | 40.0 | 1000×750 | 0 | ORPHAN | - |
| 65 | `hoa-cai-ao-dai-bieu-hoa-hong-do-cohoaviet-018.webp` | .webp | 46.1 | 1000×750 | 0 | ORPHAN | - |
| 66 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-001.webp` | .webp | 212.7 | 1000×750 | 0 | ORPHAN | - |
| 67 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-002.webp` | .webp | 191.6 | 1000×750 | 2 | USED (data+html) | - |
| 68 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-003.webp` | .webp | 258.8 | 1000×750 | 2 | USED (data+html) | - |
| 69 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-004.webp` | .webp | 83.9 | 1000×750 | 2 | USED (data+html) | - |
| 70 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-005.webp` | .webp | 99.7 | 1000×750 | 0 | ORPHAN | - |
| 71 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-006.webp` | .webp | 146.3 | 1000×750 | 5 | USED (data+html) | - |
| 72 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-007.webp` | .webp | 110.7 | 1000×750 | 2 | USED (data+html) | - |
| 73 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-008.webp` | .webp | 99.9 | 1000×750 | 4 | USED (data+html) | - |
| 74 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-009.webp` | .webp | 111.5 | 1000×750 | 0 | ORPHAN | - |
| 75 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-010.webp` | .webp | 177.0 | 1000×750 | 12 | USED (data+html) | DUP-4 |
| 76 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-011.webp` | .webp | 45.9 | 1000×750 | 0 | ORPHAN | - |
| 77 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-012.webp` | .webp | 108.9 | 1000×750 | 0 | ORPHAN | - |
| 78 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-013.webp` | .webp | 109.1 | 1000×750 | 0 | ORPHAN | - |
| 79 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-014.webp` | .webp | 47.9 | 1000×750 | 0 | ORPHAN | - |
| 80 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-015.webp` | .webp | 99.0 | 1000×750 | 0 | ORPHAN | - |
| 81 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-016.webp` | .webp | 148.0 | 1000×750 | 0 | ORPHAN | - |
| 82 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-017.webp` | .webp | 77.0 | 1000×750 | 0 | ORPHAN | - |
| 83 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-018.webp` | .webp | 52.1 | 1000×750 | 2 | USED (data+html) | - |
| 84 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-019.webp` | .webp | 109.1 | 1000×750 | 2 | USED (data+html) | - |
| 85 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-020.webp` | .webp | 109.0 | 1000×750 | 0 | ORPHAN | DUP-5 |
| 86 | `hoa-cai-ao-dai-bieu-no-8-canh-cohoaviet-021.webp` | .webp | 69.8 | 1000×750 | 0 | ORPHAN | - |
| 87 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-001.webp` | .webp | 94.3 | 1000×750 | 0 | ORPHAN | - |
| 88 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-002.webp` | .webp | 99.7 | 1000×750 | 0 | ORPHAN | - |
| 89 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-003.webp` | .webp | 137.7 | 1000×750 | 2 | USED (data+html) | - |
| 90 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-004.webp` | .webp | 99.0 | 1000×750 | 0 | ORPHAN | - |
| 91 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-005.webp` | .webp | 96.4 | 1000×750 | 2 | USED (data+html) | - |
| 92 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-006.webp` | .webp | 86.3 | 1000×750 | 2 | USED (data+html) | - |
| 93 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp` | .webp | 99.2 | 1000×750 | 18 | USED (data+html) | - |
| 94 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-008.webp` | .webp | 87.9 | 1000×750 | 4 | USED (data+html) | - |
| 95 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-009.webp` | .webp | 72.8 | 1000×750 | 2 | USED (data+html) | - |
| 96 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-010.webp` | .webp | 83.2 | 1000×750 | 2 | USED (data+html) | - |
| 97 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-011.webp` | .webp | 133.4 | 1000×750 | 4 | USED (data+html) | - |
| 98 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-012.webp` | .webp | 136.1 | 1000×750 | 10 | USED (data+html) | - |
| 99 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-013.webp` | .webp | 125.3 | 1000×750 | 2 | USED (data+html) | - |
| 100 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-014.webp` | .webp | 234.1 | 1000×750 | 0 | ORPHAN | - |
| 101 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-015.webp` | .webp | 91.4 | 1000×750 | 0 | ORPHAN | - |
| 102 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-016.webp` | .webp | 79.1 | 1000×750 | 0 | ORPHAN | - |
| 103 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-017.webp` | .webp | 81.5 | 1000×750 | 0 | ORPHAN | - |
| 104 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-018.webp` | .webp | 82.4 | 1000×750 | 0 | ORPHAN | - |
| 105 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-020.webp` | .webp | 130.3 | 1000×750 | 0 | ORPHAN | - |
| 106 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-021.webp` | .webp | 96.6 | 1000×750 | 0 | ORPHAN | - |
| 107 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-022.webp` | .webp | 107.3 | 1000×750 | 0 | ORPHAN | - |
| 108 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-023.webp` | .webp | 55.5 | 1000×750 | 0 | ORPHAN | - |
| 109 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-024.webp` | .webp | 201.7 | 1000×750 | 0 | ORPHAN | - |
| 110 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-025.webp` | .webp | 193.6 | 1000×750 | 0 | ORPHAN | - |
| 111 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-026.webp` | .webp | 109.7 | 1000×750 | 0 | ORPHAN | - |
| 112 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-027.webp` | .webp | 110.2 | 1000×750 | 0 | ORPHAN | - |
| 113 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-028.webp` | .webp | 88.7 | 1000×750 | 0 | ORPHAN | DUP-6 |
| 114 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-029.webp` | .webp | 95.9 | 1000×750 | 2 | USED (data+html) | - |
| 115 | `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-blog.webp` | .webp | 129.8 | 800×600 | 7 | USED (data+html) | - |
| 116 | `hoa-cai-ao-su-kien-banner-cohoaviet-1.webp` | .webp | 53.4 | 800×450 | 1 | USED (html) | - |
| 117 | `hoa-cai-ao-su-kien-cohoaviet-1.webp` | .webp | 88.2 | 800×450 | 1 | USED (data) | - |
| 118 | `hoa-cai-ao-su-kien-cohoaviet-page.webp` | .webp | 148.3 | 1000×563 | 1 | USED (data) | - |
| 119 | `hoa-hong-do-cohoaviet-banner.webp` | .webp | 77.5 | 1000×563 | 10 | USED (data+html) | - |
| 120 | `huy-hieu-la-co-cohoaviet-001.webp` | .webp | 74.2 | 1000×750 | 2 | USED (data+html) | - |
| 121 | `huy-hieu-la-co-cohoaviet-002.webp` | .webp | 111.4 | 1000×750 | 9 | USED (data+html) | - |
| 122 | `huy-hieu-tron-banner-cohoaviet.webp` | .webp | 62.9 | 800×450 | 1 | USED (html) | - |
| 123 | `huy-hieu-tron-cohoaviet-1.webp` | .webp | 54.9 | 800×450 | 4 | USED (data+html) | - |
| 124 | `huy-hieu-tron-in-logo-cohoaviet-001.webp` | .webp | 95.3 | 1000×750 | 2 | USED (data+html) | - |
| 125 | `huy-hieu-tron-in-logo-cohoaviet-002.webp` | .webp | 65.0 | 1000×750 | 2 | USED (data+html) | - |
| 126 | `huy-hieu-tron-in-logo-cohoaviet-003.webp` | .webp | 68.7 | 1000×750 | 2 | USED (data+html) | - |
| 127 | `huy-hieu-tron-in-logo-cohoaviet-004.webp` | .webp | 107.2 | 1000×750 | 2 | USED (data+html) | - |
| 128 | `huy-hieu-tron-in-logo-cohoaviet-005.webp` | .webp | 112.0 | 1000×750 | 2 | USED (data+html) | - |
| 129 | `huy-hieu-tron-in-logo-cohoaviet-006.webp` | .webp | 53.6 | 1000×750 | 9 | USED (data+html) | - |
| 130 | `huy-hieu-tron-in-logo-cohoaviet-008.webp` | .webp | 125.1 | 1000×750 | 2 | USED (data+html) | - |
| 131 | `huy-hieu-tron-in-logo-cohoaviet-009.webp` | .webp | 161.0 | 1000×750 | 2 | USED (data+html) | - |
| 132 | `huy-hieu-tron-in-logo-cohoaviet-010.webp` | .webp | 53.4 | 1000×750 | 2 | USED (data+html) | - |
| 133 | `huy-hieu-tron-in-logo-cohoaviet-012.webp` | .webp | 41.1 | 720×540 | 0 | ORPHAN | - |
| 134 | `huy-hieu-tron-in-logo-cohoaviet-013.webp` | .webp | 61.7 | 1000×750 | 0 | ORPHAN | - |
| 135 | `huy-hieu-tron-in-logo-cohoaviet-014.webp` | .webp | 46.1 | 1000×750 | 2 | USED (data+html) | - |
| 136 | `huy-hieu-tron-in-logo-cohoaviet-015.webp` | .webp | 106.0 | 1000×750 | 3 | USED (data+html) | - |
| 137 | `huy-hieu-tron-in-logo-cohoaviet-page.webp` | .webp | 84.9 | 1000×563 | 1 | USED (data) | - |
| 138 | `icon-192.png` | .png | 18.6 | 192×192 | 28 | USED (html) | - |
| 139 | `icon-512.png` | .png | 93.3 | 512×512 | 20 | USED (html) | - |

---

## 7. Đề xuất xử lý tài nguyên khi redesign

1. **Giữ nguyên 100% đường dẫn `assets/uploads/{tên-file}`** đối với 87 file đang dùng để không gãy SEO Google Images và các link chia sẻ Zalo/Facebook.
2. **Không xóa vội 52 ảnh mồ côi** — trước tiên nên kiểm tra xem chủ xưởng có muốn dùng chúng làm ảnh gallery thực tế cho các sản phẩm (`no-xep-ly` đang có 19 ảnh chưa dùng, `no-8-canh` 13 ảnh, `hoa-hong-do` 9 ảnh, `hoa-hong-8cm` 8 ảnh!). Đưa các ảnh đẹp nhất vào gallery trượt sẽ tăng tỷ lệ chuyển đổi đáng kể!
3. Chỉ dọn các bản thực sự thừa (`DUP-3`, `DUP-5`, `DUP-6` và ảnh bị mờ/lỗi) sau khi chủ xưởng duyệt.
