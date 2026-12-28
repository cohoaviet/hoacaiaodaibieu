# REDESIGN BLUEPRINT — hoacaiaodaibieu.vn

> **Mục tiêu:** Thiết kế lại toàn bộ website **Cờ Hoa Việt** bằng **HTML, CSS và JavaScript thuần**, hiện đại, trang trọng, tối ưu chuyển đổi B2B/đại hội, tải cực nhanh — đồng thời **giữ nguyên 100% URL và dữ liệu**.  
> **Trạng thái:** Bản thiết kế đề xuất, **chưa triển khai code**.

---

## 1. Định hướng thẩm mỹ & hệ thống thiết kế (Design System)

Sản phẩm phục vụ **Đại hội Đảng, hội nghị nhà nước, cơ quan, trường học, sự kiện doanh nghiệp** → phong cách phải **trang trọng, chuẩn mực, đáng tin cậy, sạch thoáng**, loại bỏ cảm giác rối mắt / nhiều emoji / bóng đổ cũ.

### Bảng màu đề xuất (Design Tokens)
| Token | Mã màu | Ứng dụng |
|---|---|---|
| `--color-brand` | `#8B1E24` (Đỏ đô nghi lễ) | Nút chính, điểm nhấn thương hiệu, logo, viền active |
| `--color-brand-dark` | `#5F1317` | Top bar, hover nút chính, footer sâu |
| `--color-brand-soft` | `#FAF3F3` | Nền badge, hộp tư vấn, tag nổi bật |
| `--color-gold` | `#C59A3D` (Vàng đồng sang trọng) | Huy hiệu cam kết, chi tiết nhấn đại hội, star/divider |
| `--color-gold-soft` | `#FDF8EC` | Nền box quy trình/cam kết VAT |
| `--color-zalo` | `#0068FF` | Nút hành động Zalo (nhận diện tức thì) |
| `--color-bg` | `#FAF9F7` (Trắng ngà ấm) | Nền toàn trang, dễ chịu hơn `#f8fafc` lạnh |
| `--color-surface` | `#FFFFFF` | Card, hộp sản phẩm, modal |
| `--color-ink` | `#1C1917` | Tiêu đề, chữ chính (tương phản WCAG AAA) |
| `--color-muted` | `#57534E` | Mô tả phụ, meta |
| `--color-border` | `#E7E2DC` | Viền mảnh, tinh tế |

### Typography
- Tiêu đề (`h1`, `h2`, hero): font serif hiện đại hoặc hệ sans-serif sắc nét hỗ trợ tiếng Việt tốt (ưu tiên `Be Vietnam Pro` tự host hoặc fallback hệ thống `system-ui` để **0 CLS & không phụ thuộc CDN** nếu cần tốc độ tuyệt đối).
- Nội dung: `16px`, `line-height: 1.7`, độ rộng cột đọc tối đa `72ch`.
- Quy chuẩn khoảng cách: Thang 4/8px (`--space-1` → `--space-12`), bo góc thống nhất (`8px` card, `12px` modal, `999px` pill/badge).
- **Giảm emoji lạm dụng**, thay bằng bộ icon SVG nội tuyến gọn nhẹ, đồng nét (`1.5px` stroke).

---

## 2. Cấu trúc kiến trúc website mới (HTML/CSS/JS thuần)

Điểm cải tiến lớn nhất về kỹ thuật: **tách hoàn toàn code public khỏi `admin.html` / `cms-core.js`**, giúp JS trang công khai giảm từ **200 KB → dưới 15 KB**!

