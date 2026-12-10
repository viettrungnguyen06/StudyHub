# 🎓 Kế Hoạch Dự Án: Web Học Tập Cá Nhân Kiểu LMS (Study Hub)

Bản kế hoạch này tổng hợp toàn bộ các quyết định chúng ta vừa thống nhất, đồng thời thiết kế sẵn **lộ trình học + kiến trúc + từng bước triển khai** dành riêng cho người **đã biết lập trình C cơ bản** và muốn vừa học vừa làm cùng AI.

---

## 1. Chân Dung Sản Phẩm (Chốt Phạm Vi MVP)

- **Mô hình:** Không gian tự học cá nhân (**Study Hub**) có giao diện trực quan kiểu **LMS** (trang chủ hiển thị lưới các thẻ Môn học → bấm vào mở không gian môn học gồm danh sách bài học/tài liệu + khung xem trực tiếp + thanh tiến độ).
- **Đối tượng:** Cá nhân & nhóm nhỏ bạn bè, mở lên dùng ngay, không cần đăng nhập phức tạp.
- **Dữ liệu & Chia sẻ:**
  - Mỗi người tự lưu dữ liệu riêng ngay trên trình duyệt của mình (không ai làm ảnh hưởng dữ liệu của ai).
  - Có thể **chia sẻ 1 môn học hoặc toàn bộ không gian học** cho bạn bè mở & nhập vào không gian của họ (chế độ *thêm mới*, không ghi đè các môn sẵn có của bạn bè).
- **Phong cách giao diện (UI/UX):**
  - Màu **pastel nhẹ nhàng**, bo góc mềm mại, có **icon/emoji** sinh động cho từng môn.
  - Hỗ trợ **đổi bộ màu Theme** (VD: *Sakura Pink*, *Matcha Green*, *Sky Pastel*, *Lavender*, *Cozy Dark*).

### Tính năng Giai đoạn 1 (MVP — Tập trung làm thật tốt)
1. **Trang chủ LMS (Dashboard Môn học):** Hiển thị lưới thẻ môn học (emoji, tên môn, màu nhấn, số bài đã học / tổng bài, thanh `%` tiến độ), nút Thêm / Sửa / Xóa môn học, thanh tìm kiếm nhanh.
2. **Không gian Môn học (Course View):**
   - Cột trái: Danh sách chương/mục & bài học, có checkbox đánh dấu **Đã học** để tự cập nhật `%` tiến độ.
   - Cột phải: **Khung xem tài liệu trực tiếp (Embedded Viewer)** hỗ trợ phát video YouTube, xem trước link Google Drive / PDF ngay trong trang, kèm nút **Mở tab mới** cho mọi đường link web khác.
3. **Quản lý tài liệu trong môn:** Thêm link YouTube, Google Drive, trang web, kèm tiêu đề, phân loại (Video / Tài liệu / Bài tập / Link tham khảo) và ghi chú ngắn.
4. **Đổi Theme Pastel:** Chuyển nhanh giữa 4–5 bảng màu pastel & chế độ tối, tự nhớ lựa chọn.
5. **Sao lưu & Chia sẻ với bạn bè:**
   - Xuất/Nhập file `.json` (toàn bộ hoặc **chỉ 1 môn học**).
   - Tạo **Link chia sẻ nhanh** cho 1 môn học (nén dữ liệu môn học vào đường link để gửi qua Messenger/Zalo, bạn bè bấm vào là xem trước và bấm *"Lưu vào danh sách của tôi"*).

### Tính năng mở rộng (Giai đoạn 2 — Làm sau khi MVP chạy mượt)
- Đồng hồ Pomodoro & âm thanh tập trung.
- Lịch học / Deadline bài tập theo tuần.
- Ghi chú học tập Markdown chi tiết theo từng bài.
- (Nếu sau này muốn đồng bộ giữa điện thoại & máy tính) Gắn thêm tài khoản đăng nhập bằng **Supabase** hoặc **Firebase**.

---

## 2. Bạn Đã Biết C Cơ Bản → Học Web Từ Đâu Cho Nhanh?

Tin vui là bạn đã có tư duy lập trình từ C (biến, `if/else`, vòng lặp `for/while`, hàm, mảng, `struct`). Khi sang làm web, bạn chỉ cần ánh xạ kiến thức cũ sang 3 thứ mới:

| Kiến thức web | Vai trò trong trang web | Tư duy tương đương trong C |
| :--- | :--- | :--- |
| **HTML** | Khung xương: tạo tiêu đề, nút bấm, ô nhập, thẻ môn học | Giống như bố cục `printf` ra màn hình nhưng có cấu trúc cây |
| **CSS** | Trang trí: màu pastel, bo góc, chia lưới thẻ LMS, đổi theme | Quy định giao diện hiển thị (không có logic tính toán) |
| **JavaScript (JS)** | Bộ não xử lý: bấm nút thì thêm môn, tính `%`, lưu dữ liệu | **Rất giống C!** Cú pháp `if`, `for`, hàm gần giống hệt; `Object` giống `struct`; `Array` giống mảng tự co giãn |

