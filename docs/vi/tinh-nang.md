# Tính năng của Plan Korea (cập nhật 2026-12-15)

## 1. App đang làm được gì

App **không chỉ là nhập liệu**. Phần lớn chỗ "thông minh" nằm trong `src/core/` và chạy ngay trên máy:
không có server, không cần khoá API trả phí. Đây là các thuật toán chấm điểm và tối ưu, không phải chatbot.

| Tab | Tính năng | Phần "AI / thuật toán" bên trong |
|---|---|---|
| **Home** | Đếm ngược tới chuyến đi, "Ngày 2/4", điểm đến tiếp theo, lối tắt | Tính giờ theo giờ Hàn Quốc |
| **Plan** | Tạo chuyến đi (ngày, người đi cùng, khách sạn trên bản đồ, ngân sách) | — |
| | **Auto-plan**: chia các địa điểm đã chọn thành từng ngày rồi sắp thứ tự đi | Phân cụm **k-means** theo khu vực; tìm đường ngắn nhất từ khách sạn (thử hết mọi thứ tự khi ≤ 8 điểm, nhiều hơn thì dùng láng giềng gần nhất + 2-opt); tự chèn bữa trưa, bữa tối |
| | **Plan B**: quán đóng cửa, hết chỗ, **xếp hàng dài**, đắt quá, không hợp khẩu vị → gợi ý 3 chỗ thay thế gần đó | Chấm điểm bằng **độ tương đồng cosine** + khoảng cách + ngân sách + khẩu vị đã học, kèm 1 câu giải thích |
| | Check-in → chấm 1–5 sao → app **học khẩu vị** | Hồ sơ khẩu vị theo loại quán và thẻ (tag) |
| | Danh sách việc cần làm / đồ cần mang (checklist), các chỗ đã đi, chia sẻ chuyến đi qua mã QR | — |
| **Explore** | Bản đồ **10 thành phố**, khoảng 44.000 địa điểm (100 quán tự kiểm tra + dữ liệu công khai của Tổng cục Du lịch Hàn Quốc) | — |
| | Bộ lọc quán: đang mở, mở sau 22h, giá/người, số người, loại món, ăn chay/halal, có menu tiếng Anh, đặt chỗ được, khoảng cách đi bộ | Không bao giờ đoán thông tin thiếu: quán thiếu dữ liệu thì bị ẩn và được đếm riêng |
| | Mở Naver Map, copy tên tiếng Hàn, đọc review trên Naver | — |
| **Wallet** | Chia tiền nhóm, "Settle up" | Tính **số lần chuyển khoản ít nhất**; cảnh báo khi tiêu tới 80% / 100% ngân sách |
| | Biểu đồ chi tiêu (Insights) | Tự viết các câu nhận xét kèm biểu đồ |
| | Gửi chi tiêu giữa các điện thoại không cần server | Gộp dữ liệu, không bị trùng |
| **Memories** | Lưu link trend (TikTok/Reels) theo từng địa điểm; nhập ảnh; album theo ngày | Ảnh **tự gắn vào đúng địa điểm** nhờ vị trí GPS và giờ chụp lưu trong ảnh (EXIF) |
| **Khách du lịch** | Arrival Guide, Phrasebook (có đọc tiếng Hàn), thẻ đưa tài xế taxi, số khẩn cấp | — |

## 2. Các mong muốn mới, đối chiếu với app hiện tại

