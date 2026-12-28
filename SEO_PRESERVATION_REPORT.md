# SEO PRESERVATION REPORT — hoacaiaodaibieu.vn

> **Kết quả kiểm tra tự động:** **19/19 URL live hợp lệ**, **0 lỗi SEO**, **18/18 URL gốc được bảo toàn nguyên vẹn 100%**.

## 1. Bảng đối chiếu 18 URL cũ + 1 URL mới

| # | URL | Trạng thái | Canonical | Title mới (ký tự) | H1 | FAQ (DOM/Schema) |
|---:|---|---|---|---:|---:|---:|
| 1 | `/` | Giữ nguyên 100% | Khớp | 53 | 1 | 0 / 0 |
| 2 | `/hoa-cai-ao-dai-bieu/` | Giữ nguyên 100% | Khớp | 55 | 1 | 2 / 2 |
| 3 | `/hoa-cai-ao-su-kien/` | Giữ nguyên 100% | Khớp | 56 | 1 | 2 / 2 |
| 4 | `/huy-hieu-tron/` | Giữ nguyên 100% | Khớp | 52 | 1 | 2 / 2 |
| 5 | `/bang-ten-the-ten/` | Giữ nguyên 100% | Khớp | 51 | 1 | 2 / 2 |
| 6 | `/sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/` | Giữ nguyên 100% | Khớp | 65 | 1 | 4 / 4 |
| 7 | `/sanpham/huy-hieu-hinh-la-co/` | Giữ nguyên 100% | Khớp | 33 | 1 | 4 / 4 |
| 8 | `/sanpham/bang-ten-the-ten-nhan-vien/` | Giữ nguyên 100% | Khớp | 40 | 1 | 4 / 4 |
| 9 | `/sanpham/huy-hieu-tron-in-logo/` | Giữ nguyên 100% | Khớp | 35 | 1 | 4 / 4 |
| 10 | `/sanpham/hoa-cai-ao-dai-bieu-hoa-hong-8cm/` | Giữ nguyên 100% | Khớp | 46 | 1 | 4 / 4 |
| 11 | `/sanpham/hoa-cai-ao-dai-bieu-no-8-canh/` | Giữ nguyên 100% | Khớp | 43 | 1 | 4 / 4 |
| 12 | `/sanpham/hoa-cai-ao-dai-bieu-no-xep-ly/` | Giữ nguyên 100% | Khớp | 43 | 1 | 4 / 4 |
| 13 | `/sanpham/hoa-cai-ao-dai-bieu-hoa-hong-do/` | Giữ nguyên 100% | Khớp | 45 | 1 | 4 / 4 |
| 14 | `/blog/` | Giữ nguyên 100% | Khớp | 48 | 1 | 0 / 0 |
| 15 | `/blog/hoa-cai-ao-dai-bieu-co-nhung-mau-nao/` | Giữ nguyên 100% | Khớp | 56 | 1 | 4 / 4 |
| 16 | `/blog/hoa-cai-ao-dai-bieu-la-gi-chon-mau-phu-hop/` | Giữ nguyên 100% | Khớp | 54 | 1 | 4 / 4 |
| 17 | `/blog/kinh-nghiem-chon-hoa-cai-ao-no-8-canh-hoa-hong-do/` | Giữ nguyên 100% | Khớp | 57 | 1 | 5 / 5 |
| 18 | `/blog/huong-dan-dat-hoa-cai-ao-dai-bieu-so-luong-lon/` | Giữ nguyên 100% | Khớp | 50 | 1 | 5 / 5 |
| 19 | `/lien-he/` | **Mới bổ sung** | Khớp | 57 | 1 | 0 / 0 |

## 2. Xử lý các thành phần đặc biệt
- **4 template gốc (`post-detail.html`, `blog-detail.html`, `page.html`, `blog.html`):** Cả 4 đều có `<meta name="robots" content="noindex, follow">` và **KHÔNG** bị `Disallow` trong `robots.txt` để bot đọc được chỉ thị `noindex`.
- **3 URL legacy (`/sanpham/bang-ten-the-ten/`, `/sanpham/huy-hieu-la-co-chu-nhat/`, `/sanpham/huy-hieu-tron/`):** Giữ nguyên trên disk, **không xóa và không tự ý chọn URL đích** (thuộc Nhóm B). Phương án đề xuất khi có dữ liệu Google Search Console: dùng HTTP 301 trên Cloudflare (ưu tiên) hoặc `<link rel="canonical">` + `<meta http-equiv="refresh">` nếu chỉ dùng GitHub Pages (lưu ý meta refresh không phải HTTP 301 thật).
- **25 tag trong `assets/data.json`:** Không tạo 25 trang HTML tĩnh trùng lặp; tiếp tục hỗ trợ lọc `/?tag={slug}` và fallback `404.html`.
- **`sitemap.xml`:** Thống nhất 1 định dạng sạch (`<loc>` + `<lastmod>`) trên cả `tools/build-static.js`, `tools/prerender.js` và `admin.html` (`SitePublisher.buildSitemapXml()`), hiện có 19 URL live, không chứa URL noindex/redirect/legacy/404.
- **Google Tag Manager (`GTM-WMSC3TD7`):** Bảo toàn trên 100% 19 trang live và cả 4 template.
- **Email doanh nghiệp:** Đã sửa triệt để `hoacaidaibieu@gmail.com` → `hoacaiaodaibieu@gmail.com` trên toàn bộ trang live và template.
