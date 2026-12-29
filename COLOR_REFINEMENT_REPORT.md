# COLOR REFINEMENT REPORT — hoacaiaodaibieu.vn (V4.0)

## 1. Bảng so sánh màu Computed CSS thực tế (đo bằng Google Chrome)

| Thành phần | V2 (Trước V4.0) | V4.0 (Sau khi tinh chỉnh) | Đánh giá |
|---|---|---|---|
| **Top Bar** (`background`) | `#5F1317` (đỏ đậm) | **`#F7F8FA`** (`rgb(247, 248, 250)`) | Sáng, chữ `#666666` / hotline `#1C1917` |
| **Header** (`background`) | `rgba(255,255,255,0.96)` + tên brand đỏ | **`#FFFFFF`** (`rgb(255, 255, 255)`) | Trắng hoàn toàn, logo `#1C1917`, menu `#222222` |
| **Nav active** | Nền đỏ nhạt `#FAF3F3` | Chữ `#8B1E24` + gạch dưới mảnh `2px` | Giảm mảng màu đỏ |
| **Landing Hero** | Gradient đỏ đô đậm `#5F1317 → #8B1E24` | **`#F7F8FA`** nền sáng, viền `#E5E7EB`, chữ `#1C1917` | Sáng, hiện đại, dễ đọc |
| **Homepage Hero** | Gradient trắng → đỏ nhạt `#FAF3F3` | Gradient trắng → xám sáng `#F7F8FA` | Giảm đỏ |
| **Main / Body** | `#FAF9F7` | **`#FFFFFF`** (`rgb(255, 255, 255)`) | Nền trắng sạch |
| **Footer** (`background`) | `#5F1317` (đỏ đô đậm) | **`#FFFFFF`** (`rgb(255, 255, 255)`) | Trắng hoàn toàn, `h3` `#222222`, `p` `#555555`, viền `#E5E7EB` |
| **Filter Tab active / CTA không phải Gọi/Zalo** | Đỏ `#8B1E24` | **`#1C1917`** (đen than trung tính) | Nhấn tinh tế, nhường điểm nhấn cho nút Gọi/Zalo |

## 2. Xác nhận BẢO TOÀN 100% màu nút Gọi & Zalo
| Nút | Computed CSS sau V4.0 | Trạng thái |
|---|---|---|
| **Zalo** (`.btn-zalo`) | `bg: rgb(0, 104, 255)` (`#0068FF`), `color: rgb(255, 255, 255)` | **Giữ nguyên 100%** |
| **Mobile Sticky Zalo** (`.mobile-action-zalo`) | `bg: rgb(0, 104, 255)` (`#0068FF`), `color: rgb(255, 255, 255)` | **Giữ nguyên 100%** |
| **Gọi HN** (`.btn-primary`, `.mobile-action-hn`) | `bg: rgb(139, 30, 36)` (`#8B1E24`), `color: rgb(255, 255, 255)` | **Giữ nguyên 100%** |
| **Gọi HCM desktop** (`.btn-outline`) | `bg: rgb(255, 255, 255)`, `color: rgb(28, 25, 23)`, `border: rgb(214, 207, 199)` | **Giữ nguyên 100%** |
| **Gọi HCM mobile** (`.mobile-action-hcm`) | `bg: rgb(250, 243, 243)`, `color: rgb(139, 30, 36)`, `border: rgb(232, 207, 207)` | **Giữ nguyên 100%** |
