# KẾ HOẠCH KIỂM TRA VÀ TỐI ƯU SEO + GEO

**Website:** https://hoacaiaodaibieu.vn/  
**Thương hiệu:** Cờ Hoa Việt  
**Đối tượng thực hiện:** Antigravity (AI coding agent)  
**Mục tiêu:** Cải thiện khả năng thu thập dữ liệu, lập chỉ mục, hiểu nội dung và nhận diện thương hiệu của Google/Bing và các hệ thống tìm kiếm có AI; đồng thời tăng chất lượng trải nghiệm và khả năng chuyển đổi của website.

> **Chỉ dẫn quan trọng:** Đây là yêu cầu triển khai trong mã nguồn. Hãy kiểm tra dự án thực tế trước khi sửa. Không giả định website dùng framework/CMS cụ thể. Không tự tạo dữ liệu doanh nghiệp, giá bán, đánh giá, số liệu sản xuất, chứng nhận, địa chỉ hoặc thời gian giao hàng. Không cam kết website sẽ lên top hoặc chắc chắn được AI trích dẫn. Không tự triển khai lên production, thay DNS/hosting, xóa dữ liệu hoặc thay đổi cấu hình bảo mật ngoài phạm vi khi chưa có phê duyệt.

---

## 1. Nguyên tắc thực hiện

1. **Audit trước, sửa sau.** Đọc cấu trúc thư mục, framework, cách tạo trang, router, CMS/API, cấu hình hosting và quy trình build/deploy hiện có.
2. **Tạo backup/nhánh làm việc.** Nếu có Git, tạo nhánh riêng, ví dụ `seo-geo-optimization`. Không ghi đè thay đổi chưa commit của người dùng.
3. **Không phá chức năng đang chạy.** Giữ nguyên giao diện, giỏ hàng/form/liên hệ, chức năng quản trị và dữ liệu sản phẩm trừ khi có yêu cầu cụ thể.
4. **Không dùng thủ thuật SEO.** Không nhồi từ khóa, tạo trang doorway, sinh hàng loạt trang mỏng, mua backlink spam, tạo đánh giá giả hoặc schema sai sự thật.
5. **Không suy đoán dữ liệu thực tế.** Nếu thiếu thông tin, ghi rõ `TODO: cần chủ website xác nhận`, không tự điền.
6. **Không xem robots.txt là bảo mật.** Mọi chức năng quản trị phải được bảo vệ bằng xác thực và phân quyền phía máy chủ/server, không chỉ ẩn nút bằng CSS/JavaScript.
7. **Không redirect chỉ dựa trên tên URL.** Phải xem nội dung, trạng thái HTTP, dữ liệu Search Console/backlink nếu có và chọn URL chính có căn cứ.
8. **Lưu báo cáo.** Ghi lại hiện trạng, thay đổi, file đã sửa, kết quả test, vấn đề còn tồn tại và các việc chủ website phải cung cấp.

## 2. Các phát hiện cần xác minh trong mã nguồn

Các điểm sau được ghi nhận từ lần xem website/crawl bên ngoài trước đó. Đây là **dấu hiệu cần kiểm tra lại**, không thay thế cho việc kiểm tra source code và HTTP response thực tế:

- Trang blog/sản phẩm có thể đang để lộ chữ hoặc liên kết quản trị như `Chế độ quản trị`, `Viết bài mới`, `Quản lý tất cả bài`, `Sửa bài này trong CMS`, `Lượt xem (Chỉ Admin thấy)`.
- Có dấu hiệu tồn tại song song `/blog/` và `/blog.html`.
- Có hai URL bảng tên gần giống nhau: `/sanpham/bang-ten-the-ten/` và `/sanpham/bang-ten-the-ten-nhan-vien/`.
- Trang chủ có khu vực `Tag Từ Khóa SEO` với nhiều cụm từ gần giống nhau.
- Một số nội dung có dấu hiệu lỗi chính tả/biên tập, ví dụ `Login in` thay vì `Logo in`.
- Sitemap người quản trị cung cấp có danh sách URL quan trọng, nhưng cần kiểm tra sitemap đang được phục vụ thực tế có hợp lệ, cập nhật và chỉ chứa URL canonical hay không.

**Yêu cầu:** Xác minh từng điểm trong HTML trả về cho khách chưa đăng nhập, DOM sau render, mã nguồn, response headers và kết quả crawler. Không kết luận chỉ từ ảnh chụp hoặc nội dung cache.

