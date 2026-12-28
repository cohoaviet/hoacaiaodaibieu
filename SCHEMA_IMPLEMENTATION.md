# SCHEMA IMPLEMENTATION REPORT — hoacaiaodaibieu.vn

## 1. Các loại Schema đã triển khai & xác minh JSON hợp lệ (19/19 trang)

| Loại trang | Số lượng | `@type` trong JSON-LD `@graph` |
|---|---:|---|
| Trang chủ (`/`) | 1 | `Organization`, `LocalBusiness` (×2), `WebSite`, `ItemList` |
| Landing Page (`/hoa-cai-ao-dai-bieu/`, ...) | 4 | `Organization`, `LocalBusiness` (×2), `WebPage`, `BreadcrumbList`, `FAQPage` (2 câu/trang) |
| Sản phẩm (`/sanpham/*`) | 8 | `Organization`, `LocalBusiness` (×2), **`Product`**, `BreadcrumbList`, `FAQPage` (4 câu/trang) |
| Danh sách Blog (`/blog/`) | 1 | `Organization`, `LocalBusiness` (×2), `BreadcrumbList`, `Blog` |
| Bài Blog (`/blog/*`) | 4 | `Organization`, `LocalBusiness` (×2), `BlogPosting`, `BreadcrumbList`, `FAQPage` (4–5 câu/trang) |
| Liên hệ (`/lien-he/`) | 1 | `Organization`, `LocalBusiness` (×2), **`ContactPage`**, `BreadcrumbList` |

## 2. Phân biệt rõ Schema.org hợp lệ vs Điều kiện Google Product Rich Results
- Trên 8 trang `/sanpham/{slug}/`, node `Product` khai báo đầy đủ các thuộc tính **có thật**: `name`, `sku`, `category`, `description`, `url`, `image` (`ImageObject[]`), `brand`, `manufacturer`, `material`, `color`.
- **Chủ đích KHÔNG khai báo** `offers`, `price`, `availability`, `review`, `aggregateRating` vì sản phẩm báo giá theo số lượng thực tế và website chưa có giá cố định hay đánh giá khách hàng xác minh.
- **Tác động:** Hợp lệ về mặt mô tả thực thể Schema.org (tốt cho SEO ngữ nghĩa & GEO), **nhưng chưa đủ điều kiện hiển thị Product Rich Result (giá/sao)** trên Google SERP cho đến khi doanh nghiệp có giá bán cố định hoặc đánh giá thực tế hiển thị công khai.

## 3. Đồng bộ FAQPage 100%
- Toàn bộ `FAQPage` được sinh từ cùng mảng `{q, a}` với thẻ `<details class="faq-item"><summary>...</summary>...</details>` hiển thị trên trang:
  - 4 landing page: 2/2 khớp
  - 8 sản phẩm: 4/4 khớp
  - 4 blog: 4/4, 4/4, 5/5, 5/5 khớp

## 4. Kiểm tra tiếp theo sau deploy
Sau khi đưa lên domain public `https://hoacaiaodaibieu.vn/`, cần chạy trực tiếp:
- **Google Rich Results Test** (kiểm tra `BreadcrumbList`, `FAQPage`, `LocalBusiness`, `BlogPosting`)
- **Schema Markup Validator** (kiểm tra toàn bộ `@graph` trên `/`, 1 sản phẩm, 1 landing page, 1 bài blog, `/lien-he/`).
