# Plan Korea — Tổng hợp yêu cầu, gợi ý của giáo sư và các quyết định (26/11/2026)

Tác giả: 20252256_PHAN CONG DUNG · Môn Data & AI, ĐH Sogang · Công cụ: Claude Code
Bản đầy đủ có định dạng nằm trong doc "Plan Korea — Tổng hợp yêu cầu, gợi ý và quyết định" trên claude.ai.

## 1. Mốc nộp bài (Cyber Campus, trước 23:59 KST)
| Mốc | Ngày | Nộp | Quy cách |
|---|---|---|---|
| Proposal | 26/11 | Đặc tả ý tưởng | `proposal.txt`, văn bản thuần, được dùng AI |
| Progress Check | 03/12 | Code, tài liệu, ảnh giao diện, kết quả thử | 1 `.zip`; quá dung lượng → Google Drive công khai + `.txt` chứa link |
| Final | 17/12 | 3 ô riêng: Final Result, Demo Video, Final Report | `.zip` code + README + tài liệu; video ~5 phút có thuyết minh; báo cáo |

- Top 5 ý tưởng xuất sắc: +10 điểm tổng kết. Thi cuối kỳ trên Cyber Campus, câu hỏi từ bài tập bài giảng 1–7.
- Tuần Progress Check: lỗi không tự xử lý được → email hoặc hẹn gặp giáo sư.

## 2. Yêu cầu và gợi ý của giáo sư
**Quy trình 5 bước:** (1) chọn công cụ AI coding + viết proposal từ prompt mẫu, tự đọc và sửa cho khả thi; (2) thư mục sạch + Git/GitHub; (3) làm Website trước (HTML → CSS → JS/TS → test lỗi biên); (4) Electron cho desktop chỉ sau khi web ổn định 100%, mobile ưu tiên responsive; (5) GitHub Pages (điểm cộng).

**Tiêu chuẩn:** OOP "khối Lego" — không dồn 1 file khổng lồ, không copy-paste logic; không lưu file kiểu final_final_v2 (dùng Git); zero-setup, chạy trên trình duyệt (React, TS, Tailwind, Recharts, localStorage), tránh backend và API key trả phí; vòng lặp dữ liệu đầu vào → xử lý AI → lưu lịch sử → biểu đồ/insight; có nút Load Sample Data; không làm desktop/mobile từ đầu.

**Proposal 9 mục:** Purpose · Users & Scenarios · Functional Requirements · Data Model & State · Storage · UX Layout · Tech Stack & Quality · Edge Cases · Success Indicators.

**Bài giảng:** ví dụ máy tính bỏ túi (copy-paste phép cộng 100 lần, sai 1 chỗ phải sửa 100 chỗ) → cần OOP; class có thuộc tính và hành vi, object tạo từ class, sửa class thì mọi object cập nhật; kế thừa và ghi đè (Fish kế thừa Animal); class chứa class như Lego. Git giúp quay về bất kỳ điểm nào. Demo: AI tạo index.html, style.css, file JS rồi tự kiểm tra; Electron = Chrome thu gọn chạy web như app; trang lab và website hội nghị của giáo sư dựng bằng GitHub. Thông điệp: không cần tự viết code; viết và cập nhật proposal, xây web, thử, nhờ AI sửa.

**Bài mẫu Focus Sprint Coach** (Codex CLI, 1 giờ): Pomodoro + check-in cảm xúc/năng lượng + nhật ký + biểu đồ. Stack: Vite, React 19, TypeScript, Tailwind 3.4, Zustand, Day.js, Recharts, Vitest + Testing Library. Chạy: `npm install --cache .npm-cache` → `npm run dev` → localhost:5173; `npm test`; `npm run build`. → Giáo sư chấp nhận cách chạy npm; stack của Plan Korea gần như trùng.

**Công cụ:** Claude Code (`curl -fsSL https://claude.ai/install.sh | bash`, chạy `claude`; cần gói Claude phù hợp) · Codex CLI (`npm i -g @openai/codex` hoặc `brew install --cask codex`) · Antigravity (`agy`) · Cursor · GitHub Copilot (`npm i -g @github/copilot`, Node 22+).

## 3. Quá trình chọn ý tưởng
Đã cân nhắc: Reality Check (planning fallacy), 분리수거 Coach, Focus Mirror, Fair Share, Receipt Lens → chọn **app du lịch Hàn Quốc có bản đồ** (ý tưởng của bạn, tham khảo app Thượng Hải làm bằng Gemini).