---

## 3. Giai đoạn 0 — Khảo sát và lập báo cáo hiện trạng

### 3.1. Khảo sát kỹ thuật

- Xác định framework/CMS/ngôn ngữ, router, cơ chế render (SSR/SSG/CSR), nơi lưu dữ liệu sản phẩm và bài viết.
- Liệt kê tất cả route công khai, route admin, trang danh mục, sản phẩm, blog, liên hệ và trang chính sách.
- Kiểm tra response HTTP của các URL quan trọng: status code, redirect chain, canonical, robots meta, title, description, H1.
- Kiểm tra phiên bản `robots.txt`, `sitemap.xml`, `site.webmanifest` đang được server trả về, không chỉ file trong repository.
- Kiểm tra HTTPS, www/non-www, slash/no-slash, URL có `.html`, chữ hoa/chữ thường, query parameters và trang lỗi 404.
- Kiểm tra các trang có nội dung chính xuất hiện trong HTML ban đầu hay chỉ được tải bằng JavaScript.
- Kiểm tra ảnh: URL, dung lượng, định dạng, kích thước, alt, lazy loading và ảnh LCP.
- Kiểm tra liên kết nội bộ, trang mồ côi, liên kết hỏng và breadcrumb.
- Nếu môi trường có công cụ, chạy Lighthouse/PageSpeed Insights hoặc bộ test tương đương cho mobile và desktop. Ghi số đo thực tế, không ước lượng.

### 3.2. Khảo sát lập chỉ mục

Nếu chủ website đã cấu hình quyền truy cập Google Search Console/Bing Webmaster Tools trong môi trường làm việc, hãy kiểm tra:

- Sitemap đã gửi, lần đọc gần nhất, trạng thái và số URL phát hiện.
- Page indexing: indexed, excluded, duplicate, crawled/discovered currently not indexed.
- URL Inspection cho trang chủ, danh mục, sản phẩm, blog và URL nghi trùng.
- Google-selected canonical và user-declared canonical.
- Performance: impressions, clicks, CTR, average position, truy vấn, trang, quốc gia, thiết bị.

Nếu không có quyền truy cập, không yêu cầu người dùng gửi mật khẩu. Hãy tạo danh sách hướng dẫn chủ website cần thao tác và ghi mục này là **chưa xác minh**.

### 3.3. Đầu ra bắt buộc của giai đoạn 0

Tạo `SEO_GEO_AUDIT.md` gồm:

- Kiến trúc và stack thực tế.
- Danh sách URL và trạng thái HTTP.
- Lỗi được xác nhận / dấu hiệu cần xác minh / không có lỗi.
- Vấn đề theo mức độ P0/P1/P2/P3.
- File dự kiến cần sửa.
- Những dữ liệu phải hỏi chủ website.

Không triển khai redirect hàng loạt trước khi hoàn tất bước khảo sát URL.

---

## 4. Giai đoạn 1 — Sửa lỗi kỹ thuật ưu tiên cao

### 4.1. Bảo vệ khu vực quản trị và loại bỏ nội dung admin khỏi trang công khai

**Kiểm tra:** HTML và DOM của trang chủ, blog, bài viết, danh mục, sản phẩm khi truy cập bằng cửa sổ ẩn danh/khách chưa đăng nhập.

**Thực hiện nếu xác nhận có lỗi:**

- Chỉ render menu/nút quản trị khi phiên đăng nhập hợp lệ và user có quyền tương ứng.
- Xác thực và phân quyền ở server/API; không chỉ kiểm tra một biến JavaScript hoặc ẩn phần tử bằng CSS.
- API quản trị phải từ chối request không có quyền (401/403 phù hợp).
- Không đưa token, dữ liệu nhạy cảm hoặc chức năng quản trị vào bundle công khai.
- Bảo vệ route `/admin.html` và mọi endpoint quản trị. Robots disallow không thay thế xác thực.
- Sau khi đã bảo vệ truy cập, cấu hình `noindex` cho trang quản trị nếu phù hợp. Không chặn crawler bằng robots trước khi chúng có cơ hội đọc `noindex`; ưu tiên bảo mật là kiểm soát truy cập.
- Kiểm thử cả khách chưa đăng nhập, user thường và admin.

