# SCHEMA VALIDATION REPORT — hoacaiaodaibieu.vn (V4.0)

## 1. Kết quả kiểm tra JSON-LD cục bộ trên 19/19 trang live
- **Cú pháp JSON:** **19/19 hợp lệ** (parse không lỗi).
- **`Organization` (`#organization`):** Email đã đồng bộ `hoacaidaibieu@gmail.com`, MST `0107346603`, 2 `ContactPoint` sales (Hà Nội & TP.HCM).
- **`LocalBusiness` (×2):** 2 node tách biệt (`#branch-hanoi`, `#branch-hcm`), có `email: hoacaidaibieu@gmail.com`, địa chỉ và số điện thoại thật, **không tạo giờ mở cửa giả**.
- **`Product` (8/8 trang `/sanpham/*`):** Đầy đủ `name`, `sku`, `category`, `description`, `url`, `image`, `brand`, `manufacturer`, `material`, `color`. **Không có** `offers`, `price`, `availability`, `review`, `aggregateRating` giả.
- **`FAQPage` (16/16 trang có FAQ):** Khớp chính xác 100% với thẻ `<details class="faq-item"><summary>...</summary>...</details>` hiển thị trên trang.
- **`BlogPosting` & `Blog`:** Đủ trên `/blog/` và 4 bài blog.
- **`ContactPage`:** Đủ trên `/lien-he/` liên kết `mainEntity: #organization`.
- **`BreadcrumbList`:** Đủ trên 18/18 trang con.

## 2. Phân biệt trạng thái kiểm tra
- **Đã kiểm tra và đạt (local):** Cú pháp JSON-LD, email thống nhất, không dữ liệu giả, FAQ khớp DOM 100%.
- **Chưa kiểm tra được (cần domain public):** **Google Rich Results Test** và **Schema Markup Validator** online (môi trường sandbox không có internet).
- **Lưu ý điều kiện Rich Results:** 8 trang sản phẩm hiện hợp lệ về mô tả **Product Entity** cho SEO/GEO, nhưng **chưa đủ điều kiện hiển thị Product Rich Result (giá/sao)** trên Google SERP vì chưa có giá bán cố định/đánh giá thực tế công khai.
