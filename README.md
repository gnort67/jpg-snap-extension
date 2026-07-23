# JPG Snap — Image to JPG Converter

<p align="center">
  <img src="icons/icon128.png" width="96" alt="JPG Snap icon">
</p>

<p align="center">
  A Chrome extension that saves any image as JPG in one click, with custom quality, save folder, and filename settings.<br>
  Tiện ích Chrome giúp lưu bất kỳ ảnh nào sang JPG chỉ với một cú nhấp, cùng cài đặt chất lượng, thư mục lưu và tên tệp tuỳ chỉnh.
</p>

---

## 🇬🇧 English

### Features

- **Right-click to save** — Right-click any image on any webpage and select "Save Image as JPG"
- **Popup image scanner** — Opens a popup that lists every image on the current page; save one, several, or all at once
- **Custom quality** — JPEG quality slider from 10–100 (default: 92)
- **Custom save folder** — Save into a subfolder inside Downloads with **any name you like** — including Vietnamese/Unicode names, spaces, and nested paths like `Ảnh/Đã chuyển` — as long as it follows Windows folder-naming rules (no `\ / : * ? " < > |`)
- **Filename templates** — Use variables `{original}`, `{date}`, `{time}`, `{datetime}` to name files automatically, with a live filename preview
- **Conflict action** — Choose auto-rename, overwrite, or prompt when a file already exists
- **Theme** — Light, Dark, or follow System preference, applied instantly with no flash on open
- **Language** — English, Tiếng Việt, or follow System default
- **Transparency handling** — PNG/WebP transparency is filled with white before conversion
- **Notifications** — Optional system notification after each save
- **Settings that stick** — Every preference (quality, folder, theme, language…) is saved automatically via Chrome's synced storage and remembered the next time you open the popup or the browser itself
- **Skeleton loading & busy states** — The popup shows placeholder rows while scanning a page, and every save button shows a spinner and disables itself while working, so you always know what's happening

### Installation (Developer Mode)

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `jpg-snap` folder
6. The extension icon will appear in your toolbar