**Điều kiện đạt:** khách chưa đăng nhập không thấy nút/liên kết/admin data trong HTML hoặc DOM và không gọi được API quản trị; admin vẫn dùng được đầy đủ.

### 4.2. Chuẩn hóa URL và xử lý nội dung trùng

Kiểm tra tối thiểu các cặp URL có dấu hiệu trùng:

- `/blog/` và `/blog.html`
- `/sanpham/bang-ten-the-ten/` và `/sanpham/bang-ten-the-ten-nhan-vien/`

Đồng thời crawl toàn site để tìm các biến thể URL khác.

**Quy tắc quyết định:**

1. So sánh nội dung, mục đích tìm kiếm, status code, backlink, traffic và trạng thái index nếu có.
2. Nếu hai URL có nội dung/mục đích gần như giống nhau và một URL được chọn làm URL chính, cấu hình redirect **301 một-một** từ URL cũ sang URL chính.
3. Nếu hai trang phục vụ nhu cầu khác nhau, giữ riêng và viết nội dung khác biệt; không redirect chỉ vì từ khóa gần nhau.
4. Nếu trang cần tồn tại nhưng có biến thể trùng, dùng canonical tự tham chiếu ở URL chính và canonical về URL chính ở bản trùng khi phù hợp.
5. Cập nhật toàn bộ internal links, breadcrumbs, menu, structured data và sitemap để dùng URL chính.
6. Không để redirect chain/loop; không redirect hàng loạt về trang chủ.
7. Giữ redirect lâu dài cho URL đã đổi nếu có liên kết ngoài hoặc có thể đã được lập chỉ mục.

**Điều kiện đạt:** mỗi nội dung có URL chính rõ ràng; URL chính trả 200; URL cũ (nếu đã hợp nhất) trả 301 thẳng tới URL chính; canonical, internal links và sitemap nhất quán.

### 4.3. Chuẩn hóa các biến thể domain

- Chọn duy nhất phiên bản HTTPS và host chính theo cấu hình hiện tại/traffic hiện có (không tự chọn nếu chưa kiểm tra).
- Các biến thể http, www/non-www và slash/no-slash phải redirect nhất quán bằng 301/308 phù hợp.
- Canonical phải dùng URL tuyệt đối, HTTPS và host chính.
- Không tạo redirect vòng lặp.

### 4.4. Trang lỗi

- Trang không tồn tại phải trả HTTP 404 thực sự, không trả 200 cho trang lỗi (soft 404).
- Trang đã xóa vĩnh viễn và không có trang thay thế phù hợp có thể trả 404/410.
- Không redirect URL không liên quan về trang chủ.

---

## 5. Giai đoạn 2 — Robots.txt, sitemap và khả năng crawl

### 5.1. Robots.txt

Trước tiên đọc nội dung đang được server trả về tại `https://hoacaiaodaibieu.vn/robots.txt`.

Nếu không có yêu cầu crawler-specific đặc biệt, có thể dùng cấu hình tối giản sau làm baseline:

```text
User-agent: *
Allow: /
Disallow: /admin.html
Disallow: /ads-tracker.html

Sitemap: https://hoacaiaodaibieu.vn/sitemap.xml
```

Điều chỉnh `Disallow` theo route admin/tracking thực tế của dự án. Nếu có nhóm `User-agent` riêng cho OAI-SearchBot, PerplexityBot, ClaudeBot hoặc bot khác, phải kiểm tra quy tắc có áp dụng đúng cho nhóm đó; không giả định nhóm cụ thể tự động kế thừa mọi dòng trong nhóm `*` trên mọi crawler.

Lưu ý:

- `OAI-SearchBot` liên quan đến khả năng thu thập cho ChatGPT Search; `ChatGPT-User` phục vụ truy cập theo yêu cầu của người dùng, không nên coi hai bot là một.
- Googlebot mới là crawler phục vụ lập chỉ mục Google Search thông thường. `Google-Extended` không thay thế Googlebot và không phải điều kiện để website được index trong Google Search.
- Không chặn CSS, JavaScript, ảnh hoặc tài nguyên cần thiết để render nội dung chính.
- Không dùng robots.txt để bảo vệ dữ liệu riêng tư.
- Chỉ khai báo sitemap URL chính xác, tuyệt đối và truy cập công khai.

### 5.2. Sitemap XML

