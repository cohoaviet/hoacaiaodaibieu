# PRE-REDESIGN AUDIT — hoacaiaodaibieu.vn

> **Ngày thực hiện:** 28/12/2026  
> **Đối chiếu:** Đã đọc toàn bộ 5 tài liệu kiểm toán ban đầu (`PRE_DESIGN_AUDIT.md`, `CURRENT_URL_INVENTORY.md`, `SEO_PRESERVATION_PLAN.md`, `ASSET_INVENTORY.md`, `REDESIGN_BLUEPRINT.md`) và đối chiếu trực tiếp với source code thực tế.  
> **Backup độc lập:** Đã sao lưu toàn bộ **184 file** gốc vào `C:\Users\noiva\.gemini\antigravity\brain\bb7d94bf-707a-440a-9201-df15c904a604\backup_original\` (workspace không có `.git` repository).

---

## 1. Xác minh số liệu thực tế & Khác biệt với tài liệu ban đầu

| Hạng mục | Báo cáo ban đầu | Thực tế đo trực tiếp | Ghi nhận |
|---|---:|---:|---|
| File HTML | 28 | **28** | Khớp |
| URL live trong `sitemap.xml` | 18 | **18** | Khớp |
| `posts` / `blogs` / `pages` / `tags` | 8 / 4 / 4 / 25 | **8 / 4 / 4 / 25** | Khớp |
| Ảnh & icon trong `assets/uploads/` | 139 | **139** (12.34 MB) | Khớp (87 dùng, 52 mồ côi) |
| `assets/js/cms-core.js` | ~200.7 KB | **200.663 bytes (195.96 KiB)** | Khác do hệ thập phân vs nhị phân (1000 vs 1024) |
| `assets/data.json` | ~177.95 KB | **177.954 bytes (173.78 KiB)** | Khác do 1000 vs 1024 |
| `assets/css/site.css` | ~34.5 KB | **34.499 bytes (33.69 KiB)** | Khác do 1000 vs 1024 |
| `assets/css/admin.css` | ~12.5 KB | **12.532 bytes (12.24 KiB)** | Khác do 1000 vs 1024 |
| Git repository (`.git`) | Chưa nêu | **Không có `.git`** | Đã tạo bản backup độc lập trước khi sửa |
| `.github/workflows/` | Không có | **Không có** | Cần xác nhận trên repo gốc |
| `playwright` npm cục bộ | Đề cập trong `prerender.js` | **Chưa cài `playwright`** | Đã có Node `v24.22.1`, Python `3.14.7` + Pillow `12.3.0`, Chrome & Edge; tạo thêm `tools/build-static.js` zero-dependency |

### Phát hiện bổ sung khi đọc sâu source code
1. **Logic Schema trong `cms-core.js` (dòng 1054–1112):** Code gốc cố tình dùng `WebPage` thay vì `Product` khi sản phẩm không có giá/review/aggregateRating thật. Khi redesign, ta khai báo `Product` entity sạch (không `offers` giá giả, không `review`/`aggregateRating` giả) và phân biệt rõ **Schema.org hợp lệ** với **điều kiện đủ hiển thị Google Product Rich Result**.
2. **Internal links sẵn có trong `assets/data.json`:** 4 bài blog đã liên kết về đúng các URL `/sanpham/.../`; 4 landing page liên kết về sản phẩm chính tương ứng. **Bắt buộc bảo toàn** toàn bộ nội dung HTML này.
3. **Trang `index.html` và các trang prerender chưa có `srcset`/thumbnail 400–600px:** Thẻ card ngoài trang chủ đang tải ảnh gốc `1000×750` (nặng tới 177 KB). Tạo bản thumbnail phái sinh `560px` trong `assets/thumbs/` sẽ cải thiện rõ LCP & dung lượng tải mobile mà không động vào ảnh gốc.

---

## 2. Phân loại lỗi kỹ thuật & ưu tiên xử lý

### Critical (Nghiêm trọng)
| Lỗi | File liên quan | Vị trí | Nguyên nhân | Tác động | Phương án sửa |
|---|---|---|---|---|---|
| Email doanh nghiệp sai chính tả (`hoacaidaibieu@gmail.com`) | 21 file HTML (trang chủ, template, sản phẩm, blog, landing page) | Footer & link `mailto:` | Thiếu chữ `o` khi copy template | Mất liên hệ khách hàng B2B, không nhất quán NAP/Entity | **Nhóm A — Tự sửa:** Đổi đồng bộ thành `hoacaiaodaibieu@gmail.com` |
| Không có trang `/lien-he/` độc lập | Toàn website | Cấu trúc URL | Chưa từng tạo | Thiếu trang trust/NAP/ContactPoint cho SEO, GEO & chuyển đổi | **Nhóm A — Tự triển khai:** Bổ sung `/lien-he/index.html` kèm form soạn tin nhắn Zalo minh bạch |

### High (Cao)
| Lỗi | File liên quan | Vị trí | Nguyên nhân | Tác động | Phương án sửa |
|---|---|---|---|---|---|
| Tải `cms-core.js` (196 KiB) trên mọi trang public | `index.html`, `post-detail.html`, `blog-detail.html`, `blog.html`, `page.html`, 18 trang live | Cuối `<body>` | Gộp chung Admin CMS + Public JS | Chậm tải mobile, tăng parse/compile JS, gọi API IP thừa | **Nhóm A — Tự sửa:** Tách `assets/js/site.js` & `assets/js/contact-form.js` nhẹ cho public; giữ nguyên `cms-core.js` cho `admin.html` |
| Request bên thứ 3 không cần thiết (`api.ipify.org`, `ipapi.co`) | `assets/js/cms-core.js` | `AdShield` (L3068–3289) | Cố chống DoS/click tặc bằng `localStorage` | Chậm tải, ảnh hưởng riêng tư, không chống được gian lận thật | **Nhóm A — Tự sửa:** Loại khỏi luồng trang public |
| `blog.html` thiếu `noindex, follow` | `blog.html` | `<head>` | Chỉ dựa vào JS redirect sang `/blog/` | Nguy cơ trùng lặp index giữa `/blog.html` và `/blog/` | **Nhóm A — Tự sửa:** Thêm `<meta name="robots" content="noindex, follow">` |
| 3 trang sản phẩm legacy lỗi ảnh 404 & CSS cũ | `sanpham/bang-ten-the-ten/`, `sanpham/huy-hieu-la-co-chu-nhat/`, `sanpham/huy-hieu-tron/` | Cả thư mục | Sót lại khi đổi slug cũ; ngoài sitemap & manifest | Trải nghiệm xấu nếu còn index/backlink cũ | **Nhóm B — Báo cáo xin quyết định:** Không xóa đột ngột, không tự chọn URL đích |
| 8 trang sản phẩm chưa có node `Product` schema | `sanpham/*/index.html` | `<script type="application/ld+json">` | Code cũ chuyển hết sang `WebPage` | Giảm tín hiệu Product Entity cho AI Search / GEO | **Nhóm A — Tự sửa:** Bổ sung `Product` sạch (không giá/review giả) |

### Medium (Trung bình)
| Lỗi | File liên quan | Vị trí | Nguyên nhân | Tác động | Phương án sửa |
|---|---|---|---|---|---|
| 2 nguồn sinh `sitemap.xml` khác định dạng | `tools/prerender.js` & `admin.html` | `buildSitemap()` vs `buildSitemapXml()` | Không thống nhất logic | Khác nhau `<changefreq>`/`<priority>` | **Nhóm A — Tự sửa:** Thống nhất xuất `<loc>` + `<lastmod>` chuẩn Google |
| CSS tiêm động `!important` & hiệu ứng rung nút gọi | `assets/js/cms-core.js` | `syncImageCaptionWidths`, `floatShakeStyle` | Vá xung đột CSS cũ | Khó bảo trì, gây rối mắt người dùng | **Nhóm A — Tự sửa:** Thay bằng Design System CSS thuần, bỏ animation rung |
| Thiếu ảnh thumbnail responsive (`srcset`) cho card | `assets/uploads/` | Grid sản phẩm & blog | Dùng trực tiếp ảnh `1000×750` | Nặng payload trên mobile | **Nhóm A — Tự sửa:** Sinh bản 560px trong `assets/thumbs/`, giữ nguyên ảnh gốc |
| Một số `<title>` quá ngắn/quá dài | 4 landing page (27–33 ký tự) & 2 blog (90–104 ký tự) | `<title>` | Ghép tự động `title \| brand` | Dễ bị cắt SERP hoặc thiếu từ khóa phụ | **Nhóm A — Tự sửa:** Tối ưu độ dài 48–65 ký tự, giữ nguyên từ khóa chính |
| Bộ lọc `hoa-cai-ao-su-kien` gộp chung `hoa-cai-ao` | `index.html` | `renderProductGrid()` | Không tách field riêng | Người dùng lọc vẫn đúng nhu cầu nhưng nên chú thích rõ | **Nhóm A — Tinh chỉnh UI rõ ràng** (không đổi schema JSON) |
| Chưa có `llms.txt` | Root | Chưa tồn tại | Chưa triển khai | Bổ sung bản đồ ngắn gọn cho AI agent đọc | **Nhóm A — Tự thêm** `/llms.txt` |

### Low (Thấp)
| Lỗi | File liên quan | Vị trí | Nguyên nhân | Tác động | Phương án sửa |
|---|---|---|---|---|---|
| 52 ảnh mồ côi (4.71 MB) & 6 cặp trùng MD5 | `assets/uploads/` | Thư mục uploads | Chỉnh sửa nhiều lần | Tốn dung lượng repo | **Nhóm B — Không xóa:** Giữ nguyên chờ duyệt |
| `admin.html` còn tham chiếu ảnh lỗi & `via.placeholder.com` | `admin.html` | Giao diện admin | Link cũ | Chỉ ảnh hưởng trong admin | Ghi nhận trong `CMS_COMPATIBILITY_REPORT.md` |
| Thiếu HTTP 301 & security header tùy chỉnh | Hosting | GitHub Pages | Giới hạn nền tảng | Không đặt được 301 thực sự trên GitHub Pages | Khuyến nghị dùng Cloudflare nếu cần 301 |
| Chưa có backend xác thực thực sự cho CMS | `admin.html` / `cms-core.js` | `AuthSecurity`, `GitHubPublisher` | Kiến trúc static-only | Lưu PAT token ở client có rủi ro nếu máy dùng chung | Ghi nhận rõ cảnh báo bảo mật, không tự thay backend |

---

## 3. Phân nhóm thay đổi (Nhóm A / Nhóm B)

- **Nhóm A (triển khai ngay trong phiên này):** Backup đầy đủ, sửa email sai, xây Design System CSS thuần (`tokens.css`, `base.css`, `components.css`, `pages.css`), viết `assets/js/site.js` & `assets/js/contact-form.js`, nâng cấp trang chủ + 4 landing page + 8 trang sản phẩm (gallery, lightbox, `<details>` FAQ) + trang blog + `/lien-he/`, bổ sung `Product` & `ContactPage` schema sạch, cập nhật `robots.txt` + `sitemap.xml` + `llms.txt`, tạo thumbnail `assets/thumbs/`, thêm `noindex, follow` cho `blog.html`, tạo `tools/build-static.js` zero-dependency, đồng bộ `buildSitemapXml` trong `admin.html` & `tools/prerender.js`, kiểm thử toàn diện bằng headless Chrome.
- **Nhóm B (chỉ báo cáo phương án, KHÔNG tự ý thực hiện):** Xóa hoặc redirect 3 URL legacy (`/sanpham/bang-ten-the-ten/`, `/sanpham/huy-hieu-la-co-chu-nhat/`, `/sanpham/huy-hieu-tron/`), xóa 52 ảnh mồ côi / 6 cặp ảnh trùng MD5, đổi schema `assets/data.json`, đổi vị trí `admin.html` / template gốc, cấu hình DNS/Cloudflare, thêm backend form bên thứ ba.