Đã giải đáp:
- Không train model, không GPU — toàn thuật toán chạy trên trình duyệt; Mac M5 dư sức.
- App Thượng Hải không có CSDL quán cả thành phố, chủ yếu nội dung tĩnh → không đạt "vòng lặp dữ liệu".
- Khả năng: làm xong ~85–90% nếu giữ phạm vi; Top 5 ~30–40%; điểm yếu là đề tài du lịch phổ biến.
- Khác app có sẵn: Wanderlog đã có lịch trình, chia chi phí, checklist, tối ưu lộ trình → khác biệt là Plan B tại chỗ theo ngữ cảnh + hợp Hàn Quốc (Google Maps ở Hàn thiếu chỉ đường đi bộ/lái xe; Naver Map chính xác nhưng khó với người nước ngoài; Google được chấp thuận có điều kiện 27/2/2026 nên không nói "không dùng được").
- Song ngữ: chốt Anh + Hàn → 2 chế độ Visitor/Local.
- Review Naver: không lấy được (không API, cào vi phạm điều khoản) → nút mở Naver + ghi chú tự viết.
- Phủ toàn Hàn: 3 tầng dữ liệu.
- Xuất video: bỏ hẳn, thay bằng album.

## 4. Sản phẩm đã chốt: Plan Korea
Câu định vị: trợ lý du lịch Hàn Quốc tự tìm Plan B khi quán hết chỗ và tự xếp lịch trình từ khách sạn.

**Hai chế độ:** cả hai có tạo chuyến, bản đồ, tìm quán, Plan B, xếp lịch, chia tiền, thống kê, checklist, kỷ niệm. Chỉ Visitor (English): hướng dẫn khi đến Hàn, ưu đãi, câu giao tiếp bấm là đọc, thẻ taxi, khẩn cấp. Bật/tắt bằng `modeFeatures.ts`.

**Giao diện: Trang chủ + 4 tính năng lớn**
- Trang chủ: header (tên chuyến, EN/한국어, ⚙️) · thẻ đếm ngược / "Ngày X/N" + % chuẩn bị · **thẻ Điểm tiếp theo** (giờ, thời gian đi, Mở Naver Map, nút Plan B nổi bật) · tóm tắt hôm nay · lưới ô bấm nhanh (Visitor: Taxi, Câu giao tiếp, Khẩn cấp, Hướng dẫn, Ưu đãi, Checklist; Local: Quán gần đây, Thêm chi tiêu, Thêm ảnh, Checklist) · lần đầu chỉ 2 nút Tạo chuyến / Dữ liệu mẫu.
- Lịch trình: tạo chuyến, xếp lịch tự động, Plan B, checklist, số phút tiết kiệm.
- Khám phá: bản đồ, tìm quán có bộ lọc, ghi chú, Naver Map/review.
- Chi tiêu: khoản chi, chia tiền, ngân sách, biểu đồ.
- Kỷ niệm: trend + ảnh theo địa điểm, checklist nơi đã đến, % shot list, album.
- Cài đặt: chế độ/ngôn ngữ, dữ liệu mẫu, xuất/nhập, QR, reset.

**Thuật toán:**
- Plan B: lý do (đầy, xếp hàng, đóng cửa, không hợp, quá đắt) → 3 quán đang mở ≥ 45 phút, bán kính 800 m (mở 1.500 m), cùng nhóm loại; điểm = 0,45·cosine + 0,20·khẩu vị − 0,20·khoảng cách − 0,10·vượt ngân sách + 0,05·thưởng lý do; kèm lý do giải thích.
- Xếp lịch: Haversine × 1,3; ≤ 1,5 km đi bộ 4,5 km/h, xa hơn tàu điện (10 phút + 25 km/h); k-means chia ngày (≤ 6 điểm/ngày); ≤ 8 điểm thử hết 8! = 40.320 thứ tự, hơn thì NN + 2-opt; giờ mở cửa, bữa trưa 11:30–13:30, tối 18:00–20:00; khóa giờ, kéo thả; "tiết kiệm X phút".
- Khẩu vị: trọng số tag += 0,1 × (sao − 3)/2. Chia tiền: tối thiểu số lần chuyển, phần dư về người trả. Ảnh: EXIF GPS, gắn địa điểm trong 150 m.

**Bộ lọc quán:** giá mỗi người (tổng = giá × số người) · số người 1–8 (혼밥 khi 1 người) · loại món · đang mở/khuya · khoảng cách · chay/halal/ít cay · menu tiếng Anh, đặt bàn · thời gian chờ. Thiếu dữ liệu → "chưa có thông tin", không đoán.

**Kỷ niệm & Trend:** mỗi địa điểm có trend (link, loại, ghi chú, hashtag, ảnh tham khảo, Chưa chụp/Đã chụp) và ảnh riêng; chỉ lưu link; ảnh trong IndexedDB, thu nhỏ 1.080 px; album theo ngày/địa điểm; không xuất video.