> [!TIP]
> **Không cần học lý thuyết 2 tháng rồi mới làm!** Cách hiệu quả nhất là học cơ bản 3–5 ngày đầu cho biết mặt chữ HTML/CSS/JS, sau đó **vừa dựng từng phần của web học tập vừa hiểu từng dòng code** cùng AI.

---

## 3. Lựa Chọn Công Nghệ (Tech Stack)

Có 2 lựa chọn tốt nhất cho dự án của bạn:

| Tiêu chí | Lựa chọn A: **React + Vite + Tailwind CSS** *(Khuyên dùng)* | Lựa chọn B: **HTML + CSS + JS thuần** |
| :--- | :--- | :--- |
| **Độ gọn khi làm giao diện LMS** | Rất tốt: chia nhỏ từng mảnh (Thẻ môn học, Khung xem video, Modal thêm link, Thanh đổi Theme) dễ bảo trì | Khi web phình to, file JS dài khó quản lý hơn |
| **Tốc độ làm cùng AI** | Cực nhanh, dễ nâng cấp lên tính năng mới (Pomodoro, Lịch, Supabase...) | Nhanh ở bản nhỏ, tốn công hơn khi mở rộng |
| **Độ khó cho người mới biết C** | Cần cài thêm Node.js, học thêm khái niệm *Component* và *State* (mất thêm ~3 ngày làm quen) | Mở file là chạy ngay, không cần cài công cụ |

> [!IMPORTANT]
> **Đề xuất:** Dùng **HTML + CSS + JS thuần** nếu bạn muốn tự hiểu 100% từng dòng code ngay từ ngày đầu mà không cần cài môi trường; hoặc chọn **React + Vite + Tailwind CSS** nếu bạn muốn sản phẩm mượt, dễ mở rộng lâu dài và làm quen luôn với công nghệ làm web phổ biến nhất hiện nay. *(Khi bắt đầu code, bạn chỉ cần chốt A hoặc B là mình sẽ dựng đúng bộ khung đó).*

---

## 4. Kiến Trúc Giao Diện & Luồng Sử Dụng (LMS Flow)

```mermaid
flowchart LR
    Home["Trang Chủ LMS (Lưới Thẻ Môn Học)"] -->|"Bấm vào 1 môn"| Course["Không Gian Môn Học (Course View)"]
    Home -->|"Bấm + Thêm môn"| AddCourse["Popup Tạo Môn (Tên, Emoji, Màu)"]
    Home -->|"Bấm Bảng màu"| Theme["Đổi Theme Pastel"]
    Home -->|"Bấm Chia sẻ / Nhập"| Share["Xuất/Nhập JSON hoặc Link Chia Sẻ"]
    Course -->|"Chọn 1 bài học"| Viewer["Khung Xem Trực Tiếp (YouTube / Drive / PDF)"]
    Course -->|"Tick Hoàn thành"| Progress["Tự động cập nhật % Tiến độ"]
    Course -->|"Bấm + Thêm tài liệu"| AddItem["Popup Thêm Link & Phân loại"]
```

### Bố cục 2 màn hình chính
1. **Màn hình Trang Chủ (Dashboard):**
   - **Thanh trên (Topbar):** Tên web, ô tìm kiếm nhanh, nút **Đổi Theme Pastel**, nút **Nhập/Chia sẻ**, nút **+ Thêm môn học**.
   - **Khu vực chính:** Lưới (Grid) các **Thẻ Môn Học** bo góc mềm mại — mỗi thẻ có: Icon/Emoji to rõ, tên môn, mô tả ngắn, số tài liệu, và thanh tiến độ `%` màu pastel.
2. **Màn hình Chi Tiết Môn Học (LMS Course View):**
   - **Thanh tiêu đề môn:** Nút quay lại Trang chủ, tên môn + emoji, thanh `%` hoàn thành, nút **Chia sẻ môn này**, nút **+ Thêm tài liệu**.
   - **Cột trái (Sidebar bài học):** Danh sách các chương/nhóm tài liệu. Mỗi dòng có checkbox đã học, icon loại tài liệu (▶️ Video, 📄 Drive/PDF, 🔗 Web), tiêu đề.
   - **Cột phải (Khung học tập):** Hiển thị trực tiếp video YouTube hoặc bản xem trước Google Drive/PDF, bên dưới có ghi chú ngắn của bài học và nút **Mở ở tab mới ↗**.

---

## 5. Thiết Kế Cấu Trúc Dữ Liệu (Data Model)

Vì bạn đã học `struct` trong C, bạn có thể hình dung toàn bộ dữ liệu của web chỉ là **1 danh sách các `struct` Môn học** được lưu dưới dạng chuỗi JSON trong trình duyệt (`localStorage`):

