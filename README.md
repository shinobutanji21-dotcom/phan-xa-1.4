# Phản Xạ Cầu Lông — v1.4.0

Website tĩnh 100% HTML/CSS/JS thuần — không React/Vue/Angular, không Node/npm, không build,
không API/dịch vụ bên ngoài (font hệ thống, không CDN nào).

## Có gì mới ở v1.4.0

**Đếm Số Lần — thiết kế lại hoàn toàn theo Set:**
- Bỏ chế độ đếm thủ công (chạm để đếm) — giờ chỉ còn đếm tự động theo nhịp, đúng như tập thật.
- Thêm **thiết lập theo Set**: Số set / Số lần mỗi set / Thời gian nghỉ giữa set.
- Luồng hoạt động: đếm hết 1 set → tự thông báo bằng giọng nói → nghỉ đếm ngược → tự chuyển
  set tiếp theo → lặp lại đến khi xong toàn bộ set → thông báo hoàn thành → **tự động reset về
  Set 1 / 0 lần**, sẵn sàng cho buổi tập kế tiếp mà không cần bấm gì thêm.
- Nút "−1" và "Đặt lại" vẫn giữ để chỉnh tay khi cần.

**Ngôn ngữ — mở rộng thành ứng dụng vừa tập vừa học ngoại ngữ:**
- Hỗ trợ 13 ngôn ngữ: Tiếng Việt, English, 日本語, 한국어, 中文, Français, Italiano, Español,
  Deutsch, Português, Русский, ภาษาไทย, Bahasa Indonesia — dùng chung cho cả 2 tab.
- 5 từ chỉ hướng (Trên/Dưới/Trái/Phải/Giữa) được dịch chuẩn xác ở toàn bộ 13 ngôn ngữ.
- Các chiêu chuyên môn (Đập, Bỏ nhỏ, Phông, Giao ngắn, Giao dài, Tạt chéo...) được dịch ở
  9 ngôn ngữ phổ biến (Anh/Nhật/Pháp/Ý/Tây Ban Nha/Đức/Bồ Đào Nha/Trung/Hàn) theo thuật ngữ
  cầu lông tiêu chuẩn quốc tế. Với các ngôn ngữ chưa có bản dịch riêng cho một chiêu cụ thể,
  app sẽ tự động đọc bằng tiếng Việt để không hiển thị sai — thà chính xác bằng tiếng Việt còn
  hơn đoán bừa một thuật ngữ không chuẩn.
- Phần Đếm Số Lần đọc số bằng giọng bản xứ của ngôn ngữ đã chọn — cách luyện nghe số đếm bằng
  ngoại ngữ rất tự nhiên khi tập thể thao.

**Chiêu / hướng — quản lý nhanh hơn:**
- Thêm 3 nút: **Chọn tất cả**, **Bỏ chọn tất cả**, **Xoá chiêu tự thêm** (không đụng tới các
  chiêu mặc định, chỉ xoá những chiêu do bạn tự thêm).
- Đã thêm cơ chế bảo vệ: không bao giờ để danh sách hướng trống hoàn toàn khi xoá (tự giữ lại
  "Giữa" làm phương án dự phòng) — tránh vòng lặp lỗi khi bắt đầu bài tập.

## Đã sửa trong v1.3.0 (vẫn còn hiệu lực ở bản này)

- Nút Reset/Sửa/Xoá không hoạt động trên iPhone standalone (do `prompt()`/`confirm()` bị iOS
  chặn) → thay bằng modal tự viết.
- Màn hình vàng bị kẹt không tắt → sửa lại logic hiệu ứng nháy dùng chung.
- Đang đếm tự động mà đổi/thêm/xoá bài tập gây đếm nhầm → tự dừng an toàn.
- Toàn bộ thiết lập (ngôn ngữ, giọng đọc, tốc độ...) được lưu lại giữa các lần mở app.

## Cấu trúc project

```
/
├── index.html
├── css/style.css
├── js/app.js
├── images/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── apple-touch-icon.png
├── manifest.json
├── service-worker.js
├── favicon.png
├── .nojekyll
└── .github/
    └── workflows/
        └── deploy.yml
```

## ⚠️ Trước khi upload lên GitHub

**KHÔNG** upload nguyên file `.zip`. Phải **giải nén trước**, rồi upload toàn bộ nội dung bên
trong (index.html, css/, js/, images/, .github/, .nojekyll...) lên gốc repo.

### Cách làm (giao diện web, không cần cài gì)
1. Giải nén file zip ở máy
2. [github.com/new](https://github.com/new) → tạo repo mới, để **Public**
3. Vào repo → **Add file → Upload files** → kéo thả **toàn bộ nội dung đã giải nén** vào
4. **Commit changes**
5. **Settings → Pages** → Source: chọn **"GitHub Actions"** nếu thấy (nhờ sẵn `.github/workflows/deploy.yml`), theo dõi tiến trình ở tab **Actions**. Nếu không thấy tuỳ chọn đó, chọn "Deploy from a branch" → `main` → `/root`
6. Đợi 1–3 phút → mở `https://<tài-khoản>.github.io/<repo>/`

Nếu trình duyệt không kéo-thả được thư mục con (hay gặp trên Safari), dùng **GitHub Desktop**
(desktop.github.com) — kéo-thả cả thư mục vào app, Publish, rồi làm tiếp bước 5–6.

## Deploy lên Cloudflare Pages (ít lỗi vặt hơn)

[pages.cloudflare.com](https://pages.cloudflare.com) → Create a project → Upload assets →
kéo thả toàn bộ thư mục đã giải nén (đảm bảo `index.html` ở gốc) → Deploy.

## Cập nhật phiên bản sau này

Tăng số ở 2 chỗ mỗi lần cập nhật:
1. `js/app.js` → `const APP_VERSION = '1.4.1';`
2. `service-worker.js` → `const CACHE_NAME = 'phanxa-cache-v1.4.1';`

## Tương thích Safari / iPhone

- Không dùng API nào Safari không hỗ trợ
- Giọng đọc dùng Web Speech API — có sẵn trên Safari, chất lượng phụ thuộc giọng đã cài trên máy
  (Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → tải bản "Nâng cao/Premium" cho từng ngôn ngữ)
- Rung tự động bị bỏ qua trên iPhone (không hỗ trợ), không gây lỗi
- Toàn bộ hộp thoại dùng modal tự viết — không dùng `confirm()`/`prompt()`/`alert()`
- `viewport-fit=cover` + `env(safe-area-inset-*)` — không bị che bởi tai thỏ/thanh home
- Không gọi tài nguyên từ CDN nào — chạy được cả khi mất mạng sau khi cache lần đầu