```text
hoacaiaodaibieu.vn/
├── CNAME
├── robots.txt                     # Giữ AI bots + bổ sung Disallow template
├── sitemap.xml                    # 1 nguồn sinh duy nhất từ build script
├── site.webmanifest
├── favicon.ico
├── 404.html                       # Router fallback gọn nhẹ
├── index.html                     # Trang chủ (tĩnh prerendered)
├── lien-he/index.html             # [MỚI] Trang liên hệ 2 cơ sở + bản đồ + form báo giá
├── hoa-cai-ao-dai-bieu/index.html # Landing page (GIỮ URL)
├── hoa-cai-ao-su-kien/index.html  # Landing page (GIỮ URL)
├── huy-hieu-tron/index.html       # Landing page (GIỮ URL)
├── bang-ten-the-ten/index.html    # Landing page (GIỮ URL)
├── sanpham/{slug}/index.html      # 8 trang sản phẩm (GIỮ URL + thêm Product Schema)
├── blog/
│   ├── index.html                 # Danh sách blog (GIỮ URL)
│   └── {slug}/index.html          # 4 bài blog (GIỮ URL)
├── assets/
│   ├── data.json                  # GIỮ NGUYÊN định dạng tương thích CMS cũ
│   ├── uploads/                   # GIỮ NGUYÊN tên các ảnh đang dùng
│   ├── css/
│   │   ├── tokens.css             # Màu, font, spacing, shadows
│   │   ├── base.css               # Reset, typography, layout grid, container
│   │   ├── components.css         # Header, footer, card, button, badge, modal, drawer
│   │   ├── pages.css              # Hero, product detail gallery, FAQ accordion, blog
│   │   └── admin.css              # Chỉ tải trong admin.html
│   └── js/
│       ├── site.js                # (~8-12 KB) Header mobile, filter, search, gallery, lightbox, FAQ, GTM events
│       ├── cms-core.js            # CHỈ dùng cho admin.html (hoặc chuyển sang assets/admin/cms-core.js)
│       └── contact-form.js        # Xử lý form báo giá nhanh (mở Zalo/copy nội dung hoặc gửi webhook tùy chọn)
├── templates/                     # [KHUYẾN NGHỊ] Hoặc giữ ở root với noindex
│   ├── post-detail.html           # noindex, follow (giữ tương thích ở root nếu cần)
│   ├── blog-detail.html
│   ├── page.html
│   └── blog.html                  # Bổ sung noindex, follow
├── admin.html                     # Giữ nguyên chức năng CMS (nâng cấp sau Phase 1)
├── ads-tracker.html               # Đánh giá giữ/thay bằng GA4 + Looker Studio
└── tools/
    ├── prerender.js               # Cập nhật sinh HTML mới + Product schema + sitemap chuẩn
    └── publish-scheduled.js       # Giữ nguyên tương thích
```

> **Lưu ý tương thích:** Nếu `admin.html` và workflow GitHub Actions hiện tại phụ thuộc vào vị trí `post-detail.html`, `blog-detail.html`, `page.html`, `blog.html` ở thư mục gốc, chúng ta sẽ **giữ nguyên vị trí các file template này ở root** trong giai đoạn đầu để tránh gãy tự động hóa.

---

## 3. Điều hướng mới (Navigation Architecture)

Thay vì 3 tầng header dày đặc (top bar + header + pill bar) + sidebar dài trên mọi trang:
- **Top Announcement Bar (1 dòng gọn trên desktop, rút gọn trên mobile):**  
  `Xưởng sản xuất trực tiếp HN & TP.HCM • Thiết kế miễn phí • Xuất VAT` | `HN: 0975 121 636` | `HCM: 0906 111 852`
- **Main Header (sticky 1 tầng sạch, cao 68–72px):**
  - Trái: Logo Cờ Hoa Việt (`svg` + tên thương hiệu).
  - Giữa (Desktop): Menu ngang 6 mục rõ ràng:
    `Trang chủ` | `Hoa đại biểu` | `Hoa sự kiện` | `Huy hiệu` | `Bảng tên` | `Blog` | `Liên hệ`
  - Phải: Nút tìm kiếm gọn (icon mở bar) + nút CTA nổi bật **`Báo giá Zalo`** (màu `--color-brand` / `--color-zalo`).
  - Mobile: Logo + icon Gọi nhanh + nút `☰ Menu` (drawer trượt từ phải, có đầy đủ danh mục & 2 số hotline).
- **Breadcrumb** chuẩn ở tất cả trang con (`Trang chủ › Danh mục › Sản phẩm`).
- **Mobile Bottom Sticky Bar** (thay 2 nút tròn rung): Thanh mỏng 3 hành động rõ ràng: `📞 Gọi HN` | `📞 Gọi HCM` | `💬 Nhắn Zalo` (tối ưu ngón tay cái, không che nội dung, không rung gây khó chịu).

---

## 4. Wireframe Trang chủ (Homepage Wireframe)

