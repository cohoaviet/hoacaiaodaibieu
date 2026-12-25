# NHẬT KÝ THAY ĐỔI SEO & GEO (CHANGELOG)

**Website:** https://hoacaiaodaibieu.vn/  
**Thương hiệu:** Cờ Hoa Việt  
**Ngày thực hiện:** 25/12/2026  
**Ghi chú:** Toàn bộ thay đổi mới chỉ nằm trong **thư mục mã nguồn cục bộ**, **chưa đẩy lên GitHub / chưa triển khai production**.

---

## 1. Loại bỏ phần tử quản trị khỏi HTML công khai & bổ sung `noindex` cho trang quản trị (P0)

| File | Thay đổi | Lý do |
|---|---|---|
| `assets/js/cms-core.js` | Bổ sung các hàm `AdminLinks.mountHeaderBtn()`, `AdminLinks.mountViewBadge()`, `AdminLinks.mountBlogBar()`, `AdminLinks.mountBlogEditControls()` dùng `createElement`/`textContent`, chỉ render khi `!window.__PRERENDER__ && AuthSecurity.isAuthenticated()`. | Khách chưa đăng nhập, Googlebot và AI crawler không còn nhìn thấy chữ/nút/liên kết quản trị trong HTML tĩnh; admin đã đăng nhập vẫn giữ đầy đủ chức năng. |
| `index.html`, `blog.html`, `blog-detail.html`, `post-detail.html`, `page.html` | Gỡ bỏ HTML tĩnh của `#adminHeaderBtn` (`⚙️ CMS` trỏ tới `admin.html`), `#blogAdminBar` (`Chế độ quản trị`, `Viết bài mới`, `Quản lý tất cả bài`), `#adminBlogEditWrap`, `#adminBlogViewWrap`, `#adminEditBlogPill`, `#adminViewWrap`, `#adminPageViewWrap`. Chuyển sang gọi hàm `AdminLinks.mount*()` khi đăng nhập. | Khắc phục lỗi lộ chữ & liên kết CMS trên các trang công khai. |
| 17 file HTML tĩnh đã prerender (`blog/index.html`, `blog/*/index.html`, `sanpham/*/index.html` canonical, 4 trang danh mục) | Đồng bộ gỡ toàn bộ phần tử HTML quản trị và cập nhật đoạn JS inline tương ứng. | Đảm bảo bản HTML tĩnh hiện có sạch ngay cả trước khi chạy lại GitHub Actions Playwright. |
| `admin.html`, `ads-tracker.html` | Thêm `<meta name="robots" content="noindex, nofollow">`. | Ngăn lập chỉ mục bổ sung (lưu ý: **không thay thế xác thực phía server**). |
| `tools/prerender.js` | Chủ động gỡ các phần tử admin (nếu xuất hiện) và gỡ thẻ `noindex` của file template trước khi ghi ra file HTML tĩnh canonical. | Tránh tái phát lỗi lộ UI quản trị hoặc lọt `noindex` sang trang thật ở các lần build tiếp theo. |

---

## 2. Chuẩn hóa URL, routing, tránh soft 404, robots & sitemap (P1)

| File | Thay đổi | Lý do |
|---|---|---|
| `blog.html` | Thêm redirect phía client `hoacaiaodaibieu.vn/blog.html` → `/blog/` (chỉ chạy khi `!window.__PRERENDER__` để không ảnh hưởng `prerender.js`); sửa liên kết nội bộ `blog.html` → `blog/`. | Giảm trùng lặp giữa `/blog.html` và `/blog/`. *Trên production vẫn nên cấu hình HTTP 301 ở Cloudflare/proxy.* |
| `blog-detail.html`, `post-detail.html`, `page.html` | Thêm `<meta name="robots" content="noindex, follow">` (được `prerender.js` tự gỡ khi sinh trang tĩnh canonical). | Ngăn index các file template gốc dùng query `?s=...`. |
| `blog-detail.html` | Sửa link logo từ `blog.html` sang `blog/`. | Thống nhất internal link về URL canonical. |
| `404.html` | Chỉ chuyển hướng tới `page.html?s=...` khi slug tồn tại thật trong `assets/data.json`; các URL không tồn tại giữ nguyên màn hình 404 (`noindex, follow`) thay vì redirect về trang chủ. | Giảm nguy cơ soft 404. |
| `assets/js/cms-core.js` (`SEORouter`) | `resolveCurrentPost()` và `resolveCurrentPage()` trả về `null` khi có slug/id cụ thể nhưng không khớp, thay vì fallback sang `posts[0]`/`pages[0]`; `post-detail.html`, `blog-detail.html`, `page.html` hiển thị thông báo "Không tìm thấy". | Tránh trả nội dung sai khi URL không tồn tại (soft 404). |
| `tools/prerender.js` | Bỏ `changefreq` và `priority` khỏi `buildSitemap()`, chỉ giữ `<loc>` và `<lastmod>`. | Sitemap gọn, đúng khuyến nghị Google (Google không dùng `changefreq`/`priority`). |
| `sitemap.xml` | Tạo lại theo `assets/data.json` gồm 18 URL canonical, bỏ `changefreq`/`priority`. | Đồng nhất với `prerender.js`. |
| `robots.txt` | Bổ sung newline cuối file; giữ nguyên các rule `Allow`/`Disallow` và dòng `Sitemap:`. | Chuẩn hóa định dạng. |

---

## 3. Sửa lỗi ảnh hỏng, mã tracking trùng, SEO on-page & lỗi chính tả (P1/P2)

