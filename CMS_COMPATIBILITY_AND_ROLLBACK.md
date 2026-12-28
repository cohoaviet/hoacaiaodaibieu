# CMS COMPATIBILITY, CHANGELOG & ROLLBACK GUIDE — hoacaiaodaibieu.vn

> Tài liệu hợp nhất kiểm tra tương thích CMS, nhật ký thay đổi và hướng dẫn khôi phục.

---

## 1. Kiểm tra tương thích CMS (CMS_COMPATIBILITY_REPORT)

| Thành phần CMS | Trạng thái | Ghi chú |
|---|---|---|
| `assets/data.json` | **Giữ nguyên 100%** | Không đổi tên field (`posts`, `blogs`, `pages`, `tags`), không xóa bất kỳ bản ghi nào |
| `assets/uploads/` | **Giữ nguyên 100%** | Tất cả 139 file gốc được giữ nguyên; ảnh thumbnail mới nằm tách riêng ở `assets/thumbs/` |
| `assets/css/admin.css` | **Giữ nguyên 100%** | Không sửa giao diện admin |
| `assets/js/cms-core.js` | **Giữ nguyên 100%** | Vẫn phục vụ đầy đủ `admin.html` (`PostManager`, `BlogManager`, `PageManager`, `TagManager`, `MediaManager`, `AuthSecurity`) |
| `admin.html` | **Tương thích & đồng bộ sitemap** | Chỉ sửa `SitePublisher.buildSitemapXml()` để khớp format `<loc>` + `<lastmod>` và bổ sung `/lien-he/` |
| `ads-tracker.html` | **Giữ nguyên 100%** | Chưa xóa/thay đổi |
| `tools/publish-scheduled.js` | **Giữ nguyên 100%** | Tương thích nguyên trạng với `assets/data.json` & `assets/unpublished.json` |
| `tools/prerender.js` | **Tương thích & đồng bộ sitemap** | Chỉ đồng bộ `buildSitemap()` để khớp format và `/lien-he/` |
| `tools/build-static.js` | **Mới bổ sung** | Script build giao diện v2 tĩnh zero-dependency từ `assets/data.json` — chạy `node tools/build-static.js` sau mỗi lần cập nhật `assets/data.json`! |
| `post-detail.html`, `blog-detail.html`, `page.html`, `blog.html` | **Giữ nguyên vị trí tại root** | Đã sửa email sai & thêm `noindex, follow` cho `blog.html` |

### Lưu ý bảo mật & vận hành CMS
- `GitHubPublisher` lưu Personal Access Token ở trình duyệt nếu người dùng chọn "nhớ đăng nhập" — **khuyến nghị không dùng tính năng nhớ token trên máy tính công cộng** và giới hạn quyền token chỉ ở `Contents: Read and write` cho đúng repo website.
- Khi cần cập nhật giao diện tĩnh sau khi thêm/sửa bài từ `admin.html`, chạy:
  ```bash
  node tools/build-static.js
  ```
  *(Thay vì chạy `tools/prerender.js` vốn dựng từ 4 template cũ nếu chưa nâng cấp template cũ.)*

---

## 2. Những mục Nhóm B chờ xác nhận trước khi xử lý
1. **3 URL legacy (`/sanpham/bang-ten-the-ten/`, `/sanpham/huy-hieu-la-co-chu-nhat/`, `/sanpham/huy-hieu-tron/`):** Chưa xóa, chưa redirect. Cần kiểm tra Google Search Console / backlink rồi quyết định dùng **HTTP 301 (Cloudflare)** hoặc **`meta refresh` + `canonical` (GitHub Pages)**.
2. **52 ảnh mồ côi & 6 cặp ảnh trùng MD5 trong `assets/uploads/`:** Giữ nguyên toàn bộ, chưa xóa.
3. **Nâng cấp 4 file template nguồn (`post-detail.html`, `blog-detail.html`, `page.html`, `blog.html`) sang layout v2 hoàn chỉnh** nếu vẫn tiếp tục dùng luồng `tools/prerender.js` bằng Playwright.

---

## 3. Rollback Guide (Khôi phục trong < 1 phút)
Do thư mục nguồn hiện không có `.git`, toàn bộ bản gốc (184 file) đã được sao lưu độc lập tại:
```text
C:\Users\noiva\.gemini\antigravity\brain\bb7d94bf-707a-440a-9201-df15c904a604\backup_original\
```
Để khôi phục toàn bộ website về trạng thái trước redesign (Windows PowerShell):
```powershell
Copy-Item -Path "C:\Users\noiva\.gemini\antigravity\brain\bb7d94bf-707a-440a-9201-df15c904a604\backup_original\*" -Destination "C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228" -Recurse -Force
Remove-Item -Path "C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\lien-he" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\thumbs" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\css\tokens.css","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\css\base.css","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\css\components.css","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\css\pages.css","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\js\site.js","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\assets\js\contact-form.js","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\tools\build-static.js","C:\Users\noiva\Downloads\Compressed\hoacaiaodaibieu-main_20261228\llms.txt" -Force -ErrorAction SilentlyContinue
```