Tạo hoặc sửa sitemap theo stack hiện tại. Đảm bảo:

- XML hợp lệ, UTF-8, namespace chuẩn `http://www.sitemaps.org/schemas/sitemap/0.9`.
- Chỉ chứa URL canonical, trả HTTP 200, được phép index và có nội dung hữu ích.
- Không chứa URL redirect, 404, noindex, URL admin, URL trùng hoặc URL tham số không cần index.
- `lastmod` phản ánh ngày sửa nội dung thực sự; không cập nhật tất cả URL mỗi lần build nếu nội dung không đổi.
- Không cần thêm `changefreq` và `priority` chỉ để mong tăng thứ hạng; Google không dùng các trường này làm tín hiệu lập chỉ mục/xếp hạng.
- Sitemap tự cập nhật khi thêm/sửa/xóa sản phẩm hoặc bài viết nếu kiến trúc cho phép.
- Nếu sitemap quá lớn, chia sitemap index theo loại nội dung.
- Đảm bảo sitemap dùng đúng domain canonical.

Danh sách URL từ sitemap người dùng cung cấp chỉ là dữ liệu đầu vào; phải crawl website để bổ sung các trang có giá trị và loại URL không còn phù hợp.

### 5.3. Site web manifest

- Kiểm tra file `site.webmanifest` có JSON hợp lệ.
- Xác minh `assets/uploads/icon-192.png` và `assets/uploads/icon-512.png` tồn tại, trả 200, đúng kích thước và MIME type.
- Không coi manifest là yếu tố xếp hạng SEO trực tiếp.

---

## 6. Giai đoạn 3 — SEO on-page và cấu trúc nội dung

### 6.1. Quy tắc metadata

Với mọi trang indexable:

- Có `<title>` riêng, mô tả đúng nội dung và ý định tìm kiếm; không lặp title giữa nhiều trang.
- Có meta description riêng, viết tự nhiên, nói rõ lợi ích/nội dung; không nhồi từ khóa.
- Có một H1 chính, phản ánh chủ đề trang; các H2/H3 phân cấp logic.
- Có canonical tự tham chiếu ở URL chính.
- Open Graph/Twitter metadata phù hợp khi chia sẻ mạng xã hội (không thay thế SEO).
- Có `lang="vi"` nếu nội dung chính là tiếng Việt.
- Có viewport cho mobile.
- Các trang noindex không xuất hiện trong sitemap.

Không tạo title/description bằng cách thêm hàng loạt từ khóa hoặc dùng một mẫu giống hệt cho mọi trang.

### 6.2. Phân bổ từ khóa theo ý định tìm kiếm

Dùng bảng dưới đây làm **định hướng ban đầu**, sau đó đối chiếu dữ liệu Search Console/keyword research và nội dung thực tế. Không tạo trang mới nếu không có giá trị riêng.

| Trang | Chủ đề/từ khóa trọng tâm đề xuất |
|---|---|
| Trang chủ | Xưởng sản xuất hoa cài áo đại biểu / Cờ Hoa Việt |
| Danh mục hoa cài áo đại biểu | Hoa cài áo đại biểu |
| Danh mục hoa cài áo sự kiện | Hoa cài áo sự kiện |
| Danh mục huy hiệu | Huy hiệu tròn in logo |
| Danh mục bảng tên | Bảng tên nhân viên / thẻ tên |
| Sản phẩm nơ 8 cánh | Hoa cài áo đại biểu nơ 8 cánh |
| Sản phẩm nơ xếp ly | Hoa cài áo đại biểu nơ xếp ly |
| Sản phẩm hoa hồng đỏ | Hoa cài áo đại biểu hoa hồng đỏ |

Mỗi trang phải đáp ứng một nhu cầu riêng. Tránh để trang chủ, danh mục và nhiều trang sản phẩm cùng nhắm một truy vấn chung chung theo cách giống hệt nhau.

### 6.3. Nội dung trang chủ

- Làm rõ trong phần đầu trang: Cờ Hoa Việt là đơn vị nào, cung cấp sản phẩm gì, phục vụ ai và cách liên hệ.
- Tạo điều hướng rõ đến các nhóm sản phẩm chính.
- Gỡ hoặc thay thế khu vực `Tag Từ Khóa SEO` nếu chỉ là danh sách từ khóa lặp lại. Có thể thay bằng liên kết danh mục thật sự hữu ích, mô tả ngắn và dễ sử dụng.
- Hiển thị bằng chứng kinh nghiệm thực tế: ảnh xưởng, ảnh sản phẩm, quy trình, dự án/đơn hàng đã được phép công khai và thông tin kiểm chứng được.
- Không sử dụng tuyên bố như “số 1”, “lớn nhất”, “hàng đầu” nếu không có bằng chứng độc lập.