**3 tầng dữ liệu:** A = 80–100 quán tự tuyển chọn ở 3–4 khu Seoul (đầy đủ tính năng) · B = dữ liệu công khai toàn quốc của Tổng cục Du lịch (data.go.kr, ~80.000 mục, giấy phép không giới hạn phạm vi), tải 1 lần bằng script, mỗi tỉnh 1 file, key chỉ trong `.env` · C = người dùng ghim / nhập "gói địa điểm". Future work: tìm quán trực tiếp qua API Kakao/Naver.

**Công nghệ:** Vite + React + TS · Tailwind · Zustand (localStorage) · HashRouter · Leaflet + OSM · Recharts · i18next · zod · Vitest · IndexedDB · exifr · JSZip. Thuật toán trong `src/core/`, file ≤ 300 dòng, không viết cứng chữ, test ≥ 80% core.

**Tiêu chí chính:** Plan B đủ 3 gợi ý ≥ 90%, < 300 ms · xếp lịch tiết kiệm ≥ 15%, 8 điểm < 1 s · ≥ 4/5 người thử làm được Plan B, trung vị < 30 s · Lighthouse ≥ 90 · ≥ 80 quán kiểm tra · gắn ảnh đúng ≥ 90% · bộ lọc < 100 ms · đủ 17 tỉnh/thành.

## 5. Trả lời mẫu cho giáo sư
- *Sao không dùng Trip.com/Wanderlog?* Không cạnh tranh số tính năng; giải quyết lúc kế hoạch đổ vỡ khi đang ở Hàn, gợi ý theo lịch trình/ngân sách/khẩu vị, giải thích, rồi chuyển sang Naver Map.
- *AI ở đâu?* Hệ gợi ý Plan B theo độ tương đồng nội dung, tối ưu lộ trình có khung giờ, học khẩu vị — chạy trong trình duyệt, giải thích được.
- *Tối ưu thật không?* ≤ 8 điểm thử hết 40.320 thứ tự, < 1 s; thời gian là ước lượng để sắp thứ tự, chỉ đường do Naver Map.
- *Dữ liệu chỉ vài khu?* Toàn quốc nhờ dữ liệu công khai + người dùng thêm; khu demo Seoul có dữ liệu chi tiết để chứng minh hệ gợi ý.
- *Sao không lấy review Naver?* Không có API công khai, cào vi phạm điều khoản → liên kết + ghi chú tự viết.
- *Sao chế độ Hàn thiếu mục?* Local mode cho người Hàn, không cần hướng dẫn SIM/câu giao tiếp; 1 file cấu hình quản lý.

## 6. Rủi ro và thứ tự cắt bớt
- Khó nhất với người không biết code: lỗi AI sửa mãi không được → commit thường xuyên, quay lại bản trước. Plan B/xếp lịch bắt buộc có test. Ảnh HEIC, ảnh mất GPS.
- AI hay bịa quán → kiểm tra tầng A trên Naver Map. Ưu đãi/hướng dẫn dễ lỗi thời → nguồn chính thức + ngày hết hạn + ngày kiểm tra. Tiếng Hàn nhờ người bản xứ đọc lại.
- Cắt bớt: (1) phải xong: tạo chuyến, bản đồ/tìm quán, Plan B, xếp lịch, chia tiền, thống kê, checklist, dữ liệu mẫu, song ngữ; (2) nếu kịp: kỷ niệm/trend, hướng dẫn, câu giao tiếp, dữ liệu toàn quốc; (3) bỏ đầu tiên: ưu đãi, rồi Electron.

## 7. Kế hoạch và cách làm
- Tuần 1 (→ 03/12): cài đặt, khung, 5 tab + 2 chế độ + song ngữ, dữ liệu quán, bản đồ, bộ lọc, tạo chuyến + Trang chủ, dữ liệu mẫu, 30–40 quán, nộp zip tiến độ. Chi tiết: `docs/week1-steps.md`.
- Tuần 2 (04–10/12): Plan B, xếp lịch, khẩu vị + test; Chi tiêu; 80–100 quán.
- Tuần 3 (11–17/12): Kỷ niệm, hướng dẫn, câu giao tiếp, ưu đãi, script dữ liệu công khai, GitHub Pages, README; 2 ngày cuối quay video + báo cáo.
- Nguyên tắc: 1 tính năng/lần; thử ổn → commit + push; lỗi 3 lần → quay lại; luôn có test; điền dữ liệu mỗi tối; vấn đề lớn → email giáo sư.
