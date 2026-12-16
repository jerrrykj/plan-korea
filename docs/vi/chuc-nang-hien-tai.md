# Plan Korea: các chức năng hiện có (cập nhật 16/12/2026, tối)

Link app: https://jerrrykj.github.io/plan-korea/ (mở được trên điện thoại, có thể "Add to Home Screen").
App chạy hoàn toàn trên máy người dùng: không có server, không cần đăng nhập, không dùng khoá API trả phí.
Dữ liệu chuyến đi lưu trong trình duyệt (localStorage), ảnh lưu trong IndexedDB, không gửi đi đâu.

Ký hiệu: **[V]** = chỉ có ở chế độ Visitor (tiếng Anh). **[AI]** = có thuật toán bên trong (`src/core/`).

---

## 0. Màn hình đầu tiên (chỉ hiện lần đầu mở app)

- Chọn chế độ: **Visitor · English** (khách du lịch) hoặc **현지인 · 한국어** (người sống ở Hàn). Đổi lại được trong Settings.
- Nền là ảnh toàn màn hình của 8 nơi (Seoul, Sokcho, Andong, Gyeongju, Busan, Yeosu, Jeju, Jeonju), cứ 6 giây đổi một ảnh và phóng to chậm. Tên thành phố hiện chữ Hàn rất to, có thanh tiến độ (bấm để nhảy tới nơi đó).
- Bản đồ Hàn Quốc nhỏ: đường đi vòng hết cả nước qua 8 nơi. Mỗi lần đổi ảnh, chấm vàng chạy tới thành phố mới, đoạn đã đi tô vàng.
- Ảnh: Wikimedia Commons, 2 cỡ (1920px máy tính, 1080px điện thoại). Nguồn ghi trong dòng "Photos: Wikimedia Commons". Bản đồ: Natural Earth.

## 1. Tab Home (오늘)

- Thanh tiêu đề: logo, tên chuyến đi, thành phố và ngày đi, nút bánh răng mở **Settings**.
- **Thẻ ngày**: vuốt qua Day 1…N, ảnh phía sau đổi theo nơi đầu tiên của ngày đó. Trước chuyến đi thì đếm ngược số ngày. Trong chuyến đi thì hiện "Day 2 of 4", số điểm đã xong. Tính theo giờ Hàn Quốc.
- **Next stop**: điểm tiếp theo, giờ đến, ảnh thật của địa điểm (Wikipedia).
- **Đi gì mùa này**: thẻ mùa hiện tại (xuân, hạ, thu, đông), mở trang mùa.
- **Nút nhanh**: Taxi card, Phrases, Emergency, Arrival guide, Money exchange, Checklist **[V]**. Chế độ Local thì chỉ có nút dùng chung.
- **Deals for visitors** **[V]**: 3 ưu đãi lấy từ trang chính thức.
- **Apps to have**: các app nên cài.
- Dòng "Available in…": 10 thành phố có dữ liệu.
- Chưa có chuyến đi thì hiện 2 nút lớn: tạo chuyến đi mới, hoặc dùng chuyến đi mẫu.
- Trên máy tính: chia 2 cột (thẻ ngày, next stop bên trái; nút nhanh, deals, apps bên phải).

## 2. Tab Plan (일정)

**Tạo / sửa chuyến đi** (`#/plan/new`, `#/plan/edit`)
- Tên, thành phố, ngày đi, ngày về, người đi cùng (tên từng người), ngân sách mỗi ngày mỗi người.
- Khách sạn: gõ địa chỉ để app tự tìm vị trí (OpenStreetMap Nominatim), hoặc chạm trên bản đồ, hoặc gõ toạ độ.
- Nhịp đi: thong thả, vừa, dày (3, 4 hoặc 6 điểm mỗi ngày).
- Có nhiều chuyến đi, chuyển qua lại bằng nút chọn chuyến đi.

