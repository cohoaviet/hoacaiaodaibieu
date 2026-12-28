# GEO & AI SEARCH ENTITY REPORT — hoacaiaodaibieu.vn

> Mục tiêu: Giúp Google AI Overviews, ChatGPT Search, Perplexity, Gemini, Copilot hiểu rõ thực thể thương hiệu, danh mục sản phẩm và thông tin liên hệ nhất quán (không cam kết chắc chắn được AI trích dẫn).

## 1. Thống nhất Brand & Business Entity (NAP nhất quán 100%)
- **Thương hiệu:** Cờ Hoa Việt
- **Tên miền chính thức:** `https://hoacaiaodaibieu.vn/`
- **Mã số thuế:** `0107346603`
- **Email chính thức:** `hoacaiaodaibieu@gmail.com` *(đã sửa toàn bộ lỗi sai `hoacaidaibieu@gmail.com`)*
- **Cơ sở 1 – Hà Nội:** `16E, 145 Quan Nhân, Thanh Xuân, Hà Nội` — Ms.Thuỷ `0975 121 636` (Hỗ trợ: Mr.Tiện `0377 548 632`)
- **Cơ sở 2 – TP.HCM:** `33/59 Lâm Thị Hố, Trung Mỹ Tây, TP. Hồ Chí Minh` — Ms.Ngọc `0906 111 852`
- **Zalo:** `https://zalo.me/0975121636`

## 2. Cấu trúc quan hệ Entity đã thiết lập trong HTML & JSON-LD
- `Organization` (`#organization`) ↔ `LocalBusiness` (`#branch-hanoi` & `#branch-hcm` qua `parentOrganization`)
- `WebSite` (`#website`) liên kết `publisher: #organization`
- `Product` (8 trang `/sanpham/*`) liên kết `brand: Cờ Hoa Việt`, `manufacturer: #organization`, `category` khớp 4 landing page
- `Blog` & `BlogPosting` liên kết `author/publisher: #organization`
- `ContactPage` (`/lien-he/`) liên kết `mainEntity: #organization`
- `BreadcrumbList` thể hiện rõ cây phân cấp `Trang chủ › Danh mục › Sản phẩm / Blog`

## 3. Tối ưu khả năng truy xuất cho AI Search
- **Answer-first & FAQ chuẩn:** Khối `geo-answer-box` nổi bật trên các bài blog có `directAnswer`; FAQ hiển thị bằng thẻ `<details><summary>` ngữ nghĩa (chạy được cả khi tắt JS) khớp 100% `FAQPage` JSON-LD.
- **Nội dung rõ ràng, không bịa đặt:** Bảng thông số sản phẩm (`Tên mẫu`, `Màu sắc`, `Chất liệu`, `Quy cách`, `Hóa đơn VAT`) lấy trực tiếp từ `assets/data.json`; không tạo giá giả, tồn kho giả, đánh giá giả hay giờ làm việc giả.
- **`/llms.txt`:** Đã bổ sung bản đồ Markdown ngắn gọn liệt kê thông tin doanh nghiệp, 4 danh mục, 8 sản phẩm, 4 bài blog và `/lien-he/` *(không xem đây là bảo đảm index/citation)*.
- **`robots.txt`:** Đã phân tách rõ 3 nhóm bot:
  1. Search truyền thống (`*`, `Googlebot`, `Bingbot`)
  2. AI Search / Retrieval (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-Web`, `DuckAssistBot`, `YouBot`, `PhindBot`)
  3. AI Training (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `Meta-ExternalAgent`, `Amazonbot`)
  Tất cả đều chặn `/admin.html`, `/ads-tracker.html` và **không chặn** 4 template nguồn để bot đọc được `noindex, follow`.