### 6.4. Trang danh mục

Mỗi danh mục nên có:

- Đoạn giới thiệu riêng, nêu rõ sản phẩm và nhu cầu phù hợp.
- Bộ lọc/sắp xếp hữu ích nếu số lượng sản phẩm cần thiết.
- Liên kết đến sản phẩm liên quan.
- Liên kết đến hướng dẫn lựa chọn có liên quan.
- Breadcrumb.
- Nội dung không sao chép nguyên văn từ trang sản phẩm hoặc danh mục khác.

Không thêm đoạn văn dài chỉ để lặp từ khóa.

### 6.5. Trang sản phẩm

Bổ sung nếu dữ liệu thực tế có sẵn:

- Tên/mã sản phẩm.
- Chất liệu.
- Kích thước và dung sai nếu có.
- Màu sắc, kiểu dáng.
- Kiểu ghim/nam châm/cách cố định.
- Khả năng in logo hoặc tùy chỉnh.
- Quy cách đóng gói.
- Số lượng đặt tối thiểu (nếu có).
- Thời gian sản xuất/giao hàng theo điều kiện cụ thể (nếu xác nhận được).
- Cách đặt hàng, duyệt mẫu, nhận báo giá.
- Ảnh thật nhiều góc, ảnh chi tiết, ảnh sản phẩm khi sử dụng.
- Câu hỏi thường gặp dựa trên câu hỏi khách hàng thực sự.

Không tự bịa giá, kích thước, chất liệu, chính sách hoặc thời gian giao hàng. Nếu chưa có thông tin, để trống hoặc đánh dấu cần doanh nghiệp cung cấp.

### 6.6. Blog và nội dung chuyên môn

Ưu tiên các chủ đề giải quyết câu hỏi thực tế, chẳng hạn:

1. Các loại hoa cài áo đại biểu và cách phân biệt nơ 8 cánh, nơ xếp ly, hoa hồng.
2. Cách chọn kích thước hoa cài áo phù hợp với trang phục/sự kiện.
3. So sánh ghim cài và nam châm — ưu nhược điểm theo loại trang phục.
4. Quy trình đặt sản xuất hoa cài áo theo yêu cầu.
5. Những yếu tố ảnh hưởng đến báo giá khi đặt số lượng lớn.
6. Cách chọn màu hoa cài áo phù hợp với nhận diện sự kiện.
7. Quy trình thiết kế logo và nội dung trên đuôi nheo.
8. Checklist kiểm tra chất lượng trước khi nhận hàng.

Tiêu chuẩn mỗi bài:

- Trả lời trực tiếp câu hỏi ngay phần đầu.
- Cung cấp thông tin có căn cứ, ví dụ, bảng so sánh hoặc quy trình thực tế.
- Nêu tác giả/người biên tập có thật và năng lực phù hợp nếu có.
- Có ngày xuất bản và ngày cập nhật chỉ khi thật sự cập nhật.
- Có ảnh tự chụp hoặc tài liệu gốc khi có thể.
- Liên kết tới danh mục/sản phẩm phù hợp, không chèn liên kết thương mại quá mức.
- Không đăng nhiều bài gần như trùng nhau chỉ đổi vài từ khóa.

Rà soát lỗi chính tả/ngữ pháp tiếng Việt, cách dùng thuật ngữ và tên sản phẩm toàn website. Kiểm tra các cụm đã được ghi nhận như `Login in` và chỉ sửa theo ngữ cảnh đúng (ví dụ `Logo in` nếu ý nghĩa là in logo).

---

## 7. Giai đoạn 4 — GEO, dữ liệu cấu trúc và khả năng được AI hiểu/trích dẫn

### 7.1. Làm rõ thực thể doanh nghiệp

Tạo hoặc hoàn thiện trang giới thiệu doanh nghiệp, ví dụ `/gioi-thieu/`, nếu website chưa có trang tương đương.

Chỉ dùng thông tin được chủ doanh nghiệp xác nhận:

- Tên thương hiệu chính thức và tên pháp lý nếu phù hợp.
- Lĩnh vực hoạt động và nhóm sản phẩm.
- Địa chỉ từng cơ sở.
- Số điện thoại, email và giờ hoạt động.
- Mã số thuế nếu doanh nghiệp muốn công khai.
- Quy trình sản xuất và năng lực có bằng chứng.
- Hình ảnh xưởng, đội ngũ, máy móc/sản phẩm nếu được phép sử dụng.
- Khu vực phục vụ và phương thức giao hàng thực tế.

Đồng bộ tên, địa chỉ, số điện thoại (NAP) giữa website và các hồ sơ doanh nghiệp chính thức. Không gộp hai địa điểm thành một nếu thực tế là hai cơ sở riêng.

### 7.2. Structured data / Schema.org

Triển khai JSON-LD hợp lệ, chỉ khai báo đúng thông tin hiển thị và xác minh được:

- `Organization` cho thương hiệu/doanh nghiệp.
- `WebSite` cho website.
- `LocalBusiness` hoặc loại con phù hợp cho từng địa điểm kinh doanh thực tế.
- `Product` cho trang sản phẩm; chỉ thêm `Offer`, `price`, `priceCurrency`, `availability` khi có dữ liệu chính xác và được hiển thị trên trang.
- `Article`/`BlogPosting` cho bài viết; author, publisher, datePublished, dateModified phải chính xác.
- `BreadcrumbList` cho trang có breadcrumb.

Quy tắc:

- Dùng `@id` ổn định và tham chiếu nhất quán giữa các schema.
- Không tạo `AggregateRating`, `Review`, giải thưởng, chứng nhận hoặc giá giả.
- Không thêm schema cho nội dung không hiển thị hoặc không đúng thực tế.
- Không kỳ vọng schema tự động làm tăng thứ hạng hoặc chắc chắn tạo rich result.
- Chạy Google Rich Results Test và Schema Markup Validator sau khi sửa.

### 7.3. Viết nội dung thân thiện với câu trả lời AI

- Nêu rõ định nghĩa/ý chính trong 1–3 câu đầu mỗi trang chuyên môn.
- Dùng tiêu đề câu hỏi rõ ràng và phần trả lời có cấu trúc.
- Dùng bảng khi so sánh thông số hoặc lựa chọn.
- Phân biệt thông tin đã xác nhận, lời khuyên và kinh nghiệm thực tế.
- Dẫn nguồn đáng tin cậy cho nhận định bên ngoài; ghi rõ nội dung do doanh nghiệp tự cung cấp khi phù hợp.
- Thể hiện tác giả/người kiểm duyệt và thông tin liên hệ doanh nghiệp có thật.
- Tăng dữ liệu gốc: ảnh thật, quy trình thật, thông số thật, ví dụ đơn hàng đã được phép công khai.
- Viết để giải quyết câu hỏi người dùng, không tạo đoạn văn chỉ nhằm thao túng AI.

### 7.4. Crawler AI

- Đảm bảo chính sách robots cho phép bot mà doanh nghiệp muốn cho phép truy cập các trang công khai.
- Không chặn nhầm trang sản phẩm, bài viết, CSS, JS hoặc ảnh cần thiết.
- Kiểm tra log server (nếu có) để xác minh request từ crawler; không chỉ dựa vào user-agent tự khai báo vì có thể bị giả mạo.
- Không cam kết một crawler sẽ truy cập, index hoặc trích dẫn website.
- `llms.txt` có thể xem là tài liệu hỗ trợ thử nghiệm/tùy chọn nếu tạo được bản tóm tắt chính xác, nhưng không được coi là yếu tố xếp hạng Google hay bảo đảm xuất hiện trong câu trả lời AI. Chỉ tạo sau khi các phần nền tảng đã ổn định.

---

## 8. Giai đoạn 5 — Hình ảnh, hiệu năng và trải nghiệm di động