| # | Bạn muốn | App đang có gì | Còn thiếu | Ước lượng |
|---|---|---|---|---|
| A ✅ | **Địa điểm + link mua vé + cách đặt vé** (quan trọng nhất) — XONG 15/12: 28 địa điểm, chia theo mùa (xuân hoa anh đào, hè biển/công viên nước, thu lá đỏ, đông trượt tuyết/ngắm tuyết), trang "Đi gì mùa này" | Có địa điểm nhưng không có thông tin vé | Thêm cho các điểm tham quan: link trang chính thức / trang mua vé, giá vé, cách đặt (đặt online trước hay mua tại quầy). Đề án cho phép **link ra ngoài**, không cho mua vé ngay trong app. | 3–4 giờ (cho khoảng 30–50 điểm nổi tiếng ở 10 thành phố) |
| B ✅ | **Nhập nguyện vọng trước khi đi → app tự sắp xếp** | Auto-plan có rồi, nhưng phải tự chọn từng địa điểm trước | Một màn hình "Bạn thích gì?": chọn sở thích (ẩm thực, lịch sử, mua sắm, cà phê, cảnh đêm, chụp ảnh…), nhịp đi (thong thả / dày), ngân sách. App tự chọn địa điểm hợp nhất gần khách sạn rồi chạy Auto-plan. Là **thuật toán chấm điểm** (đúng tinh thần "Data & AI", không cần khoá trả phí), không phải chatbot. | 3–4 giờ |
| C ✅ | **Khách sạn: nhập địa chỉ → tự tìm vị trí + chỉ đường thuận tiện** | Có ô nhập địa chỉ, nhưng vị trí phải chạm trên bản đồ hoặc gõ toạ độ; app đã tính thời gian di chuyển giữa các điểm | Nút "Tìm vị trí từ địa chỉ" (OpenStreetMap Nominatim, miễn phí). Ở mỗi điểm dừng có nút **"Chỉ đường"** mở Naver Map / Kakao Map dẫn từ khách sạn hoặc từ điểm trước tới điểm này (tàu điện, xe buýt, đi bộ). | 2 giờ |
| D ✅ | **Quán đông thì làm gì + quán nổi tiếng / độc lạ / sao Michelin** | Plan B có lý do "xếp hàng dài" | Mẹo khi quán đông (lấy số chờ từ xa qua app Tabling/CatchTable, đi lệch giờ cao điểm, gợi ý quán gần). Thêm nhãn **Michelin (sao / Bib Gourmand)**, **Nổi tiếng**, **Độc lạ** và bộ lọc theo nhãn. Nhãn Michelin chỉ gắn cho quán bạn đã kiểm tra trên guide.michelin.com, không đoán. | 2–3 giờ |
| E ✅ | **Memories: cuối ngày / cuối chuyến tự chạy lại ảnh, video các nơi đã đi** (mỗi nơi 1 ảnh hoặc 1 đoạn video, tên địa điểm ở giữa màn hình) | Ảnh tự gắn theo địa điểm, có album theo ngày | Trình chiếu ngay trong app: theo thứ tự lịch trình, mỗi địa điểm đã check-in hiện 1 ảnh/1 clip, tên địa điểm ở giữa. ⚠ Đề án ghi **"Video export is out of scope"** (không xuất file video). Trình chiếu trong app thì được; muốn **tải về thành file video** thì phải đổi đề án. | 3–4 giờ (chỉ trình chiếu), thêm 2 giờ nếu xuất file |
| F ✅ | **Chỗ đổi tiền cho người nước ngoài** | Wallet có tỉ giá tự nhập để quy đổi | Mục "Đổi tiền" (chỉ ở chế độ Visitor): đổi ở đâu (sân bay, quầy đổi tiền Myeongdong/Hongdae, ngân hàng), mẹo (mang tiền mặt USD, so tỉ giá, thẻ du lịch WOWPASS/T-money), nút tìm "환전소" gần đây trên Naver Map, máy tính quy đổi dùng tỉ giá trong Wallet. Không tự lấy tỉ giá trực tuyến (không có API miễn phí, không cần khoá). | 2 giờ |

## 3. Lưu ý về thời gian

Hạn nộp: **17/12 23:59**. Bạn vẫn còn phải kiểm tra 100 quán, quay video demo và viết báo cáo.
Làm hết A–F mất khoảng 15–20 giờ code. Theo luật dự án (mỗi lần một tính năng, chạy được mới làm tiếp),
nên làm theo thứ tự ưu tiên và dừng khi hết thời gian.

Thứ tự đề xuất: **A (vé) → C (địa chỉ khách sạn + chỉ đường) → F (đổi tiền) → B (nguyện vọng → lịch trình) → E (trình chiếu kỷ niệm) → D (Michelin / quán đông)**.

## 4. Làm thêm ngày 16/12

