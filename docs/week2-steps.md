# Tuần 2 (04–10/12) — Thuật toán lõi

Mỗi bước = một tính năng. Xong bước nào: `npm test` + `npm run build` phải qua, rồi commit.
Nguồn: `docs/proposal.txt` (M3, M4, M5, M6) và `c_m_nang_to_n_t_p_n_plan_korea.md` (Bước 4–5).

## Bước 9 — Plan B Recommender (M3)
- [x] `src/core/features.ts` (vector đặc trưng + cosine), `src/core/taste.ts` (điểm khẩu vị), `src/core/recommender.ts` (ràng buộc cứng, điểm có trọng số, nới bán kính 800 m → 1.500 m, nhãn vượt ngân sách) + unit test.
- [x] Nút **Plan B** trong chi tiết địa điểm (Explore): chọn lý do → tối đa 3 gợi ý kèm câu giải thích, "Go here" mở Naver Map, "Details", "Show more"; bản đồ chỉ hiện chỗ gốc + gợi ý.
- [x] Plan B từ một điểm dừng trong lịch trình, thay điểm dừng (REPLACED), lưu PlanBEvent, không gợi ý lại chỗ đã có trong ngày/chuyến (làm ở Bước 10).
- **Commit:** `git add . && git commit -m "Step 9: Plan B recommender"`

## Bước 10 — Itinerary Optimizer (M4)
- [x] Prompt: "Làm M4: thời gian di chuyển (đi bộ/giao thông công cộng), chia ngày bằng k-means, sắp thứ tự từ khách sạn (vét cạn ≤ 8 điểm, nearest neighbor + 2-opt nếu nhiều hơn), chèn bữa trưa/tối; màn hình Plan có tab theo ngày và nút Auto-plan. Nối Plan B vào điểm dừng."
- [x] Core: `geo.ts` (travelEstimate), `schedule.ts`, `route.ts`, `kmeans.ts`, `meals.ts`, `optimizer.ts`, `itinerary.ts` + unit test.
- [x] Plan: tab theo ngày, bản đồ tuyến trong ngày, dòng thời gian từ khách sạn, Auto-plan + "tiết kiệm X phút", menu điểm dừng (Check in, Skip, Lock day, Remove, Plan B). Explore: nút "Add to plan". Home: "Next stop".
- [ ] Chưa làm (để sau): kéo-thả đổi thứ tự, khóa giờ cố định (fixedTime), checklist.
- **Commit:** `git add . && git commit -m "Step 10: itinerary optimizer"`

## Bước 11 — Đánh giá & học khẩu vị (M5)
- [x] Prompt: "Làm M5: check-in điểm dừng → hỏi 1–5 sao, cập nhật taste profile theo công thức F5.2, dùng trong Plan B."
- [x] Core `taste.ts`: applyRating (F5.2), buildTasteProfile, tasteSignals (đánh giá + Plan B "Not my taste" = 2 sao), topTastes, upsertRating + test.
- [x] Check in → hỏi 1–5 sao (bỏ qua được, sửa được); thẻ "Your taste" trên Plan; khẩu vị dùng trong Plan B (Explore + lịch trình) và chèn bữa ăn của Auto-plan. Dữ liệu mẫu có sẵn 3 đánh giá.
- **Commit:** `git add . && git commit -m "Step 11: ratings and taste learning"`

## Bước 12 — Ví nhóm (M6)
- [x] Prompt: "Làm M6: ghi chi tiêu, chia đều/tùy chỉnh, số dư từng người, Settle up tối thiểu số lần chuyển (settlement.ts) + test."
- [x] Core: `settlement.ts` (equalSplit làm tròn số dư cho người trả, balances, settleUp tham lam, budgetLevel 80 %/100 %), `expenseForm.ts` (kiểm tra số tiền, phần chia không khớp → báo chênh lệch), `money.formatHome` + test.
- [x] Wallet: thanh ngân sách hôm nay/cả chuyến, số dư từng người, Settle up, danh sách theo ngày, thêm/sửa/xóa chi tiêu, quy đổi sang tiền nhà. Không xóa được người đã có chi tiêu. Dữ liệu mẫu có 6 khoản chi. Ô "Add expense" trên Home (chế độ Local) mở thẳng form.
- [ ] Để tuần 3 (M9 Insights): biểu đồ chi tiêu theo ngày/loại, câu nhận xét tự động.
- **Commit:** `git add . && git commit -m "Step 12: group wallet"`

## Song song: dữ liệu quán
- Mục tiêu cuối tuần 2: **80–100 quán**. Plan B cần nhiều quán gần nhau mới gợi ý hay.