```json
{
  "version": 1,
  "theme": "sakura",
  "courses": [
    {
      "id": "course-1",
      "title": "Lập trình C cơ bản",
      "emoji": "💻",
      "color": "#f8b4d9",
      "description": "Tổng hợp bài giảng và bài tập thực hành C",
      "sections": [
        {
          "id": "sec-1",
          "title": "Chương 1: Biến & Vòng lặp",
          "items": [
            {
              "id": "item-1",
              "title": "Bài 1: Nhập xuất và kiểu dữ liệu",
              "type": "youtube",
              "url": "https://www.youtube.com/watch?v=...",
              "note": "Chú ý phần printf và scanf",
              "completed": true
            },
            {
              "id": "item-2",
              "title": "Slide bài giảng Chương 1 (Google Drive)",
              "type": "drive",
              "url": "https://drive.google.com/file/d/.../view",
              "note": "Đọc trang 10-25",
              "completed": false
            }
          ]
        }
      ]
    }
  ]
}
```

### Cơ chế Lưu Riêng & Chia Sẻ Không Ghi Đè
- **Lưu riêng từng người:** Lưu trong `localStorage` của trình duyệt (mỗi người trên máy riêng có kho riêng, không ảnh hưởng nhau).
- **Chia sẻ 1 môn học cho bạn bè:**
  1. **Cách 1 (File `.json`):** Xuất riêng object của môn học đó thành file `lap-trinh-c.json`. Bạn bè bấm **Nhập môn học** → web tự tạo `id` mới và **thêm vào danh sách** (không xóa môn cũ của bạn bè), đặt lại trạng thái `completed: false` để bạn bè tự học từ đầu.
  2. **Cách 2 (Link chia sẻ nhanh):** Nén JSON của 1 môn học vào phần `#share=...` của đường link web. Khi bạn bè bấm link, web hiện hộp thoại: *"Bạn của bạn vừa chia sẻ môn **Lập trình C cơ bản** (12 tài liệu) — Bạn có muốn thêm vào không gian học không?"*.

---

## 6. Lộ Trình Triển Khai 5 Giai Đoạn

| Giai đoạn | Mục tiêu cụ thể | Kết quả nhìn thấy được |
| :--- | :--- | :--- |
| **Giai đoạn 1: Khởi tạo & Giao diện nền** | Tạo thư mục dự án mới sạch sẽ, dựng hệ thống màu Pastel + bộ chuyển Theme (4–5 theme) và khung Trang chủ LMS | Mở web lên thấy giao diện pastel đẹp mắt, đổi được màu theme mượt mà |
| **Giai đoạn 2: Quản lý Môn học & Lưu trữ** | Làm chức năng Thêm / Sửa / Xóa môn học (chọn emoji, màu), lưu tự động vào `localStorage`, tìm kiếm môn | Tạo được môn học của riêng mình, tải lại trang (F5) không mất dữ liệu |
| **Giai đoạn 3: Màn hình LMS & Xem nhúng** | Dựng trang chi tiết môn học: thêm chương/bài học, dán link YouTube/Drive/Web, tự động nhận diện link để nhúng xem trực tiếp + tick hoàn thành tính `%` | Bấm vào môn học là xem được video YouTube / tài liệu Drive ngay trong web, thanh `%` tự chạy |
| **Giai đoạn 4: Chia sẻ cho bạn bè** | Làm chức năng Xuất/Nhập JSON (1 môn hoặc toàn bộ) và tạo Link chia sẻ 1 môn học (nhập vào không ghi đè dữ liệu cũ) | Gửi link hoặc file cho bạn bè mở thử, cả hai đều học độc lập được |
| **Giai đoạn 5: Đưa lên mạng miễn phí** | Đẩy code lên **GitHub** và bật **Vercel / Netlify / GitHub Pages** để có đường link `https://...` dùng trên cả máy tính lẫn điện thoại | Có link web chính thức gửi cho nhóm bạn dùng thật! |

---

## 7. Bước Tiếp Theo Bạn Cần Chốt Để Bắt Đầu

Trước khi mình dựng **Giai đoạn 1**, bạn chỉ cần xác nhận giúp mình 2 điểm nhỏ:
1. **Chọn Tech Stack:** Bạn muốn làm bằng **React + Vite + Tailwind CSS** *(khuyên dùng, dễ mở rộng)* hay **HTML/CSS/JS thuần** *(không cần cài đặt gì, dễ đọc code ngay)*?
2. **Vị trí lưu dự án mới:** Mình nên tạo một thư mục con mới (ví dụ `d:\Working\StudyWeb\lms-hub`) để giữ nguyên bản `StudySpace` cũ làm tham khảo, hay thay thế hẳn trong `d:\Working\StudyWeb`?