**Lịch trình**
- **Auto-plan** **[AI]**: chia các địa điểm đã chọn ra từng ngày theo khu vực (k-means), rồi sắp thứ tự đi ngắn nhất từ khách sạn (thử mọi thứ tự khi có ≤ 8 điểm, nhiều hơn thì dùng láng giềng gần nhất + 2-opt). Tự chèn bữa trưa, bữa tối. Ngày nào kéo quá 21:00 thì chuyển hoặc đổi điểm sang ngày khác, không được thì cảnh báo.
- **Plan from my wishes** **[AI]** (`#/plan/wishes`): chọn sở thích (ẩm thực, lịch sử, mua sắm, cà phê, cảnh đêm…), nhịp đi, bán kính từ khách sạn. App chấm điểm các nơi gần khách sạn, chọn sẵn, bỏ tick nơi không thích, rồi lập lịch.
- Xem từng ngày: giờ đến, giờ đi của mỗi điểm, thời gian di chuyển, tổng thời gian di chuyển trong ngày.
- Bản đồ lộ trình của ngày. Trên máy tính, bản đồ đứng yên bên phải khi cuộn.
- **Thời tiết** ở từng điểm vào đúng giờ mình đến, có **cảnh báo mưa** (Open-Meteo, dự báo 16 ngày).
- Mỗi điểm: nút chỉ đường **Kakao Map / Google Maps** từ điểm trước (hoặc từ khách sạn), và đường về khách sạn cuối ngày.
- Đổi thứ tự: kéo thả hoặc nút lên/xuống. Đặt **giờ cố định** cho một điểm (ví dụ đã đặt bàn 19:00).
- **Ghi chú** mỗi điểm: ghi chú, dress code, link trend / link đặt chỗ, số tiền dự định. App cộng tiền dự định mỗi ngày.
- Bỏ qua (skip) một điểm. Các điểm bị bỏ hoặc bị thay hiện ở cuối danh sách.

**Plan B** **[AI]**
- Ở mỗi điểm bấm Plan B, chọn lý do: đóng cửa, hết chỗ, xếp hàng dài, đắt quá, không hợp khẩu vị.
- App gợi ý 3 nơi thay thế gần đó (trong khoảng 1,5 km đi bộ), chấm điểm bằng **độ tương đồng cosine** + khoảng cách + ngân sách + khẩu vị đã học, mỗi gợi ý có 1 câu giải thích.
- Chỉ gợi ý nơi đang mở cửa lúc đó. Thiếu nơi thì lấy thêm từ dữ liệu công khai và ghi rõ "hours unknown".
- Bấm chọn thì nơi mới thay vào lịch, nơi cũ vẫn được ghi lại.

**Chấm sao và học khẩu vị** **[AI]**
- Sau khi đi, chấm 1–5 sao. App học khẩu vị theo loại nơi và thẻ (tag), thẻ "Taste" cho thấy mình thích gì.
- Điểm khẩu vị được dùng lại trong Plan B và trong sắp xếp kết quả tìm kiếm.

**Trang phụ**
- **Checklist** (`#/plan/checklist`): việc cần làm, đồ cần mang (có danh sách gợi ý), tự thêm mục. Lịch tháng có ngày đi, ngày về, số điểm mỗi ngày. Lưu vào lịch điện thoại (file .ics).
- **Places & visits** (`#/plan/visited`): các nơi trong lịch, lọc theo ngày, số sao đã chấm, bản đồ các nơi đã đi.
- **Share trip** (`#/plan/share`): chia sẻ chuyến đi bằng **mã QR** hoặc link, hoặc tải file. Bạn bè mở thì xem trước rồi nhập vào (thay bản cũ hoặc giữ cả hai). Không gửi kèm sao, checklist, ảnh.
- **Insights** **[AI]**: biểu đồ thời gian di chuyển mỗi ngày (thứ tự của mình so với thứ tự tốt nhất), số lần dùng Plan B, câu nhận xét tự viết.

## 3. Tab Explore (탐방)

- **Bản đồ** (OpenStreetMap) cho **10 thành phố**: Seoul, Busan, Jeju, Incheon, Gyeongju, Gangneung, Sokcho, Daegu, Jeonju, Yeosu. Có nút chọn thành phố.
- Dữ liệu: **48.759 địa điểm** toàn quốc từ Tổng cục Du lịch Hàn Quốc (KTO, tải một lần, chia theo 16 tỉnh), cộng 100 địa điểm Seoul nhập tay (ghi "Not checked" vì chưa kiểm tra lại). Điểm công khai chỉ hiện khi phóng to bản đồ.
- **Tìm quán bằng câu gõ** **[AI]**: ví dụ "quiet cafe for 4 at 9pm under 15000" hoặc "조용한 카페 4명 21시 1만5천원", app tự hiểu thành bộ lọc.
- **Bộ lọc**: đang mở, mở sau 22:00, mở lúc giờ đã chọn, giá tối đa mỗi người, số người, loại món, ăn chay, halal, có menu tiếng Anh, đặt chỗ được, thời gian đi bộ, thẻ. Nơi thiếu dữ liệu thì không đoán: bị ẩn và đếm riêng.
- **Sắp xếp**: phù hợp nhất, khoảng cách, giá, sao của tôi.
- **Trang địa điểm**: tên Anh và Hàn, ảnh, giờ mở cửa, giá, thẻ. Nút mở Naver Map, copy tên tiếng Hàn, xem review trên Naver (chỉ mở link, không lấy review về). Có thông tin **vé** (giá, cách đặt, link chính thức) cho 28 nơi nổi tiếng. Thêm vào lịch trình.
- **All places** (`#/explore/places`): danh sách tất cả địa điểm, tìm theo tên.
- **Famous & MICHELIN** (`#/explore/famous`): các nhà hàng MICHELIN Guide 2026 có trong app (chép từ guide.michelin.com), kèm mẹo khi quán đông (lấy số chờ qua app, đi lệch giờ, quán gần đó).
- **Đi gì mùa này** (`#/explore/seasons`): nơi đẹp theo mùa (hoa anh đào, biển, lá đỏ, trượt tuyết), giá vé, cách đặt. Mỗi thẻ có ảnh thật của nơi đó lấy từ Wikipedia (ghi "Photo: Wikipedia"); nơi nào Wikipedia không có ảnh khớp thì không hiện ảnh.
- **Tự thêm địa điểm** (`#/explore/add`): chạm bản đồ, gõ toạ độ hoặc dùng vị trí hiện tại. Nhập tên, loại, giá, thẻ, giờ mở cửa, ghi chú.
- **Gói địa điểm**: xuất các nơi mình thêm thành file, nhập file của bạn bè (bỏ qua nơi trùng).
- **Mẹo của tôi** (`#/explore/tips`): chấm sao và ghi mẹo cho từng nơi, chia sẻ bằng link hoặc QR. Bạn bè mở link thì thấy mẹo "From <tên>".