- Đặt tên file ảnh mô tả sản phẩm tự nhiên, dễ hiểu; tránh nhồi từ khóa.
- Alt text mô tả đúng nội dung ảnh; ảnh trang trí dùng alt rỗng phù hợp.
- Chuyển ảnh lớn sang WebP/AVIF khi tương thích và giữ bản fallback nếu cần.
- Khai báo `width`/`height` hoặc `aspect-ratio` để giảm layout shift.
- Lazy-load ảnh dưới màn hình đầu tiên; không lazy-load ảnh LCP/hero quan trọng.
- Dùng `srcset`/`sizes` nếu hệ thống hỗ trợ responsive images.
- Nén ảnh nhưng không làm hỏng chất lượng sản phẩm.
- Kiểm tra font, CSS/JS không dùng, request bên thứ ba và cache.
- Tránh trì hoãn quá mức nội dung chính bằng JavaScript.
- Kiểm tra mobile: menu, nút gọi, form, chữ, khoảng cách chạm, bảng và ảnh.

Đo Core Web Vitals khi có dữ liệu:

- LCP: mục tiêu tốt ≤ 2.5 giây.
- INP: mục tiêu tốt ≤ 200 ms.
- CLS: mục tiêu tốt ≤ 0.1.

Phân biệt lab data (Lighthouse) và field data (CrUX/Search Console); không kết luận trải nghiệm toàn bộ người dùng chỉ từ một lần chạy Lighthouse.

---

## 9. Giai đoạn 6 — Liên kết nội bộ và uy tín bên ngoài

### 9.1. Internal linking

- Trang chủ liên kết đến các danh mục chủ lực.
- Danh mục liên kết đến sản phẩm phù hợp.
- Bài blog liên kết đến danh mục/sản phẩm liên quan khi thực sự hữu ích.
- Trang sản phẩm liên kết tới hướng dẫn chọn mua hoặc sản phẩm liên quan.
- Dùng anchor text mô tả tự nhiên; tránh lặp chính xác từ khóa trong mọi liên kết.
- Có breadcrumb và sitemap HTML nếu phù hợp.
- Tìm và xử lý trang quan trọng không có internal link trỏ tới.

### 9.2. Tín hiệu doanh nghiệp bên ngoài

Lập danh sách việc chủ doanh nghiệp cần thực hiện:

- Xác minh và cập nhật Google Business Profile cho từng cơ sở đủ điều kiện.
- Đồng bộ NAP trên các hồ sơ doanh nghiệp đáng tin cậy.
- Có hình ảnh thật, thông tin liên hệ và danh mục ngành nghề phù hợp.
- Xin đánh giá thật từ khách hàng đã giao dịch; không mua hoặc tự tạo đánh giá.
- Xin đối tác/khách hàng đăng bài giới thiệu hoặc case study khi có sự đồng ý.
- Tìm cơ hội được nhắc đến trên các trang ngành nghề, hiệp hội, đối tác sự kiện và báo chí phù hợp.
- Theo dõi backlink và loại bỏ các chiến thuật spam; không mua gói backlink số lượng lớn.

Đây là phần có thể cần chủ doanh nghiệp thực hiện bên ngoài mã nguồn. Antigravity không tự tạo tài khoản, đăng bài, gửi đánh giá hoặc liên hệ đối tác thay người dùng khi chưa được cho phép.

---

## 10. Giai đoạn 7 — Kiểm thử sau thay đổi

### 10.1. Kiểm thử kỹ thuật

- Build thành công và không có lỗi runtime nghiêm trọng.
- Tất cả trang quan trọng trả 200.
- URL cũ đã hợp nhất trả 301 thẳng tới URL chính.
- Không có redirect loop/chain không cần thiết.
- Canonical khớp URL chính và domain chuẩn.
- Sitemap XML hợp lệ và chỉ có URL indexable canonical.
- Robots.txt hợp lệ, không chặn nhầm tài nguyên/trang quan trọng.
- Trang admin không thể truy cập/chạy API khi chưa đăng nhập.
- Khách chưa đăng nhập không thấy phần tử CMS/admin trong HTML/DOM công khai.
- 404 trả đúng status code.
- Schema JSON-LD parse được và không có dữ liệu bịa.
- Không có internal link quan trọng bị gãy.
- Form liên hệ/nút gọi/chức năng đặt hàng hiện có vẫn hoạt động.

### 10.2. Kiểm thử SEO

Với trang chủ, từng danh mục, từng sản phẩm chủ lực và ít nhất 3 bài blog:

- Title duy nhất.
- Meta description phù hợp.
- H1 rõ ràng.
- Canonical chính xác.
- Không có `noindex` ngoài ý muốn.
- Ảnh có alt phù hợp.
- Nội dung có thể đọc được khi render/crawl.
- Có internal links hữu ích.