> **Note:** Icons are already included in `icons/`. If you ever want to regenerate them, see [Icon Generation](#icon-generation) below.

### Usage

**Method 1 — Context menu:**
1. Right-click any image on a webpage
2. Select **"Save Image as JPG"**
3. The image is converted and saved to your Downloads (or configured subfolder)

**Method 2 — Popup scanner:**
1. Click the extension icon in your toolbar
2. The popup shows all images found on the current page (with a skeleton loading animation while it scans)
3. Click the download button on any image to save it individually
4. Or select multiple images and click **"Save selected"**
5. Or click **"Save all as JPG"** to batch-save everything — each button shows a spinner and disables while it's working

**Settings:**
- Click the settings icon (gear) in the popup header, or
- Go to `chrome://extensions/` → Find the extension → Click **Details** → **Extension options**

All settings save instantly and are remembered across sessions — no need to reconfigure anything after a restart.

### Filename Template Variables

| Variable | Description | Example |
|---|---|---|
| `{original}` | Original filename without extension | `photo_sunset` |
| `{date}` | Current date (YYYYMMDD) | `20250115` |
| `{time}` | Current time (HHmmss) | `143022` |
| `{datetime}` | Date and time combined | `20250115_143022` |

**Examples:**
- `{original}` → `photo_sunset.jpg`
- `{original}_{date}` → `photo_sunset_20250115.jpg`
- `converted_{datetime}` → `converted_20250115_143022.jpg`

### Custom subfolder naming

The **Downloads subfolder** save mode lets you type any folder name you want — it's no longer limited to plain English letters and numbers. You can use Vietnamese characters, spaces, and nested paths (`/`), e.g. `Ảnh sản phẩm/Đã nén`. The only restriction is the set of characters Windows itself forbids in a folder name: `\ / : * ? " < > |` (trailing dots/spaces are trimmed automatically).

### Icon Generation

Run the included Python script to regenerate all required icon sizes:

```bash
pip install Pillow
python generate_icons.py
```

This creates `icons/icon16.png`, `icon32.png`, `icon48.png`, and `icon128.png`.

### Permissions

| Permission | Reason |
|---|---|
| `contextMenus` | Add "Save Image as JPG" to right-click menu |
| `downloads` | Save converted images to disk |
| `storage` | Persist your settings across sessions |
| `activeTab` | Access the current tab to scan images |
| `scripting` | Inject canvas conversion code into page |
| `host_permissions: <all_urls>` | Allow image conversion on any website |

### Known Limitations

- Images with strict CORS policies may fall back to direct download (original format)
- GIF conversion saves the first frame only
- Data URIs embedded in pages are excluded from the scanner

---

## 🇻🇳 Tiếng Việt

### Tính năng

- **Chuột phải để lưu** — Chuột phải vào bất kỳ ảnh nào trên trang web và chọn "Save Image as JPG"
- **Quét ảnh từ popup** — Mở popup để xem toàn bộ ảnh trên trang hiện tại; lưu từng ảnh, nhiều ảnh đã chọn, hoặc tất cả cùng lúc
- **Chất lượng tuỳ chỉnh** — Thanh trượt chất lượng JPEG từ 10–100 (mặc định: 92)
- **Thư mục lưu tuỳ chỉnh** — Lưu vào thư mục con trong Downloads với **tên tuỳ ý** — kể cả tiếng Việt có dấu, khoảng trắng, và đường dẫn lồng nhau như `Ảnh/Đã chuyển` — miễn tuân thủ quy tắc đặt tên thư mục của Windows (không chứa `\ / : * ? " < > |`)
- **Mẫu tên tệp** — Dùng biến `{original}`, `{date}`, `{time}`, `{datetime}` để đặt tên tự động, kèm xem trước tên tệp theo thời gian thực
- **Xử lý trùng tên** — Chọn tự đổi tên, ghi đè, hoặc hỏi khi tệp đã tồn tại
- **Giao diện** — Sáng, Tối, hoặc theo hệ thống, áp dụng ngay lập tức không bị nháy màu khi mở
- **Ngôn ngữ** — English, Tiếng Việt, hoặc theo mặc định hệ thống
- **Xử lý trong suốt** — Nền PNG/WebP trong suốt được tô trắng trước khi chuyển đổi
- **Thông báo** — Thông báo hệ thống tuỳ chọn sau mỗi lần lưu
- **Cài đặt luôn được ghi nhớ** — Mọi tuỳ chỉnh (chất lượng, thư mục, giao diện, ngôn ngữ…) được tự động lưu qua bộ nhớ đồng bộ của Chrome và giữ nguyên ở lần mở popup hoặc trình duyệt tiếp theo
- **Hiệu ứng loading skeleton & trạng thái đang xử lý** — Popup hiển thị các dòng khung xương khi đang quét trang, và mọi nút lưu đều hiện biểu tượng xoay kèm tự vô hiệu hoá trong lúc xử lý, giúp bạn luôn biết ứng dụng đang làm gì

### Cài đặt (Chế độ Developer)

1. Tải hoặc clone repository này
2. Mở Chrome và truy cập `chrome://extensions/`
3. Bật **Developer mode** (công tắc ở góc trên bên phải)
4. Nhấn **Load unpacked**
5. Chọn thư mục `jpg-snap`
6. Biểu tượng tiện ích sẽ xuất hiện trên thanh công cụ

> **Lưu ý:** Icon đã có sẵn trong thư mục `icons/`. Nếu muốn tạo lại, xem [Tạo Icon](#tạo-icon) bên dưới.

### Cách sử dụng

**Phương thức 1 — Menu chuột phải:**
1. Chuột phải vào bất kỳ ảnh nào trên trang web
2. Chọn **"Save Image as JPG"**
3. Ảnh được chuyển đổi và lưu vào Downloads (hoặc thư mục đã cấu hình)

**Phương thức 2 — Popup quét ảnh:**
1. Nhấn vào biểu tượng tiện ích trên thanh công cụ
2. Popup hiển thị tất cả ảnh tìm thấy trên trang hiện tại (có hiệu ứng khung xương trong lúc quét)
3. Nhấn nút tải xuống trên từng ảnh để lưu riêng lẻ
4. Hoặc chọn nhiều ảnh rồi nhấn **"Lưu đã chọn"**
5. Hoặc nhấn **"Lưu tất cả dạng JPG"** để lưu hàng loạt — mỗi nút sẽ hiện biểu tượng xoay và tự khoá lại trong lúc xử lý

**Cài đặt:**
- Nhấn biểu tượng bánh răng trong header popup, hoặc
- Vào `chrome://extensions/` → Tìm tiện ích → **Chi tiết** → **Tuỳ chọn tiện ích**

Mọi cài đặt được lưu ngay lập tức và luôn được ghi nhớ giữa các phiên — không cần cấu hình lại sau khi khởi động lại trình duyệt.

### Biến trong mẫu tên tệp

| Biến | Mô tả | Ví dụ |
|---|---|---|
| `{original}` | Tên tệp gốc (không đuôi mở rộng) | `photo_sunset` |
| `{date}` | Ngày hiện tại (YYYYMMDD) | `20250115` |
| `{time}` | Giờ hiện tại (HHmmss) | `143022` |
| `{datetime}` | Ngày và giờ kết hợp | `20250115_143022` |

**Ví dụ:**
- `{original}` → `photo_sunset.jpg`
- `{original}_{date}` → `photo_sunset_20250115.jpg`
- `converted_{datetime}` → `converted_20250115_143022.jpg`

### Đặt tên thư mục con tuỳ ý

Chế độ lưu **Thư mục con trong Downloads** cho phép bạn nhập bất kỳ tên thư mục nào — không còn giới hạn chỉ chữ và số tiếng Anh. Bạn có thể dùng tiếng Việt có dấu, khoảng trắng, và đường dẫn lồng nhau (`/`), ví dụ `Ảnh sản phẩm/Đã nén`. Giới hạn duy nhất là những ký tự mà chính Windows không cho phép trong tên thư mục: `\ / : * ? " < > |` (dấu chấm/khoảng trắng ở cuối tên sẽ tự động được cắt bỏ).

### Tạo Icon

Chạy script Python đính kèm để tạo lại các kích thước icon cần thiết:

```bash
pip install Pillow
python generate_icons.py
```

Script tạo ra `icons/icon16.png`, `icon32.png`, `icon48.png`, và `icon128.png`.

### Quyền truy cập

| Quyền | Lý do |
|---|---|
| `contextMenus` | Thêm "Save Image as JPG" vào menu chuột phải |
| `downloads` | Lưu ảnh đã chuyển đổi ra đĩa |
| `storage` | Lưu cài đặt giữa các phiên |
| `activeTab` | Truy cập tab hiện tại để quét ảnh |
| `scripting` | Chèn mã chuyển đổi canvas vào trang |
| `host_permissions: <all_urls>` | Cho phép chuyển đổi ảnh trên mọi trang web |

### Hạn chế đã biết

- Ảnh có chính sách CORS nghiêm ngặt có thể fallback sang tải xuống trực tiếp (định dạng gốc)
- Chuyển đổi GIF chỉ lưu khung đầu tiên
- Ảnh Data URI nhúng trong trang bị loại trừ khỏi bộ quét

---

## Tech Stack

- Manifest V3 · Vanilla JS · Canvas API · Chrome Downloads API
- Material Design 3 tokens · Be Vietnam Pro font · Material Icons Round
- No external dependencies at runtime

## Credits

Built by **trongsigmaprovip** · Powered by **Claude AI**

---

*MIT License*