| Tính năng | Đã làm gì |
|---|---|
| Giao diện mới + sáng/tối | "Obangsaek glass", tự chuyển sáng/tối theo giờ (6:00–18:00 sáng), có trời sao ban đêm, hình vẽ địa danh sau mỗi tab. Xem `DESIGN.md` |
| Sửa phần sắp lịch | Nhịp đi (3/4/6 chỗ/ngày) là giới hạn thật, tính cả chỗ có sẵn; thiếu quán đã kiểm tra giờ thì dùng quán trong dữ liệu công khai; chợ ăn uống đúng giờ ăn được tính là bữa ăn; ngày nào kéo quá 21:00 thì app chuyển/đổi chỗ sang ngày khác, không được thì hiện cảnh báo |
| F2.3 Tự thêm địa điểm | Explore → "+ Add a place": chạm bản đồ / gõ toạ độ / vị trí hiện tại; tên, loại, giá, thẻ, giờ mở cửa, ghi chú |
| F2.13 Gói địa điểm | Cùng trang: xuất địa điểm của mình theo thành phố thành file JSON, nhập file của bạn bè (bỏ qua chỗ trùng) |

Đã làm thêm cuối ngày 16/12: lọc "mở cửa lúc giờ đã chọn" và lọc theo thẻ (F2.4), sắp xếp "phù hợp nhất" / "sao của tôi" (F2.8), bản đồ nơi đã đi trong tab Plan (F9.4), thẻ "Số liệu kỷ niệm" trong tab Memories (F9.6). Cũng đã làm Deals (M13): trang `#/deals` và thẻ trên Home (chỉ chế độ Visitor), 3 ưu đãi đã đọc trên trang chính thức. Bạn có thể thêm ưu đãi vào `public/data/deals.json` sau khi tự đọc trang chính thức. Giờ đã làm đủ mọi mục trong đề án.

## 5. Làm thêm tối 16/12 (theo yêu cầu mới)
- Phrases: ô dịch Anh ↔ Hàn (trình duyệt tự dịch nếu có; không thì mở Papago / Google Translate).
- Emergency: thêm 1339 (bệnh truyền nhiễm), 1345 (xuất nhập cảnh), 120 (Seoul), số gọi từ nước ngoài, link tìm đại sứ quán, nguồn chính thức.
- Arrival guide: 16 mục (thêm e-Arrival card, hải quan, Q-Code, ổ điện 220V, khi bị ốm; chi tiết hơn K-ETA, thẻ giao thông). Mỗi mục có nút "Thêm vào checklist".
- Checklist: ô tự thêm mục đưa lên đầu; lịch tháng có ngày đi / ngày về / số điểm mỗi ngày; nút lưu vào lịch điện thoại (.ics).
- Explore: ô gõ yêu cầu (VD "quiet cafe for 4 at 9pm under 15000" hoặc "조용한 카페 4명 21시 1만5천원"), nút Filters mở bảng có thanh trượt + ô nhập số, nút to hơn.
- Plan: mỗi điểm có Ghi chú, Dress code, Link trend/đặt chỗ, Số tiền dự định; tổng dự định mỗi ngày. Ảnh địa điểm thật từ Wikipedia.
- Nền: 5 hình địa danh tự đổi nhau mỗi 14 giây.
- Ảnh địa điểm mờ dần vào thẻ; thẻ "Day 3 of 4" có ảnh thành phố phía sau.
- Thời tiết ở từng điểm dừng (giờ mình đến nơi) + cảnh báo khi dự báo có mưa (Open-Meteo, miễn phí, chỉ có dự báo trong 16 ngày tới).
- Trang "Apps to have" (thẻ trên Home): Naver Map, KakaoMap, Kakao T (taxi), Seoul Metro (bản đồ tàu điện), Korail, T-money, CatchTable, Naver Booking, Papago, VisitKorea. Chỉ là link tới trang chính thức.
- Apps to have có logo từng app và một dòng lưu ý (💡) cho mỗi app.
- Mẹo của tôi: mỗi địa điểm (Explore → mở địa điểm → mục Tips) có nút "Add my tip": chấm sao + ghi mẹo. "Share my tips" tạo link/QR; bạn bè mở link → "Add these tips" → thấy "From <tên>" ở từng địa điểm. Không cần máy chủ.