| File | Thay đổi | Lý do |
|---|---|---|
| `blog.html`, `blog-detail.html`, `blog/index.html`, `blog/*/index.html`, `assets/js/cms-core.js` | Đổi ảnh fallback bị 404 `assets/uploads/hoa-cai-ao-dai-bieu-cohoaviet-1.webp` → `assets/uploads/hoa-cai-ao-dai-bieu-co-nhung-mau-nao-cohoaviet-1.webp`. | Xóa lỗi 404 ở `og:image` và ảnh mặc định. |
| `page.html`, 4 trang danh mục prerendered, `assets/js/cms-core.js` | Đổi ảnh fallback bị 404 `assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet-1.webp` → `assets/uploads/hoa-cai-ao-dai-bieu-banner-cohoaviet.webp`; đổi `hoa-cai-ao-dai-bieu-hoacaiaodaibieu-1.webp` → `hoa-cai-ao-dai-bieu-no-xep-ly-cohoaviet-007.webp`. | Xóa lỗi 404 ở `og:image` và ảnh hero mặc định. |
| `page.html`, 4 trang danh mục prerendered | Gỡ dòng `gtag('js', new Date())` bị lặp và `gtag('config', 'GTM-WMSC3TD7')` thừa (dùng `dataLayer.push` đồng bộ với các trang còn lại). | Tránh khởi tạo GTM trùng. |
| `index.html` | Thay khối `Tag Từ Khóa SEO` (27 nút hashtag trùng/gần trùng) bằng khối `Nhóm Sản Phẩm Nổi Bật` gồm 9 liên kết trực tiếp tới các trang danh mục và sản phẩm chủ lực. Giữ nguyên tính năng lọc khi URL có `?tag=...`. | Cải thiện UX/điều hướng và loại bỏ dấu hiệu nhồi từ khóa. |
| `assets/data.json` & `sanpham/hoa-cai-ao-dai-bieu-mau-dep-san-xuat-theo-yeu-cau/index.html` | Viết lại `metaDesc` riêng, không còn trùng với `hoa-cai-ao-dai-bieu-no-xep-ly`. | Loại bỏ trùng lặp `meta description`. |
| `assets/data.json` & `sanpham/bang-ten-the-ten-nhan-vien/index.html` | Đổi cụm `"Giá rẻ tận xưởng"` → `"Báo giá trực tiếp tại xưởng"`. | Ngôn ngữ chuyên nghiệp, trung tính hơn. |
| `sanpham/huy-hieu-tron-in-logo/index.html` | Sửa `Login in ấn theo yêu cầu` → `Logo in ấn theo yêu cầu` (3 chỗ, gồm JSON-LD và bảng thông số). | Khắc phục lỗi chính tả còn sót trong HTML tĩnh cũ (trong `data.json` đã đúng sẵn). |
| `assets/data.json`, `index.html`, và các file prerendered | Chuyển 19 thuộc tính `alt`/`title` dạng slug không dấu (vd: `hoa cai ao dai bieu no xep ly cohoaviet 007 \| Cờ Hoa Việt (Mẫu 97)`) sang tiếng Việt có dấu tự nhiên (`Hoa cài áo đại biểu nơ xếp ly – mẫu 97 \| Cờ Hoa Việt`). | Tăng chất lượng SEO ảnh & trợ năng (accessibility). |
| Toàn bộ 18 trang canonical + 4 template | Thêm thẻ `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`. | Hoàn thiện metadata chia sẻ mạng xã hội. |
| `blog-detail.html`, `post-detail.html`, `page.html` + 16 trang chi tiết/danh mục prerendered | Thêm `width="1000" height="750"` cho `#lightbox-img`. | Hết cảnh báo thiếu kích thước thẻ `<img>`. |

---

## 4. Chuẩn hóa Schema.org cho GEO (P2)

| File | Thay đổi | Lý do |
|---|---|---|
| `assets/js/cms-core.js`, `index.html`, và 17 file HTML tĩnh canonical | Tách schema `['Organization', 'LocalBusiness']` (trước đây gộp 2 địa chỉ trong 1 node) thành **1 `Organization`** (`#organization`) và **2 `LocalBusiness` độc lập** (`#branch-hanoi` – `0975 121 636`, `#branch-hcm` – `0906 111 852`) liên kết qua `parentOrganization`. | Phản ánh đúng 2 cơ sở thực tế, giúp Google & AI hiểu rõ thực thể doanh nghiệp theo từng khu vực. |

---

## 5. Các hạng mục KHÔNG tự ý thay đổi (chờ chủ website duyệt)

1. **3 thư mục sản phẩm mồ côi cũ** (`sanpham/bang-ten-the-ten/`, `sanpham/huy-hieu-la-co-chu-nhat/`, `sanpham/huy-hieu-tron/`): chưa xóa/ghi đè vì có thể còn liên kết ngoài hoặc đang được index. Đề xuất xử lý (301 redirect hoặc xóa sau khi kiểm tra Search Console/backlink) được ghi rõ trong `SEO_GEO_OWNER_ACTIONS.md`.
2. **Email NAP sai lệch** (`hoacaidaibieu@gmail.com` ở footer HTML vs `hoacaiaodaibieu@gmail.com` trong JSON-LD): chưa tự sửa vì chưa có xác nhận email nào là chính xác.
3. **Nội dung trùng lặp (boilerplate) và thông số thực tế trên 8 trang sản phẩm / tiêu đề dài trên 3 bài blog**: chưa tự bịa thông số/giá/MOQ/thời gian sản xuất hay đổi hàng loạt tiêu đề khi chưa có dữ liệu từ doanh nghiệp.
4. **Cơ chế xác thực server cho `admin.html` & `ads-tracker.html`**: GitHub Pages là hosting tĩnh nên không có backend server; cần giải pháp hạ tầng riêng (xem `SEO_GEO_OWNER_ACTIONS.md`).
