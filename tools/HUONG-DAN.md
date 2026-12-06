# Trang HTML tĩnh cho hoacaiaodaibieu.vn

Mỗi bài sản phẩm, bài blog và trang đích sẽ có **một file HTML thật** với đầy đủ chữ, ảnh, FAQ, JSON-LD,
giờ đăng và người đăng, nên Google và bot AI (GPTBot, ClaudeBot, PerplexityBot...) đọc được ngay mà không cần chạy JavaScript.
URL trả về **HTTP 200** thay vì đi vòng qua 404.html.

| Loại | Đường dẫn được tạo |
|---|---|
| Bài sản phẩm | `/sanpham/{slug}/index.html` |
| Bài blog | `/blog/{slug}/index.html` và danh sách `/blog/index.html` |
| Trang đích | `/{slug}/index.html` |
| Trang chủ | `/index.html` (ghi đè tại chỗ) |
| Sơ đồ trang | `/sitemap.xml` (tạo lại theo data.json) |

## Cài đặt một lần (làm đúng thứ tự)

1. Upload toàn bộ file trong gói zip lên repo GitHub (nhánh `main`), **giữ cả thư mục ẩn `.github` và file `.nojekyll`**.
   Nếu kéo thả trên web không thấy thư mục `.github`, dùng GitHub Desktop hoặc `git push`.
2. Vào **Settings → Actions → General → Workflow permissions** → chọn **Read and write permissions** → Save.
   (Bắt buộc, nếu không workflow không ghi được trang tĩnh vào repo.)
3. Vào **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main` (hoặc `master`) / `(root)`, Custom domain = `hoacaiaodaibieu.vn`, tick **Enforce HTTPS**.
   Repo `cohoaviet/hoacaiaodaibieu` là dạng "project site" nên khi chưa gắn tên miền, web nằm ở `https://cohoaviet.github.io/hoacaiaodaibieu/`; khi tên miền hoạt động, địa chỉ này tự chuyển sang `hoacaiaodaibieu.vn`.
   Muốn tên miền chạy: ở nơi quản lý DNS trỏ 4 bản ghi `A` của tên miền gốc về các IP GitHub Pages (xem mục *Managing a custom domain* trong tài liệu GitHub Pages) và bản ghi `CNAME` của `www` về `cohoaviet.github.io`.
4. Vào tab **Actions → Tạo trang HTML tĩnh → Run workflow** để chạy lần đầu.
5. Sau 1–3 phút mở thử `https://hoacaiaodaibieu.vn/sanpham/{slug-bài-của-bạn}/`, bấm chuột phải → *Xem nguồn trang*:
   bạn phải thấy tiêu đề, nội dung bài và khối "Đăng bởi / Giờ đăng bài" nằm ngay trong HTML.

## Cách 1 (khuyên dùng): bấm “Đẩy lên GitHub” ngay trong admin

Không cần tải file về rồi upload. Làm một lần:

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - *Repository access*: chọn **Only select repositories** → `cohoaviet/hoacaiaodaibieu`.
   - *Permissions → Repository permissions → Contents*: **Read and write** (không cần quyền khác).
   - Đặt hạn dùng (vd. 90 ngày), bấm Generate và **copy token** (chỉ hiện một lần).
2. Mở `admin.html`, đăng nhập Admin → ở góc dưới bên trái bấm **Kết nối GitHub** → dán token → **Lưu & kiểm tra kết nối**.
3. Từ đó: sửa/đăng bài xong, bấm **Đẩy lên GitHub**. Hệ thống tạo **một commit** gồm `assets/data.json`, `sitemap.xml` và các ảnh mới; GitHub Actions tự dựng lại trang tĩnh, vài phút sau web cập nhật.

Lưu ý an toàn:
- Token mặc định chỉ lưu trong tab đang mở (đóng tab là mất). Chỉ tick “Ghi nhớ token” trên máy cá nhân.
- **Không gửi token cho ai**, kể cả vào khung chat. Nếu lỡ lộ: GitHub → Settings → xóa token đó và tạo token mới.
- Chỉ tài khoản **Admin** thấy nút đẩy GitHub; Editor soạn bài, Admin đẩy.
- Trước khi đẩy, hệ thống so với bản trên GitHub. Nếu GitHub có bài mà trình duyệt này không có (ví dụ bạn sửa ở máy khác), sẽ hiện cảnh báo trước khi ghi đè.
- Ảnh đã có trên GitHub không bị ghi đè; `data.json` đẩy lên không chứa tài khoản/mật khẩu.

## Cách 2: ghi vào thư mục trên máy rồi upload

Bấm **Kết nối thư mục website** (thanh dưới cùng bên trái): admin tự ghi `assets/data.json`, `sitemap.xml` và ảnh vào thư mục dự án trên máy. Sau đó bạn tự upload lên GitHub (GitHub Desktop hoặc kéo thả trên web).

## Lên lịch đăng bài (blog, sản phẩm, trang đích)