### Desktop (1200–1280px)
```text
┌────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR: Xưởng trực tiếp HN & HCM • VAT 0107346603   HN: 0975... | HCM:... │
├────────────────────────────────────────────────────────────────────────────┤
│ [LOGO] Cờ Hoa Việt   Trang chủ | Hoa ĐB | Hoa SK | Huy hiệu | Bảng tên | Blog | Liên hệ   [🔍] [Báo giá Zalo] │
├────────────────────────────────────────────────────────────────────────────┤
│ HERO SECTION (2 cột, nền trắng ngà + nhấn đỏ đô/vàng đồng)                 │
│  [Badge: Xưởng sản xuất trực tiếp]                                         │
│  H1: Hoa Cài Áo Đại Biểu, Huy Hiệu & Bảng Tên Sản Xuất Theo Yêu Cầu        │
│  Mô tả ngắn 2 dòng (đại hội, hội nghị, thiết kế miễn phí, giao toàn quốc)  │
│  [CTA chính: Nhận mẫu & Báo giá Zalo]   [CTA phụ: Gọi 0975 121 636]        │
│  (Phải: Lưới ảnh 3 mẫu thực tế sắc nét, tỷ lệ đẹp, không chữ đè rối)      │
├────────────────────────────────────────────────────────────────────────────┤
│ TRUST BAR (4 cột icon SVG tinh gọn)                                        │
│  [Giá gốc tại xưởng] [Thiết kế miễn phí 15'] [Ruy băng cắt nhiệt] [Hóa đơn VAT] │
├────────────────────────────────────────────────────────────────────────────┤
│ DANH MỤC CHỦ LỰC (4 card lớn dẫn thẳng về 4 Landing Page SEO)              │
│  [Hoa Cài Áo Đại Biểu] [Hoa Cài Áo Sự Kiện] [Huy Hiệu Tròn & Lá Cờ] [Bảng Tên Nhân Viên] │
├────────────────────────────────────────────────────────────────────────────┤
│ SẢN PHẨM NỔI BẬT (Tabs lọc: Tất cả | Hoa ĐB | Hoa SK | Huy hiệu | Bảng tên + Ô tìm) │
│  [Card 1] [Card 2] [Card 3] [Card 4]                                       │
│  [Card 5] [Card 6] [Card 7] [Card 8]   (Grid 4 cột, không sidebar chật!)   │
├────────────────────────────────────────────────────────────────────────────┤
│ QUY TRÌNH ĐẶT HÀNG 4 BƯỚC (Nền ấm, số lớn vàng đồng)                       │
│  01. Gửi mẫu/SL → 02. Thiết kế & duyệt file → 03. Sản xuất → 04. Giao hàng │
├────────────────────────────────────────────────────────────────────────────┤
│ CẨM NANG & KIẾN THỨC (Blog — 4 bài mới nhất, grid 4 cột, link "Xem tất cả")│
│  [Blog 1] [Blog 2] [Blog 3] [Blog 4]                                       │
├────────────────────────────────────────────────────────────────────────────┤
│ KHU VỰC BÁO GIÁ NHANH / LIÊN HỆ 2 XƯỞNG                                    │
│  Trái: Cơ sở HN & TP.HCM, giờ làm việc, Email chuẩn, MST                   │
│  Phải: Card CTA chọn nhanh loại SP + SL → mở Zalo với tin nhắn soạn sẵn!   │
├────────────────────────────────────────────────────────────────────────────┤
│ FOOTER (3-4 cột cân đối, nền #5F1317, tương phản cao)                      │
└────────────────────────────────────────────────────────────────────────────┘
```

### Mobile (360–430px)
- Header 1 hàng gọn (`Logo` + `🔍` + `☰`), không chồng 3 thanh nav.
- Hero xếp dọc: H1 ngắn gọn → nút CTA to rõ (`≥ 48px` touch target) → 1 ảnh đại diện LCP (`fetchpriority="high"`).
- Trust bar: grid `2×2`.
- Danh mục chủ lực: grid `2×2` hoặc carousel cuộn ngang mượt.
- Sản phẩm: **grid `2` cột** trên màn ≥ 360px (hoặc 1 cột rộng cho ảnh rõ chi tiết — khuyến nghị 2 cột gọn, nút `Xem mẫu`).
- Bottom sticky bar cố định 3 nút: `Gọi HN` | `Gọi HCM` | `Zalo`.

> **Tư vấn tính năng "Báo giá nhanh qua Zalo soạn sẵn":** Chỉ cần HTML/JS thuần, không cần backend! Khách chọn: *Loại sản phẩm + Số lượng dự kiến + Ngày cần hàng* → bấm nút → JS tự tạo `https://zalo.me/0975121636?text=...` hoặc copy sẵn nội dung & mở Zalo + bắn event GTM `generate_lead`.

---

## 5. Thiết kế Trang Sản Phẩm (`/sanpham/{slug}/`)

