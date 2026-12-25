# CÁC VIỆC CẦN CHỦ WEBSITE XÁC NHẬN & THỰC HIỆN

Tài liệu này liệt kê những hạng mục nằm ngoài phạm vi sửa mã nguồn an toàn hoặc cần thông tin/phê duyệt thực tế từ chủ sở hữu **Cờ Hoa Việt (hoacaiaodaibieu.vn)**.

---

## 1. Cần phê duyệt trước khi triển khai / xóa URL

### A. Xử lý 3 thư mục sản phẩm mồ côi cũ (P1)
Ba thư mục sau **không còn** trong `assets/data.json`, `sitemap.xml` hay `tools/prerender-manifest.json`, mỗi trang đang **lỗi 11 ảnh**, còn chữ **`Login in`** / **`Innox`** và cấu trúc schema cũ:

| URL cũ (mồ côi) | URL chính đề xuất (301 1–1) | Lý do |
|---|---|---|
| `/sanpham/bang-ten-the-ten/` | `/sanpham/bang-ten-the-ten-nhan-vien/` | Nội dung trùng sản phẩm bảng tên, đã đổi slug trong `data.json`. |
| `/sanpham/huy-hieu-la-co-chu-nhat/` | `/sanpham/huy-hieu-hinh-la-co/` | Nội dung trùng huy hiệu lá cờ, đã đổi slug trong `data.json`. |
| `/sanpham/huy-hieu-tron/` | `/sanpham/huy-hieu-tron-in-logo/` | Nội dung trùng huy hiệu tròn, đã đổi slug trong `data.json`. |

**Cách làm khuyến nghị:**
1. Kiểm tra trong Google Search Console xem 3 URL cũ có lượt hiển thị/click hoặc backlink nào không.
2. Nếu dùng Cloudflare trước GitHub Pages: cấu hình **Redirect Rule HTTP 301** thẳng 1–1 theo bảng trên (và tương tự `/blog.html` → `/blog/`), sau đó có thể xóa 3 thư mục cũ khỏi repo.
3. Nếu không dùng Cloudflare: báo lại để cân nhắc xóa 3 thư mục (trả 404 thật) hoặc đặt trang chuyển hướng tối giản.

### B. Xác nhận Email chính thức để đồng bộ NAP (P1)
Hiện tại đang có **2 email khác nhau** trong mã nguồn:
- Footer các file HTML: `hoacaidaibieu@gmail.com` *(thiếu chữ `o`?)*
- JSON-LD trong `assets/js/cms-core.js`: `hoacaiaodaibieu@gmail.com`

→ Vui lòng xác nhận email chính xác đang sử dụng để đồng bộ toàn site.

---

## 2. Bảo mật khu vực quản trị (P0 — Giới hạn của hosting tĩnh)

Vì website đang chạy trên **GitHub Pages (hosting tĩnh, không có server backend)**, việc ẩn nút hay dùng `noindex`/`robots.txt` **không ngăn được** người biết đường dẫn tải `admin.html` hoặc đọc mã JS công khai.

**Khuyến nghị thực tế:**
- Không dùng mật khẩu yếu/trùng với dịch vụ khác và tuyệt đối không lưu Personal Access Token GitHub trên máy lạ.
- Nếu muốn bảo vệ `admin.html` / `ads-tracker.html` thực sự:
  - Đặt domain qua **Cloudflare** và bật **Cloudflare Access** (Zero Trust) chặn truy cập `/admin.html` & `/ads-tracker.html` bằng email/OTP, **hoặc**
  - Chuyển công cụ quản trị sang repo private / chạy nội bộ trên máy tính (`localhost`), chỉ đẩy file tĩnh (`index.html`, `assets/data.json`, `sitemap.xml`...) lên repo public.

---

## 3. Dữ liệu thực tế cần cung cấp để nâng cấp nội dung & GEO (P1/P2)

Hiện 8 trang sản phẩm dùng chung một khung nội dung & 4 câu FAQ gần giống nhau. Để tránh trùng lặp và tăng khả năng được Google/AI trích dẫn, vui lòng cung cấp:

- [ ] **Thông số thật từng sản phẩm:** kích thước cụ thể (đường kính, dài đuôi nheo, độ dày bảng tên) và dung sai nếu có.
- [ ] **Số lượng đặt tối thiểu (MOQ)** và **khoảng giá tham khảo** (nếu muốn công khai).
- [ ] **Thời gian sản xuất & giao hàng** thực tế theo từng quy mô đơn hàng.
- [ ] **Quy cách đóng gói & chính sách duyệt mẫu / đổi trả / xuất hóa đơn VAT**.
- [ ] **Giờ hoạt động** của cơ sở Hà Nội và TP.HCM.
- [ ] **Thông tin pháp lý gắn với MST `0107346603`** (tên công ty chính thức, người phụ trách/tác giả bài viết) để xây dựng trang **`/gioi-thieu/`** hoàn chỉnh.
- [ ] **Ảnh thật** xưởng sản xuất, quy trình làm hoa/huy hiệu, dự án đã được phép công khai.

---

## 4. Tối ưu bổ sung ngoài mã nguồn (P2/P3)

1. **Chạy lại workflow build sau khi đẩy code:** đẩy các file đã sửa lên GitHub nhánh `main` (chú ý giữ `.github/` và `.nojekyll` nếu đang có trên repo gốc — bản giải nén cục bộ không chứa `.github/`). Sau đó vào tab **Actions → Tạo trang HTML tĩnh → Run workflow** để Playwright dựng lại và xác nhận sạch.
2. **Google Search Console & Bing Webmaster Tools:**
   - Gửi lại `https://hoacaiaodaibieu.vn/sitemap.xml`.
   - Kiểm tra *URL Inspection* cho trang chủ, 4 trang danh mục, 8 sản phẩm, 4 blog và 3 URL mồ côi cũ.
   - Kiểm tra *Page indexing*, *HTTPS*, *Canonical Google chọn* và hiệu suất từ khóa.
   - Chạy **Rich Results Test** & **Schema Markup Validator** trên 1 trang chủ, 1 sản phẩm, 1 blog sau khi deploy.
3. **Đo tốc độ thực tế:** chạy PageSpeed Insights (mobile & desktop) cho trang chủ và 1 trang sản phẩm sau khi lên production; nếu cần nén thêm 10 ảnh `.webp` đang từ 161–259 KB.
4. **Google Business Profile (GBP):** xác minh riêng từng cơ sở nếu đủ điều kiện (HN: `16E, 145 Quan Nhân, Thanh Xuân` – `0975 121 636`; HCM: `33/59 Lâm Thị Hố, Trung Mỹ Tây` – `0906 111 852`), đồng bộ NAP với website, thêm ảnh thật và mời khách hàng thật đánh giá.
5. **Kiểm tra thủ công sau khi sửa:**
   - Mở ẩn danh: xác nhận không còn nút `⚙️ CMS`, chữ `Chế độ quản trị`, `Lượt xem` hay `Tag Từ Khóa SEO`.
   - Đăng nhập admin: xác nhận các nút quản trị blog/CMS và lượt xem vẫn hiển thị bình thường.
   - Thử mở `/khong-ton-tai-abc/`: xác nhận hiện màn hình 404 (không tự nhảy về trang chủ).
   - Thử đặt hàng qua nút Gọi điện và Zalo trên mobile & desktop.
   - Kiểm tra 3 tiêu đề blog dài (86–100 ký tự): nếu muốn gọn hơn cho SERP (~55–65 ký tự), có thể thêm trường `seoTitle` hoặc rút gọn tự nhiên trong CMS.