## 4. Tab Wallet (지갑)

- Thêm chi tiêu: số tiền (won), loại (ăn, đi lại, vé, mua sắm…), ngày, người trả, chia cho ai (đều hoặc theo số tiền), gắn với địa điểm.
- Hiện thêm tiền quy đổi (ví dụ đô la) theo tỉ giá mình nhập.
- **Ngân sách**: hôm nay và cả chuyến, thanh tiến độ, cảnh báo khi tiêu tới 80% / 100%.
- **Settle up** **[AI]**: ai nợ ai bao nhiêu, với **số lần chuyển khoản ít nhất**.
- **Insights**: biểu đồ chi tiêu theo loại, theo ngày, theo người, kèm câu nhận xét tự viết.
- **Chia sẻ chi tiêu giữa các điện thoại** (`#/wallet/sync`): Join trip, chọn "I am", gửi chi tiêu của mình bằng link/QR. App gộp lại, không bị trùng, không cần server.
- Trên máy tính: chia 2 cột (danh sách bên trái, ngân sách, settle up, biểu đồ bên phải).

## 5. Tab Memories (추억)

- **Nhập ảnh**: ảnh tự gắn vào đúng địa điểm nhờ vị trí GPS và giờ chụp trong ảnh (EXIF) **[AI]**. Ảnh không gắn được thì nằm trong khay để tự chọn nơi.
- Ảnh được thu nhỏ (1080px) và chỉ lưu trên máy.
- Xem theo **địa điểm** hoặc theo **album từng ngày**. Mở ảnh: đánh dấu yêu thích, đổi nơi, xoá, tải về.
- **Trend board**: lưu link trend (TikTok, Reels, YouTube) cho từng nơi, kiểu (pose, góc máy, trang phục, chuyển cảnh, chụp món ăn), ghi chú, hashtag, và **ảnh chụp màn hình mẫu** (tuỳ chọn, chỉ lưu trên máy). Chỉ lưu link, không tải video người khác. Gắn ảnh vào trend thì trend tự chuyển sang "Shot"; đếm đã chụp bao nhiêu trend. Có ảnh ở một nơi thì app hỏi "đánh dấu đã đến?".
- **Memories video** (`#/memories/slideshow`): trình chiếu mỗi nơi 1 ảnh hoặc 1 clip theo thứ tự đã đi, tên nơi ở giữa màn hình. Chọn cả chuyến hoặc từng ngày. **Lưu thành file video** (MP4 hoặc WebM), làm ngay trên máy. (Đề án ban đầu bỏ phần xuất video, ngày 15/12 thêm lại theo yêu cầu, nhớ ghi trong báo cáo.)
- **Số liệu kỷ niệm**: tổng số ảnh, % trend đã chụp, số ảnh mỗi ngày, những nơi chụp nhiều nhất.

## 6. Công cụ cho khách du lịch [V]

