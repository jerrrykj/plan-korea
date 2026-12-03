# Tuần 3 (11–17/12) — Hoàn thiện, kiểm thử, nộp bài

Mỗi bước = một tính năng. Xong bước nào: `npm test` + `npm run build` + `npm run lint` phải qua, rồi commit.
Thứ tự theo độ ưu tiên trong proposal (mục 3): MUST trước, SHOULD sau, COULD cuối.

## Bước 13 — Insights (M9, MUST)
- [x] Biểu đồ chi tiêu theo ngày và theo loại (Recharts), theo từng người; thời gian di chuyển tối ưu vs thứ tự tự xếp;
      thống kê Plan B (theo lý do, tỉ lệ chấp nhận); câu nhận xét tự động (F9.5). Core: `src/core/insights.ts` + test.

## Bước 14 — Danh sách đã ghé + chia sẻ chuyến đi (M10, MUST)
- [x] F10.5: danh sách mọi địa điểm của chuyến với trạng thái, ngày, điểm đánh giá; lọc theo ngày.
- [x] F10.3: chia sẻ chuyến qua link (nén) hoặc mã QR; người nhận nhập vào máy mình.

## Bước 15 — Checklist chuẩn bị & hành lý (M7 F7.4, cả hai chế độ)
- [x] Danh sách việc cần làm / đồ cần mang theo nhóm; thêm, sửa, đánh dấu xong.

## Bước 16 — Bộ giao tiếp (M8, chỉ Visitor)
- [x] Phrasebook theo chủ đề + đọc to (Web Speech API ko-KR) + chế độ "đưa cho nhân viên xem".
- [x] Taxi card (tên + địa chỉ khách sạn tiếng Hàn, toàn màn hình). Emergency: 112, 119, 1330.
      ⚠ Sinh viên nên đọc lại 92 câu trong `public/data/phrases.json` (tiếng Hàn + phiên âm) trước khi nộp.

## Bước 17 — Memories & Trend Board (M12, SHOULD)
- [x] Trend (chỉ lưu link), ảnh lưu IndexedDB (thu nhỏ 1080 px), đọc EXIF để gán ảnh vào địa điểm/ngày, album.
      (Chưa làm: ảnh chụp màn hình tham khảo cho trend — tuỳ chọn trong F12.1.)

## Bước 18 — Arrival Guide (M7, SHOULD) — cần sinh viên kiểm tra nguồn
- [x] Các mục theo giai đoạn, mỗi mục có link nguồn chính thức và ngày kiểm tra.
      ⚠ Việc của sinh viên: mở từng link trong `public/data/guide.json`, đọc, sửa nội dung nếu cần,
      rồi thêm `"lastChecked": "YYYY-MM-DD"` vào mục đó. Mục chưa có ngày sẽ hiện "chưa kiểm tra".

## Bước 19 — Đóng gói
- [ ] GitHub Pages, README hoàn chỉnh, quay video demo 5 phút, báo cáo cuối kỳ.
  - [x] Phần code: workflow GitHub Pages (`.github/workflows/deploy.yml`), bản chạy 1 file (`npm run build:portable`), `npm run zip:final`, đo chỉ số (`npm run metrics`, `npm run coverage`), README hoàn chỉnh, kịch bản video (`docs/demo-script.md`), dàn ý báo cáo (`docs/final-report-outline.md`).
  - [ ] Sinh viên: `git push origin master`, bật Settings → Pages → Source: GitHub Actions, quay video, viết báo cáo, chạy `npm run zip:final` rồi nộp.
