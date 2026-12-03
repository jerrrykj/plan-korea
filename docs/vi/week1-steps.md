# Plan Korea — Tuần 1 (đến Progress Check 03/12)

Cách dùng: làm lần lượt từng bước. Mỗi bước: dán prompt vào Claude Code → làm theo phần "Kiểm tra" → chạy lệnh commit.
Nếu một bước lỗi mà sửa 3 lần không được: gõ `git checkout .` để bỏ thay đổi, rồi yêu cầu Claude Code làm lại theo cách khác.
Mẹo: bạn có thể chỉ gõ **"tiếp tục"** — Claude Code sẽ tự đọc file này và làm bước chưa tick đầu tiên.

---

## Bước 0 — Chuẩn bị (tự làm, không cần Claude Code) — khoảng 30–60 phút
- [ ] Cài Homebrew, Node.js, Git (mở app Terminal, dán từng dòng):
  ```
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  brew install node git gh
  ```
- [ ] Cài Claude Code: `curl -fsSL https://claude.ai/install.sh | bash` (cần gói Claude trả phí).
- [ ] Tạo tài khoản GitHub, rồi đăng nhập trong Terminal: `gh auth login` (chọn GitHub.com → HTTPS → Login with a web browser).
- [ ] Giải nén thư mục `plan-korea` này vào `~/Projects/plan-korea` (tạo thư mục Projects trong thư mục nhà nếu chưa có).
- [ ] Mở Terminal, gõ:
  ```
  cd ~/Projects/plan-korea
  git init
  claude
  ```
- **Kiểm tra:** Claude Code mở ra trong Terminal. Gõ: `Đọc CLAUDE.md và tóm tắt dự án cho tôi bằng tiếng Việt.` → nó tóm tắt đúng là xong.

---

## Bước 1 — Dựng khung dự án
- [x] Prompt:
  > Đọc CLAUDE.md và docs/proposal.txt mục 7. Dựng khung dự án Vite + React + TypeScript (strict) trong thư mục hiện tại, giữ nguyên CLAUDE.md, docs/ và data/. Cài Tailwind CSS, Zustand, React Router (HashRouter), i18next + react-i18next, zod, Vitest + Testing Library, ESLint. Tạo cấu trúc thư mục đúng như mục 7.2 (src/core, src/data, src/store, src/components, src/features, src/i18n, src/config, tests). Thêm 1 test mẫu. Tạo .gitignore (node_modules, dist, .env). Chưa làm giao diện. Xong thì chạy `npm test` và `npm run build`, rồi hướng dẫn tôi mở web.
- **Kiểm tra:** chạy `npm run dev`, mở http://localhost:5173 thấy trang trắng hoặc trang mẫu; `npm test` báo pass.
- **Commit:** `git add . && git commit -m "Step 1: project scaffold"`
- Tạo repo GitHub và đẩy lên: `gh repo create plan-korea --public --source=. --push`

## Bước 2 — Khung giao diện: Trang chủ + 4 tab, 2 chế độ, song ngữ
- [x] Prompt:
  > Làm khung giao diện theo proposal mục 6.1: thanh điều hướng dưới cùng 5 mục (Home, Plan, Explore, Wallet, Memories), mỗi tab tạm là trang trống có tiêu đề. Lần đầu mở app hiện màn hình chọn chế độ: Visitor (English) hoặc Local (한국어). Lưu chế độ vào store Zustand có persist localStorage. Tạo src/config/modeFeatures.ts quy định module nào hiện ở chế độ nào (theo bảng mục 3). Mọi chữ hiển thị qua i18n en.json/ko.json. Giao diện mobile-first, gọn, sáng, dạng thẻ. Thêm test cho modeFeatures.
- **Kiểm tra:** mở web, chọn chế độ → thấy 5 tab bấm được; vào Settings (nút bánh răng) đổi chế độ → chữ đổi Anh/Hàn. Tải lại trang vẫn nhớ chế độ. Thu nhỏ cửa sổ trình duyệt như điện thoại vẫn đẹp.
- **Commit:** `git add . && git commit -m "Step 2: app shell, modes, i18n" && git push`

## Bước 3 — Dữ liệu quán (schema + chuyển CSV sang JSON)
- [x] Trước đó: điền ít nhất **10 quán thật** vào `data/places-template.csv` (mở bằng Numbers hoặc Google Sheets, xuất lại dạng CSV). Xem hướng dẫn cột trong file `data/places-columns.md`.
- [x] Prompt:
  > Theo proposal mục 4.1 và 5.3: tạo zod schema cho Place (gồm các trường restaurant ở phần Additions) trong src/data/. Viết script scripts/csv-to-json.ts đọc data/places-template.csv, kiểm tra từng dòng bằng schema (báo rõ dòng nào sai, sai gì), bỏ dòng EXAMPLE, rồi ghi ra public/data/places.seoul.json. Thêm lệnh `npm run data:build`. Thêm test kiểm tra file JSON hợp lệ và tọa độ nằm trong Hàn Quốc.
- **Kiểm tra:** chạy `npm run data:build` → báo số quán hợp lệ; nếu báo lỗi dòng nào thì sửa CSV rồi chạy lại.
- **Commit:** `git add . && git commit -m "Step 3: place schema and CSV pipeline" && git push`