- **Arrival guide** (`#/guide`): 16 bước khi tới Hàn (K-ETA, e-Arrival card, hải quan, Q-Code, sim/wifi, thẻ giao thông, ổ điện 220V, khi bị ốm…), mỗi bước có nút "Thêm vào checklist". Thông tin lấy từ trang chính thức.
- **Phrases** (`#/phrases`): câu tiếng Hàn theo tình huống, bấm nghe giọng đọc tiếng Hàn (Web Speech API). Ô **dịch Anh ↔ Hàn** (trình duyệt tự dịch nếu có, không thì mở Papago / Google Translate).
- **Taxi card** (`#/taxi`): thẻ chữ to tiếng Hàn đưa tài xế ("Xin chở tôi tới địa chỉ này"), dùng địa chỉ tiếng Hàn của khách sạn.
- **Emergency** (`#/emergency`): 112 (cảnh sát), 119 (cứu thương, cứu hoả), 1330 (đường dây du lịch), 1339 (bệnh truyền nhiễm), 1345 (xuất nhập cảnh), 02-120 (Seoul Dasan), số gọi từ nước ngoài, link tìm đại sứ quán. Bấm là gọi.
- **Money exchange** (`#/exchange`): đổi tiền ở đâu, cần bao nhiêu tiền mặt, máy tính quy đổi, so sánh 2 quầy đổi tiền, tìm quầy đổi tiền gần đây trên Naver / Kakao Map.
- **Deals** (`#/deals`): 3 ưu đãi cho khách nước ngoài, đọc trên trang chính thức.

## 7. Dùng chung cả 2 chế độ

- **Apps to have** (`#/apps`): 17 app chia 7 nhóm, mỗi nhóm có một ảnh minh hoạ (taxi, tàu điện ngầm, KTX, mâm cơm Hàn, hanok, phố Myeongdong; ảnh Wikimedia Commons, có ghi tác giả và giấy phép trên ảnh). Bản đồ: Naver Map, KakaoMap. Taxi: Kakao T. Đi lại trong thành phố: Seoul Metro, T-money, WOWPASS, Seoul Bike (Ttareungyi). Tàu giữa các thành phố: Korail, SRT. Ăn uống: CatchTable, Naver Booking, Baemin, Coupang Eats. Chỗ ở: NOL (Yanolja). Dịch và thông tin du lịch: Papago, VisitKorea, Creatrip. Có logo, mỗi app một mẹo, link tới trang chính thức.
- **Settings** (`#/settings`):
  - Đổi chế độ Visitor / Local (đổi luôn ngôn ngữ).
  - Giao diện: Tự động (sáng từ 6:00, tối từ 18:00, có trời sao ban đêm), Sáng, Tối.
  - Sao lưu toàn bộ dữ liệu ra file JSON, nhập lại từ file (có kiểm tra file, báo lỗi rõ nếu file sai).
  - Nạp chuyến đi mẫu "Seoul in 4 days". Xoá hết dữ liệu (có hỏi lại).
- **Song ngữ**: toàn bộ chữ có tiếng Anh và tiếng Hàn (i18n), không có chữ viết cứng trong code.
- **Giao diện**: "Obangsaek glass" (kính mờ trên 5 màu truyền thống Hàn), hình vẽ tay chỉ có đường viền 5 màu app, có vài vết loang màu, phía sau mỗi tab (Home: tháp Namsan, Plan: Gwanghwamun, Explore: tượng đá Jeju, Wallet: Cheomseongdae, Memories: Bulguksa; tự đổi mỗi 14 giây), hiệu ứng chuyển trang nhẹ. Người bật "giảm chuyển động" trong máy thì hiệu ứng tắt.
- **Điện thoại và máy tính**: điện thoại có thanh tab dưới đáy (Home ở giữa). Máy tính có thanh tab bên trái, các trang chính chia 2 cột.
- **Cài như app**: Add to Home Screen (iPhone) hoặc Install app (Android), có icon tia sét tím.
- **Chạy không cần mạng**: bản "portable" một file `app/index.html` trong zip nộp bài (bản đồ và thời tiết vẫn cần mạng).

## 8. Kỹ thuật (để nói trong báo cáo / video)

- Vite + React + TypeScript, Tailwind CSS, Zustand, React Router, Leaflet + OpenStreetMap, Recharts, i18next, zod, Vitest.
- Mọi thuật toán là hàm thuần trong `src/core/`, có unit test: **602 test**, độ phủ `src/core` khoảng 98% câu lệnh.
- Số đo: Plan B tìm được gợi ý trong 94% trường hợp thử (162/172). Auto-plan rút ngắn thời gian di chuyển khoảng 4% (chưa đạt mục tiêu đặt ra).
- Mỗi lần đẩy code, GitHub Actions tự chạy lint, test, build rồi đưa lên GitHub Pages.

## 9. Không làm (đúng theo đề án)

- Không lấy review Naver về app (chỉ mở link).
- Không tải hay nhúng video của người khác (trend chỉ là link).
- Không có server, không đăng nhập, không khoá API trả phí, không huấn luyện mô hình.
- Không mua vé hay đặt bàn trong app (chỉ link tới trang chính thức).