### Desktop Layout (Không dùng sidebar cũ gây bó hẹp ảnh!)
```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Trang chủ › Hoa Cài Áo Đại Biểu › Nơ 8 Cánh                   │
├──────────────────────────────────────┬─────────────────────────────────────┤
│ CỘT TRÁI (55%) — GALLERY TƯƠNG TÁC   │ CỘT PHẢI (45%) — THÔNG TIN & CTA    │
│ ┌──────────────────────────────────┐ │ [Badge danh mục]                    │
│ │  Ảnh lớn (4:3, bấm để Zoom/      │ │ H1: Hoa Cài Áo Đại Biểu Nơ 8 Cánh   │
│ │  Lightbox toàn màn hình)         │ │ Mô tả ngắn 2 dòng (metaDesc)        │
│ └──────────────────────────────────┘ │                                     │
│ [Thumb 1] [Thumb 2] [Thumb 3] [...]  │ BẢNG QUY CÁCH NHANH                 │
│ (Tự rút từ ảnh đại diện + ảnh thực   │ • Màu sắc:   [colors]               │
│  tế trong bài viết + ảnh orphan đẹp) │ • Chất liệu: [material]             │
│                                      │ • Quy cách:  [styleSpec]            │
│                                      │ • Mặt sau:   Ghim cài / Nam châm    │
│                                      │ • Xuất VAT:  Có (MST 0107346603)    │
│                                      │                                     │
│                                      │ [Giá sỉ theo số lượng — Liên hệ]    │
│                                      │ [🔵 Chat Zalo nhận mẫu & báo giá]   │
│                                      │ [🔴 Gọi HN: 0975 121 636]           │
│                                      │ [⚪ Gọi HCM: 0906 111 852]          │
│                                      │ 4 cam kết nhỏ: Thiết kế 0đ • Giao gấp│
├──────────────────────────────────────┴─────────────────────────────────────┤
│ NỘI DUNG CHI TIẾT (cột đọc 760px căn giữa hoặc kèm Mục lục sticky bên phải)│
│  • Giới thiệu & ứng dụng thực tế                                           │
│  • Bảng kích thước / tùy chọn in ấn (responsive horizontal scroll)         │
│  • Hình ảnh sản xuất thực tế (grid 2-3 cột click zoom, không kéo dài vô tận)│
│  • Video YouTube lazy embed (nếu có)                                       │
├────────────────────────────────────────────────────────────────────────────┤
│ CÂU HỎI THƯỜNG GẶP (FAQ Accordion thuần JS — khớp FAQPage JSON-LD)         │
├────────────────────────────────────────────────────────────────────────────┤
│ SẢN PHẨM LIÊN QUAN (Grid 4 cột, cùng danh mục/tag)                         │
└────────────────────────────────────────────────────────────────────────────┘
```

### Lợi ích so với thiết kế hiện tại
1. **Above-the-fold mạnh mẽ hơn gấp nhiều lần:** Khách vào từ Google Ads thấy ngay ảnh đẹp + quy cách + nút Zalo/Gọi trong 1 màn hình đầu tiên.
2. **Tự động tạo Gallery từ dữ liệu sẵn có:** JS/prerender thu thập ảnh từ `thumb` + các thẻ `<img>` trong `content` để dựng gallery thumbnail trượt (sau này có thể bổ sung thêm ảnh đẹp từ kho 52 ảnh `ORPHAN`).
3. **Trang bị đầy đủ `Product` JSON-LD** + `BreadcrumbList` + `FAQPage` + `Organization` + `LocalBusiness`.
4. **Dễ đọc hơn trên mobile:** Bảng bọc `overflow-x: auto`, FAQ dạng `<details><summary>` thuần HTML (chạy được cả khi tắt JS!).

---

## 6. Mục tiêu hiệu năng & trải nghiệm sau Redesign

| Chỉ số | Hiện tại (ước tính từ audit) | Mục tiêu sau redesign |
|---|---|---|
| JS tải trên trang public | ~200.7 KB (`cms-core.js`) | **≤ 15 KB** (`site.js` thuần) |
| CSS tải trên trang public | ~34.5 KB (`site.css` + style tiêm JS) | **≤ 25 KB** (modular, không `!important` hack) |
| Request bên thứ 3 khi tải trang | GTM + `api.ipify.org` + `ipapi.co` | **Chỉ GTM** (`GTM-WMSC3TD7`) |
| Schema `Product` trên `/sanpham/*` | 0 / 8 | **8 / 8** |
| Lỗi email sai chính tả | 21 file HTML | **0 file** |
| Lỗi ảnh 404 trên toàn domain | 3 trang legacy | **0 trang** |
| Accessibility (`alt`, touch target, contrast) | Tốt phần `alt`, touch target/màu chưa đồng bộ | **WCAG AA+ trên toàn bộ trang** |