## Bước 4 — Tab Explore: bản đồ và chi tiết quán
- [x] Prompt:
  > Làm tab Explore theo proposal M2 (F2.1, F2.5, F2.6, F2.9) và mục 6.2: bản đồ Leaflet + OpenStreetMap toàn màn hình, marker các quán từ public/data/places.seoul.json (màu theo loại). Bottom sheet danh sách quán sắp theo khoảng cách. Bấm marker hoặc thẻ → chi tiết quán: tên Hàn + Anh, loại, giá mỗi người, giờ mở cửa, ghi chú, nút "Open in Naver Map", nút "Copy Korean name", nút "Read reviews on Naver". Hàm tính khoảng cách (haversine) để trong src/core/geo.ts kèm test.
- **Kiểm tra:** thấy bản đồ Seoul có marker; bấm marker hiện chi tiết; nút Naver Map mở đúng quán; nút copy hoạt động.
- **Commit:** `git add . && git commit -m "Step 4: explore map and place detail" && git push`

## Bước 5 — Bộ lọc tìm quán
- [x] Prompt:
  > Làm Restaurant Finder theo proposal F2.7, F2.8, F2.12: thanh trên cùng có chọn số người (1–8) và thanh trượt giá mỗi người; dưới là các chip lọc (loại món, đang mở, khoảng cách, ăn kiêng, menu tiếng Anh, đặt bàn được). Toàn bộ logic lọc và sắp xếp để trong src/core/filters.ts (hàm thuần, không React) và src/core/hours.ts (isOpenAt, xử lý quán mở qua nửa đêm). Hiện tổng tiền = giá × số người. Quán thiếu thông tin giá thì ẩn khi đang lọc giá và ghi "N quán bị ẩn: chưa có giá". Viết test đầy đủ cho filters và hours, gồm các trường hợp ở mục 8.1.
- **Kiểm tra:** chọn 6 người → chỉ còn quán chứa được 6 người; kéo giá → danh sách đổi ngay; `npm test` pass.
- **Commit:** `git add . && git commit -m "Step 5: restaurant finder filters" && git push`

## Bước 6 — Tạo chuyến đi + Trang chủ
- [x] Prompt:
  > Làm M1 Trip Setup (F1.1–F1.3) trong tab Plan: form tạo chuyến (tên, thành phố, ngày đi/về, tên các thành viên, khách sạn chọn bằng cách bấm bản đồ, ngân sách/người/ngày bằng KRW). Kiểm tra lỗi nhập theo mục 8.1 (ngày về trước ngày đi, quá 30 ngày...). Lưu vào store có persist. Trang chủ theo mục 6.2: header, thẻ đếm ngược "còn N ngày" hoặc "Ngày X/N", thẻ điểm tiếp theo (tạm để trống nếu chưa có lịch), lưới ô bấm nhanh khác nhau theo chế độ. Khi chưa có chuyến: chỉ hiện 2 nút "Create a trip" và "Load Sample Data".
- **Kiểm tra:** tạo chuyến xong, Trang chủ hiện đếm ngược đúng; tải lại trang vẫn còn; chế độ Local hiện ô bấm khác Visitor.
- **Commit:** `git add . && git commit -m "Step 6: trip setup and home" && git push`

## Bước 7 — Dữ liệu mẫu + Settings
- [x] Prompt:
  > Làm M10 bản cơ bản: trong Settings có Load Sample Data (nạp public/data/sample-trip.json: chuyến 4 ngày ở Seoul, 4 người, dùng các quán có trong places.seoul.json), Export JSON, Import JSON (kiểm tra bằng zod, sai thì báo lỗi dễ hiểu), Reset (có xác nhận). Nếu đã có dữ liệu thì hỏi trước khi ghi đè. Tạo sample-trip.json từ các quán hiện có.
- **Kiểm tra:** Reset → Load Sample Data → Trang chủ hiện chuyến mẫu; Export rồi Import lại được.
- **Commit:** `git add . && git commit -m "Step 7: sample data and settings" && git push`

## Bước 8 — Đóng gói nộp Progress Check (trước 23:59 ngày 03/12)
- [x] Prompt:
  > Viết README.md bản nháp: giới thiệu Plan Korea, cách chạy (npm install, npm run dev, npm test), tính năng đã xong và kế hoạch tuần 2–3, cấu trúc thư mục, nguồn dữ liệu. Tạo thư mục docs/progress/ và hướng dẫn tôi chụp màn hình các trang chính. Sau đó tạo file progress-check.zip bằng `git archive` (không chứa node_modules).
- [ ] Chụp màn hình (Cmd + Shift + 4) Trang chủ, Explore, bộ lọc, tạo chuyến → lưu vào docs/progress/.
- [ ] Viết 5–10 dòng ghi chú tiến độ vào docs/progress/notes.md (đã làm gì, còn gì, khó khăn).
- [ ] Nộp `progress-check.zip` lên Cyber Campus. Nếu quá dung lượng → upload Google Drive (chia sẻ công khai) và nộp file .txt chứa link.
- **Commit:** `git add . && git commit -m "Progress check" && git tag v0.1-progress && git push --tags`

---

## Song song cả tuần: điền dữ liệu quán
- Mục tiêu cuối tuần 1: **30–40 quán**; cuối tuần 2: **80–100 quán**.
- Mỗi lần điền thêm: chạy `npm run data:build` để kiểm tra, rồi commit.
