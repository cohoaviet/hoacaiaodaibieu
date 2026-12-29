# V5.0 FINAL REPORT, REGRESSION, CHANGELOG & ROLLBACK GUIDE

> **Ngày hoàn thiện:** 29/12/2026  
> **Website:** `https://hoacaiaodaibieu.vn/` (Cờ Hoa Việt)  
> **Backup trước V5.0:** `C:\Users\noiva\.gemini\antigravity\brain\bb7d94bf-707a-440a-9201-df15c904a604\backup_v4_before_v5\` (**291 file**).

## 1. Xác nhận không hồi quy (Final Regression Check)
| Hạng mục | Kết quả V5.0 |
|---|---|
| 18 URL live cũ + `/lien-he/` | **19/19 bảo toàn nguyên slug, canonical, HTTP 200 cục bộ, 0 lỗi** |
| Email duy nhất `hoacaidaibieu@gmail.com` | **Đạt (`0` email cũ `hoacaiaodaibieu@gmail.com`)** |
| Giao diện sáng (Header trắng, Footer trắng, chữ đen, giảm đỏ) | **Đạt (`headerBg: rgb(255,255,255)`, `footerBg: rgb(255,255,255)`)** |
| Bảo toàn màu nút Gọi & Zalo | **Đạt (`Zalo: rgb(0,104,255)`, `Gọi HN: rgb(139,30,36)`)** |
| Tuyên bố chưa xác thực (`"chống nước"`, `"chống trầy"`) | **Đạt (`0` còn sót trên 19 trang live & `assets/data.json`)** |
| GTM `GTM-WMSC3TD7` | **Đạt (giữ nguyên trên 19 trang live + 4 template)** |
| CMS (`admin.html`, `cms-core.js`, `publish-scheduled.js`, `assets/data.json`) | **Bảo toàn nguyên vẹn** |
| Responsive mobile (`390px`) | **Đạt (`sw=375 / iw=390, overflow=false`)** |
| Image `width`/`height` aspect-ratio mismatches | **Đạt (`0` lỗi trên 19/19 trang)** |
| ARIA & AI Agent Accessibility | **Đạt (`0` lỗi qua audit & kiểm thử Chrome tương tác)** |

## 2. Nhật ký thay đổi chính (CHANGELOG V5.0)
- `assets/js/site.js` → `assets/js/site.min.js`: Quản lý `inert`/`aria-hidden`/focus cho drawer di động, `aria-pressed` + live region `role="status"` cho filter sản phẩm & blog, `aria-pressed` cho gallery thumbnail, trả focus khi đóng lightbox.
- `assets/css/pages.css`: Định dạng `<button class="gallery-main">` và `.filter-results-status`.
- `tools/image-dims.json`: Bản đồ kích thước gốc 222 ảnh (`uploads` + `thumbs`).
- `tools/build-static.js`: Đổi `role="tablist"` → `role="group"`, thêm `inert` cho drawer đóng, đổi gallery main sang `<button>`, sửa heading skips `/blog/` & `/lien-he/`, gán `width`/`height` gốc chính xác, thêm `srcset` cho hero LCP, tự gộp & minify `assets/css/bundle.min.css` (`5.89 KiB` gzip), `site.min.js` (`4.06 KiB` gzip), `contact-form.min.js` (`1.12 KiB` gzip).
- `assets/data.json`: Làm mềm 3 cụm `"chống trầy"` chưa xác thực thành `"bảo vệ bề mặt"` (giữ nguyên cấu trúc JSON).

## 3. Hướng dẫn khôi phục (Rollback Guide)
Để quay về bản V4 (trước V5.0):
```powershell
Copy-Item -Path "C:\Users\noiva\.gemini\antigravity\brain\bb7d94bf-707a-440a-9201-df15c904a604\backup_v4_before_v5\*" -Destination "C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228" -Recurse -Force
```
*(Bản backup trước V4 nằm tại `backup_v2_before_v4\`, bản gốc ban đầu tại `backup_original\`.)*

## 4. Việc cần làm tiếp sau khi đẩy lên production
1. Chạy lại **`https://pagespeed.web.dev/`** (Mobile & Desktop) cho trang chủ và các trang danh mục/sản phẩm chính để ghi nhận điểm số Lighthouse & xác nhận hết cảnh báo ARIA `role="tablist"`.
2. Chạy **Google Rich Results Test** & **Schema Markup Validator** trên URL công khai.
3. Gửi lại `sitemap.xml` trong Google Search Console & kiểm tra dữ liệu index của 3 URL legacy.
