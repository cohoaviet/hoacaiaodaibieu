# EMAIL STANDARDIZATION REPORT — hoacaiaodaibieu.vn (V4.0)

> **Email doanh nghiệp chính thức duy nhất:** `hoacaidaibieu@gmail.com`  
> **Email cũ không được sử dụng:** `hoacaiaodaibieu@gmail.com`

## 1. Kết quả rà soát & chuẩn hóa toàn bộ source code
| Phạm vi kiểm tra | `hoacaidaibieu@gmail.com` | `hoacaiaodaibieu@gmail.com` | Email khác | Trạng thái |
|---|---:|---:|---:|---|
| 19 trang HTML live (gồm `/lien-he/`) | Đầy đủ trên Header/Footer/Nội dung/JSON-LD | **0** | **0** | Đã kiểm tra và đạt |
| 4 template (`post-detail`, `blog-detail`, `page`, `blog`) | Đầy đủ | **0** | **0** | Đã kiểm tra và đạt |
| 3 trang legacy (`sanpham/bang-ten-the-ten/`, `huy-hieu-la-co-chu-nhat/`, `huy-hieu-tron/`) | Đầy đủ | **0** | **0** | Đã kiểm tra và đạt |
| JavaScript (`cms-core.js`, `contact-form.js`, `site.js`) | Đầy đủ | **0** | **0** | Đã kiểm tra và đạt |
| `tools/build-static.js` & `llms.txt` | Đầy đủ | **0** | **0** | Đã kiểm tra và đạt |
| JSON-LD `Organization` & `LocalBusiness` | Đầy đủ | **0** | **0** | Đã kiểm tra và đạt |
| **Tổng cộng (toàn bộ file web/code)** | **185 vị trí** | **0** | **0** | **Đạt 100%** |

## 2. Chuẩn hóa liên kết `mailto:`
Tất cả liên kết email trên các trang live sử dụng đúng cú pháp:
```html
<a href="mailto:hoacaidaibieu@gmail.com">hoacaidaibieu@gmail.com</a>
```
Và form soạn yêu cầu báo giá (`assets/js/contact-form.js`) tạo liên kết `mailto:hoacaidaibieu@gmail.com?subject=...&body=...`.

## 3. Hạng mục giữ nguyên
Không thay đổi số điện thoại (`0975 121 636`, `0906 111 852`, `0377 548 632`), địa chỉ 2 cơ sở hay Mã số thuế (`0107346603`).
