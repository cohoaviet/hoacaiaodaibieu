# URL & REDIRECT REPORT — hoacaiaodaibieu.vn (V4.0)

## 1. Bảo toàn 18 URL cũ + 1 URL `/lien-he/` mới
- Toàn bộ **18/18 URL live gốc** và **`/lien-he/`** được giữ nguyên slug, trailing slash `/`, canonical tự tham chiếu và có mặt trong `sitemap.xml` (19 URL).
- Trạng thái: **Đã kiểm tra và đạt (0 lỗi)**.

## 2. Kiểm tra & xử lý 3 URL Legacy
| URL Legacy | Ảnh lỗi 404 | Đã sửa trong V4.0 | URL đích đề xuất (cần GSC xác nhận) |
|---|---:|---|---|
| `/sanpham/bang-ten-the-ten/` | **9 ảnh** | Gỡ bỏ liên kết **`⚙️ CMS` (`admin.html`)** & thẻ **`Lượt xem (Chỉ Admin thấy)`** bị lộ công khai; sửa lỗi gõ `"Login in"` → `"Logo in"`; đồng bộ email `hoacaidaibieu@gmail.com` | `/sanpham/bang-ten-the-ten-nhan-vien/` hoặc `/bang-ten-the-ten/` |
| `/sanpham/huy-hieu-la-co-chu-nhat/` | **9 ảnh** | Gỡ bỏ liên kết **`⚙️ CMS` (`admin.html`)** & thẻ **`Lượt xem (Chỉ Admin thấy)`** bị lộ công khai; đồng bộ email `hoacaidaibieu@gmail.com` | `/sanpham/huy-hieu-hinh-la-co/` |
| `/sanpham/huy-hieu-tron/` | **9 ảnh** | Gỡ bỏ liên kết **`⚙️ CMS` (`admin.html`)** & thẻ **`Lượt xem (Chỉ Admin thấy)`** bị lộ công khai; đồng bộ email `hoacaidaibieu@gmail.com` | `/sanpham/huy-hieu-tron-in-logo/` hoặc `/huy-hieu-tron/` |

> **Phân biệt trạng thái xác minh:**
> - **Đã sửa:** Xóa thành phần Admin/CMS lộ trên 3 trang legacy, đồng bộ email.
> - **Chưa thể xác minh:** Dữ liệu **Google Search Console (index/click/impression)** và **backlink** do không có quyền truy cập tài khoản GSC của chủ website.
> - **Đang chờ xác nhận (Nhóm B):** Chưa xóa và chưa redirect 3 URL legacy. Khi có dữ liệu GSC:
>   - **Ưu tiên:** HTTP 301 thực sự qua **Cloudflare Redirect Rules** nếu website đặt sau Cloudflare.
>   - **Giới hạn GitHub Pages thuần:** GitHub Pages không hỗ trợ HTTP 301; chỉ hỗ trợ `<link rel="canonical">` + `<meta http-equiv="refresh" content="0; url=...">` kèm link bấm tay (tuyệt đối **không** coi meta refresh là HTTP 301 thật).