Trong form soạn bài của cả 3 loại có ô **Trạng thái đăng**: *Đăng ngay* / *Hẹn giờ đăng tự động* / *Lưu nháp*.
Chọn *Hẹn giờ*, chọn ngày giờ (giờ Việt Nam, GMT+7) rồi lưu. Phía trên các tab có bảng **📅 Lịch đăng sắp tới** liệt kê mọi bài đang hẹn, bấm ✏️ Sửa để mở bài.

Cách hoạt động:
- Bài hẹn giờ và bài nháp được lưu ở `assets/unpublished.json`; **không** nằm trong `assets/data.json` công khai, không có trong sitemap và không có trang tĩnh. Khách không thấy, admin đang đăng nhập vẫn xem trước được.
- Sau khi hẹn giờ, bấm **Đẩy lên GitHub** để lịch được lưu lên GitHub (cần làm một lần cho mỗi lần thay đổi lịch).
- Đến giờ, workflow **Tạo trang HTML tĩnh** (chạy mỗi 15 phút) tự chuyển bài sang `data.json`, đặt “Giờ đăng bài” đúng bằng giờ hẹn, dựng trang tĩnh và cập nhật sitemap. Bạn không cần mở admin hay bật máy.
- Khi nào bài hiện ra: GitHub chạy theo lịch thường trễ vài phút (đôi khi hơn chục phút), cộng thêm 1–3 phút dựng trang. Đừng hẹn đúng phút cần độ chính xác tuyệt đối.
- Mở admin sau giờ hẹn cũng tự chuyển bài sang “đã đăng”; bấm Đẩy lên GitHub là công khai ngay, không cần chờ workflow.
- Sửa bài hẹn giờ rồi chuyển sang *Đăng ngay*: giờ đăng bài sẽ là thời điểm bạn bấm lưu.
- Admin ở máy khác (chưa sửa gì) tự nạp bài hẹn giờ từ `unpublished.json` khi mở trang.

Lưu ý:
- Repo công khai thì mọi file trong repo, kể cả `unpublished.json`, về mặt kỹ thuật vẫn đọc được nếu ai đó biết đường dẫn; web không liên kết tới file này và không đưa bài vào trang công khai. Đừng để thông tin tuyệt mật trong bài chờ đăng.
- GitHub tự **tắt workflow chạy theo lịch** nếu repo không có hoạt động nào trong 60 ngày (public repo). Nếu thấy bài hẹn giờ không tự đăng: vào tab Actions bật lại workflow, hoặc bấm *Run workflow*.
- Lần đẩy đầu tiên sau khi nâng cấp, các bài nháp cũ (nếu có trong `data.json`) sẽ được chuyển sang `unpublished.json`.

## Dùng hằng ngày

- Sửa bài trong trang admin, để `assets/data.json` được cập nhật, rồi **upload `assets/data.json` (và ảnh mới trong `assets/uploads/`) lên GitHub**.
- Workflow tự chạy, tạo lại các trang tĩnh và `sitemap.xml`, rồi tự commit. Bạn không cần làm gì thêm.
- Bài mới chưa kịp tạo trang tĩnh vẫn mở được (qua 404.html) và sẽ có trang tĩnh sau lần chạy kế tiếp.
- Xóa bài hoặc đổi slug: thư mục trang tĩnh cũ được tự dọn.

## Chạy trên máy cá nhân (không bắt buộc)

```bash
npm install playwright
npx playwright install chromium
node tools/prerender.js
```

## Sau khi chạy lần đầu

- Search Console: gửi lại `https://hoacaiaodaibieu.vn/sitemap.xml`, dùng *Kiểm tra URL* cho vài trang rồi *Yêu cầu lập chỉ mục*.
- Trang tag (`/tag/...`) chưa có bản tĩnh, vẫn chạy bằng JavaScript như trước.
- Ảnh phải có thật trong `assets/uploads/` (đã upload) thì trang tĩnh mới hiện ảnh.
- `index.html` sẽ bị workflow ghi đè bằng bản đã dựng sẵn; nếu bạn sửa tay `index.html` thì cứ upload, workflow sẽ dựng lại.

## Xem thử trên máy trước khi upload

- Cách tốt nhất: dùng VS Code + tiện ích **Live Server** (hoặc chạy `npx serve .` / `python -m http.server`) rồi mở `http://localhost:...`. Mọi link và `assets/data.json` đều chạy đúng.
- Bấm đúp mở thẳng `index.html` (đường dẫn `file:///...`): các link giữa trang vẫn hoạt động, nhưng trình duyệt **chặn đọc `assets/data.json`** nên web hiển thị dữ liệu mẫu có sẵn trong code, không phải bài thật của bạn. Đây là giới hạn bảo mật của trình duyệt, không phải lỗi.
- Địa chỉ `https://cohoaviet.github.io/hoacaiaodaibieu/` và tên miền `hoacaiaodaibieu.vn` đều chạy đúng. Trên địa chỉ github.io, link dùng dạng `post-detail.html?s=...`; trên tên miền thì dùng đường dẫn đẹp `/sanpham/...`.
- Các thẻ canonical, og:url và sitemap luôn trỏ về `https://hoacaiaodaibieu.vn`, nên chỉ nên gửi sitemap cho Google khi tên miền đã mở được bằng HTTPS.