### 10.3. Kiểm thử công cụ

Nếu có quyền truy cập, kiểm tra:

- Google Search Console: submit sitemap và URL Inspection.
- Bing Webmaster Tools: submit sitemap/URL nếu sử dụng.
- PageSpeed Insights/Lighthouse.
- Rich Results Test.
- Schema Markup Validator.

Không tuyên bố đã được index cho đến khi công cụ xác nhận.

---

## 11. Tiêu chí nghiệm thu

Chỉ đánh dấu hoàn thành khi có bằng chứng:

1. Không còn phần tử quản trị trong trang công khai khi đăng xuất; API admin được bảo vệ.
2. URL trùng đã được xử lý có căn cứ; canonical/redirect/internal link/sitemap đồng nhất.
3. `robots.txt` và `sitemap.xml` thực tế truy cập được và hợp lệ.
4. Những trang quan trọng có metadata, H1 và canonical đúng.
5. Nội dung sản phẩm/blog không bị sao chép hàng loạt, không nhồi từ khóa và không có dữ liệu bịa.
6. Schema phù hợp với dữ liệu đang hiển thị.
7. Không phát sinh lỗi build, lỗi JavaScript nghiêm trọng hoặc hỏng chức năng đặt hàng/liên hệ.
8. Có báo cáo trước/sau và danh sách việc cần chủ website xác nhận.

**Không dùng “website đã lên top” hoặc “đã được ChatGPT trích dẫn” làm tiêu chí nghiệm thu ngay sau khi sửa code.** Đây là kết quả phụ thuộc crawl, index, cạnh tranh, chất lượng nội dung, uy tín và thời gian đánh giá của từng nền tảng.

---

## 12. Cấu trúc bàn giao bắt buộc

Sau khi thực hiện, tạo các file:

- `SEO_GEO_AUDIT.md` — hiện trạng và các lỗi xác minh được.
- `SEO_GEO_CHANGELOG.md` — danh sách file đã sửa và lý do.
- `SEO_GEO_TEST_REPORT.md` — kết quả build, test, URL, status, canonical, sitemap, robots và schema.
- `SEO_GEO_OWNER_ACTIONS.md` — việc chỉ chủ website có thể thực hiện (GSC, GBP, xác nhận thông tin doanh nghiệp, ảnh thật, giá, chính sách...).

Trong câu trả lời cuối cùng, báo cáo:

1. Đã kiểm tra những gì.
2. Đã sửa những gì, kèm đường dẫn file.
3. Những URL nào đã redirect và lý do.
4. Kết quả test thực tế.
5. Những mục chưa làm được và lý do.
6. Các bước cần chủ website phê duyệt/thực hiện.
7. Không nói đã deploy production nếu chưa thực sự deploy và xác minh.

---

## 13. Thứ tự triển khai đề xuất

| Ưu tiên | Công việc | Mức độ |
|---|---|---|
| 1 | Xác minh và xử lý nội dung/admin xuất hiện công khai | P0 |
| 2 | Kiểm tra URL trùng, canonical, redirect và domain chuẩn | P1 |
| 3 | Sửa robots.txt, sitemap.xml và lỗi crawl | P1 |
| 4 | Chuẩn hóa title, description, H1 và nội dung trang chính | P1 |
| 5 | Bổ sung nội dung sản phẩm có thông số thực tế | P1 |
| 6 | Triển khai schema phù hợp | P2 |
| 7 | Tối ưu ảnh, hiệu năng và mobile | P2 |
| 8 | Hoàn thiện trang giới thiệu và thực thể doanh nghiệp | P2 |
| 9 | Xây dựng bài chuyên môn và internal links | P2 |
| 10 | Tăng tín hiệu doanh nghiệp, backlink/brand mentions chất lượng | P3 |
| 11 | Theo dõi GSC/Bing và cập nhật theo dữ liệu | Liên tục |

**Bắt đầu bằng Giai đoạn 0. Sau khi audit, tiếp tục các thay đổi an toàn trong repository theo thứ tự ưu tiên. Với thay đổi có rủi ro SEO hoặc nghiệp vụ (đặc biệt redirect, xóa trang, thay đổi dữ liệu sản phẩm), hãy ghi rõ căn cứ và đưa vào báo cáo để chủ website duyệt trước khi áp dụng production.**
