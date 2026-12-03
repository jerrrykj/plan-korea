# CẨM NANG TOÀN TẬP ĐỒ ÁN CUỐI KỲ: PLAN KOREA

**Môn học:** Data & AI (Prof. Taehoon Kim) — Sogang University  
**Sinh viên thực hiện:** 20252256 — PHAN CONG DUNG  
**Thời gian thực hiện:** 26/11/2026 – 17/12/2026 (3 tuần)  
**Công cụ AI Coding:** Claude Code (trên MacBook Pro M5)

---

## PHẦN 1: TỔNG HỢP HƯỚNG DẪN & TIÊU CHÍ CHẤM ĐIỂM CỦA GIÁO SƯ TAEHOON KIM

### 1. Bản chất của đồ án môn Data & AI
* **Không cần train model AI hay thuê GPU:** Đồ án tập trung vào **Vòng lặp Dữ liệu (Data Loop)**:
  $$\text{Input (Dữ liệu vào)} \longrightarrow \text{Processing (Thuật toán xử lý)} \longrightarrow \text{Storage (Lưu trữ)} \longrightarrow \text{Visualization (Trực quan hóa)} \longrightarrow \text{Feedback (Học \& Cải thiện)}$$
* **Ứng dụng kiến thức đã học trên lớp:**
  * Sử dụng **Cosine Similarity** (Lecture 4) để đo độ tương đồng giữa các địa điểm khi tìm phương án thay thế (*Plan B*).
  * Sử dụng **K-Means Clustering** để gom cụm các địa điểm du lịch theo từng ngày sao cho không bị đi vòng vèo.
  * Áp dụng tư duy **Lập trình Hướng đối tượng (OOP) / Chia mô-đun ("Khối Lego")**: Tách biệt hoàn toàn phần thuật toán xử lý thuần TypeScript (`src/core/`) khỏi phần giao diện hiển thị (`src/features/`, `src/components/`).
* **Quy trình làm việc bắt buộc với AI Coding Agent (Claude Code):**
  1. **Không tự gõ code thủ công**, nhưng **phải đọc và hiểu rõ bản đặc tả** (không copy-paste mù quáng mà không biết ứng dụng có tính năng gì).
  2. Xây dựng theo thứ tự chuẩn: **Khung giao diện (Layout)** $\to$ **Làm đẹp (Styling)** $\to$ **Logic thuật toán (Logic)** $\to$ **Kiểm thử & Xử lý lỗi biên (Testing & Edge Cases)**.
  3. **Kiểm soát chất lượng (Quality Control):** Mỗi file chỉ đảm nhiệm 1 chức năng, độ dài mục tiêu $\le 300$ dòng, không viết lặp code thừa, phải có unit test cho các hàm thuật toán lõi.

### 2. Yêu cầu về Hình thức Nộp bài & Chạy thử (Zero-Setup)
* **Mọi thứ chạy 100% trên trình duyệt:** Không dùng backend phức tạp, không phụ thuộc API key trả phí khiến giáo sư mở lên bị lỗi.
* **Cách đóng gói bàn giao:**
  * Đưa lên **GitHub Pages** để có đường link mở trực tiếp trên trình duyệt.
  * Đóng gói file **`.zip`** chứa cả mã nguồn (`npm install && npm run dev`) lẫn bản build chạy độc lập (`vite-plugin-singlefile` — bấm đúp vào `index.html` là mở được ngay).
* **Nút bắt buộc phải có:** **`Load Sample Data`** (Nạp dữ liệu mẫu) để giáo sư chỉ cần bấm 1 nút là thấy toàn bộ lịch trình, bản đồ, chi tiêu và biểu đồ hiển thị đầy đủ trong 5 giây.

---

## PHẦN 2: PHÂN TÍCH 3 ĐỒ ÁN "BEST WORK" CỦA CÁC KỲ TRƯỚC (+10 ĐIỂM THƯỞNG TOP 5)

Giáo sư đã giới thiệu 3 đồ án đạt giải cao nhất của các kỳ trước để sinh viên học hỏi cách làm:

1. **Focus Writer Pro (Ứng dụng hỗ trợ viết tập trung & chống xao nhãng):**
   * *Điểm mạnh ăn điểm:* Giao diện tối giản, chia màn hình khoa học (bên trái viết, bên phải thống kê dữ liệu theo thời gian thực), có nút nạp văn bản mẫu để kiểm thử ngay, lưu trữ tự động vào `localStorage` và xuất file báo cáo tiến độ.
2. **Interactive Map Filter (Bản đồ lọc địa điểm tương tác):**
   * *Điểm mạnh ăn điểm:* Dùng bản đồ mã nguồn mở **Leaflet + OpenStreetMap** (không tốn tiền API key), bộ lọc đa điều kiện phản hồi tức thì dưới `100ms`, tính khoảng cách chính xác bằng công thức Haversine và trực quan hóa dữ liệu theo khu vực.
3. **Sign Language Translator (Ứng dụng hỗ trợ ngôn ngữ ký hiệu & giao tiếp):**
   * *Điểm mạnh ăn điểm:* Giải quyết một bài toán nhân văn, thực tế; xử lý mượt các tình huống lỗi thiết bị; giao diện thân thiện, cỡ chữ và nút bấm lớn dễ thao tác.

**Bài học rút ra cho Plan Korea:**
* **Giao diện phải rõ ràng, một chạm:** Giáo sư chỉ có khoảng 5 phút để xem bài của mỗi sinh viên. Mọi tính năng chính (*Plan B*, *Lọc quán ăn*, *Tối ưu lịch trình*, *Chia tiền*, *Biểu đồ Insights*) phải nằm ở vị trí dễ thấy nhất và hoạt động ngay sau khi bấm **`Load Sample Data`**.
* **Độ ổn định quan trọng hơn số lượng:** Giữ đúng quyết định **bỏ tính năng xuất video** để tránh lỗi trình duyệt, dồn toàn lực vào độ chính xác của thuật toán gợi ý và trực quan hóa dữ liệu.

---

## PHẦN 3: LỘ TRÌNH & THỜI GIAN THỰC HIỆN CHI TIẾT (3 TUẦN)

| Cột mốc & Hạn chót | Nội dung cần hoàn thành | Hình thức nộp bài |
| :--- | :--- | :--- |
| **Mốc 1: Project Proposal**<br>**23:59 Thứ Năm, 26/11/2026** | Hoàn thiện bản đặc tả kỹ thuật 9 mục (đã xong `proposal.txt` với kiến trúc 3 tầng dữ liệu Tier A/B/C và chế độ song ngữ Visitor/Local). | Nộp file **`proposal.txt`** lên Cyber Campus. |
| **Tuần 1: Dựng khung & Dữ liệu**<br>**27/11 – 03/12/2026** | • Khởi tạo dự án React + TypeScript + Vite + Tailwind + Zustand.<br>• Tạo bộ dữ liệu mẫu chuẩn (`Tier A`: 40–50 địa điểm quanh Sinchon, Hongdae, Yeonnam, Seongsu + `sample-trip.json` + `phrases.json` + `guide.json`).<br>• Dựng giao diện Home + 4 tab (Plan, Explore, Wallet, Memories), bản đồ Leaflet, bộ lọc quán ăn, nút mở Naver Map, chuyển đổi `EN/KO` và nút **`Load Sample Data`**. | Chuẩn bị cho buổi kiểm tra tiến độ giữa kỳ. |
| **Mốc 2: Progress Check**<br>**23:59 Thứ Năm, 03/12/2026** | Đóng gói mã nguồn hiện tại kèm ảnh chụp màn hình giao diện đang chạy và các chức năng đã hoàn thành ở Tuần 1. | Nộp file **`.zip`** lên Cyber Campus. |
| **Tuần 2: Thuật toán Lõi AI & Test**<br>**04/12 – 10/12/2026** | • Lập trình thuật toán **Plan B Recommender** (Cosine Similarity + khoảng cách + ngân sách + lý do đổi quán).<br>• Lập trình thuật toán **Itinerary Optimizer** (K-means chia ngày + tìm đường ngắn nhất từ khách sạn + tự động chèn bữa trưa/tối).<br>• Lập trình **Taste Learning** (cập nhật khẩu vị từ đánh giá 1–5 sao) và viết **Unit Test** (Vitest) đạt độ phủ $\ge 80\%$ cho `src/core/`. | Chạy kiểm thử tự động trên máy Mac. |
| **Tuần 3: Hoàn thiện, Deploy & Demo**<br>**11/12 – 17/12/2026** | • Hoàn thiện **Ví chia tiền nhóm (Split-Bill)**, chia sẻ chuyến đi bằng mã QR/URL, bảng **Insights Dashboard** (biểu đồ Recharts + câu nhận xét tự động), **Memories & Trend Board** (album ảnh + link trend).<br>• Chạy script tải dữ liệu mở các tỉnh (`Tier B` từ `data.go.kr`).<br>• Đưa web lên **GitHub Pages**, đóng gói bản `.zip` chạy 1-click (`index.html`), quay **video demo 5 phút** và viết **báo cáo cuối kỳ**. | — |
| **Mốc 3: Final Submission**<br>**23:59 Thứ Năm, 17/12/2026** | Nộp trọn bộ sản phẩm hoàn chỉnh để chấm điểm tổng kết và xét giải Best Work. | Nộp file **`.zip`** (chứa code, bản build, báo cáo, link GitHub Pages, link video demo) lên Cyber Campus. |

---

## PHẦN 4: KIẾN TRÚC SẢN PHẨM PLAN KOREA & CÁC MÔ-ĐUN CHÍNH

### 1. Chế độ Song ngữ Thích ứng (`modeFeatures.ts`)
* **Visitor Mode (Tiếng Anh — Mặc định):** Dành cho du khách quốc tế. Hiển thị đầy đủ **Cẩm nang nhập cảnh** (SIM/eSIM, thẻ tàu Climate Card / T-money / WOWPASS, xe sân bay), **Bộ câu giao tiếp phát âm tiếng Hàn (`Web Speech API`)**, **Thẻ địa chỉ khách sạn cho Taxi**, **Nút gọi khẩn cấp (112, 119, 1330)** và **Ưu đãi du lịch (`Deals`)**.
* **Local Mode (Tiếng Hàn — `한국어`):** Dành cho người Hàn đi du lịch nội địa. Tự động ẩn các mục chỉ người nước ngoài mới cần, giữ nguyên toàn bộ công cụ xếp lịch, lọc quán ăn, cứu nguy Plan B, chia tiền và lưu ảnh kỷ niệm.

### 2. Kiến trúc Dữ liệu 3 Tầng (Phủ sóng toàn Hàn Quốc, 0 đồng API)
* **Tier A (Curated — 40–50 điểm mẫu tại Seoul):** Dữ liệu chất lượng cao quanh Sinchon, Hongdae, Yeonnam, Seongsu; đầy đủ giờ mở cửa, giờ đông khách (`busyHours`), khoảng giá/người, hỗ trợ ăn 1 mình (`혼밥`), menu tiếng Anh và ghi chú review thực tế của sinh viên.
* **Tier B (Public — Toàn bộ 17 tỉnh/thành phố Hàn Quốc):** Dùng script Node chạy 1 lần lúc build để lấy dữ liệu mở từ Tổng cục Du lịch Hàn Quốc (`data.go.kr`), lưu thành từng file JSON nhẹ theo tỉnh (ví dụ `busan.json`, `jeju.json`) và chỉ tải khi người dùng chọn thành phố đó.
* **Tier C (User — Địa điểm tự thêm & Gói chia sẻ):** Người dùng chấm điểm bất kỳ trên bản đồ Hàn Quốc để thêm quán mới và xuất/nhập gói địa điểm (`Place Packs`) dưới dạng file JSON để chia sẻ với bạn bè.

---

## PHẦN 5: BỘ 6 CÂU LỆNH (PROMPTS) GIAO VIỆC CHO CLAUDE CODE

Từ ngày mai (27/11), bạn lưu file `proposal.txt` vào thư mục gốc của dự án trên máy Mac, mở Terminal chạy `claude` và gửi lần lượt từng câu lệnh dưới đây (xong bước nào kiểm tra trên trình duyệt chạy mượt rồi mới gửi bước tiếp theo):

### Bước 1: Khởi tạo dự án & Khung giao diện (Tuần 1)
> "Read `proposal.txt` carefully. Initialize the `plan-korea` project using Vite, React 18, TypeScript (strict), Tailwind CSS, Zustand, React Router (HashRouter), Leaflet (`react-leaflet`), Recharts, i18next, zod, and Lucide icons. Create the folder structure defined in Section 7.2 (`src/core`, `src/data`, `src/store`, `src/components`, `src/features`, `src/i18n`, `public/data`). Build the mobile-first responsive shell with the 5-item bottom navigation (Home, Plan, Explore, Wallet, Memories) and desktop sidebar + persistent map layout, including the Visitor (EN) / Local (KO) mode switcher controlled by `modeFeatures.ts`."

### Bước 2: Tạo bộ dữ liệu mẫu & Nút `Load Sample Data` (Tuần 1)
> "Based on Section 4 and Section 5.2 of `proposal.txt`, create `public/data/places.seoul.json` with 40 verified realistic places across Sinchon, Hongdae, Yeonnam, and Seongsu (including full restaurant attributes like `pricePerPerson`, `soloFriendly`, `busyHours`, `noteEn`, `noteKo`), `public/data/phrases.json`, `public/data/guide.json`, `public/data/deals.json`, and `public/data/sample-trip.json` (a 4-day Seoul trip for 4 travelers with itinerary stops, expenses, ratings, and Plan B events). Wire up the 'Load Sample Data' button on the Home screen and Settings so clicking it immediately populates the entire app."

### Bước 3: Bản đồ, Bộ lọc Quán ăn & Chuyển hướng Naver Map (Tuần 1)
> "Implement Module M2 (Places, Map, and Restaurant Finder) from Section 3 and `src/core/filters.ts`. Display markers for the hotel, seed places, and daily route on the Leaflet map. Build the combinable Restaurant Finder filters (price per person, party size 1-8 with `혼밥` solo-friendly priority, cuisine, open now/late, walking distance, dietary, visitor-friendly, typical wait). Add the Place Detail sheet with 'Open in Naver Map', 'Copy Korean name', and 'Read reviews on Naver' buttons."

### Bước 4: Thuật toán AI Lõi — Plan B Recommender & Itinerary Optimizer (Tuần 2)
> "Implement Module M3 (`src/core/recommender.ts`, `src/core/features.ts`, `src/core/hours.ts`) and Module M4 (`src/core/optimizer.ts`, `src/core/geo.ts`) as pure TypeScript functions with zero React imports. Implement Cosine Similarity ranking with hard constraints (open for >= 45 min, 800m radius widening to 1,500m, category match) and human-readable explanation strings. Implement K-means day clustering, exhaustive/2-opt hotel-anchored routing, and automatic lunch/dinner insertion. Add the interactive Plan B bottom sheet to the Plan screen."

### Bước 5: Ví nhóm, Bảng phân tích Insights, Kỷ niệm & Giao tiếp (Tuần 2–3)
> "Implement Module M6 (Group Wallet with greedy minimum-transactions 'Settle up' in `src/core/settlement.ts`), Module M9 (Insights Dashboard using Recharts for daily/category spending, travel time saved, Plan B stats, and auto-generated insight sentences in `src/core/insights.ts`), Module M5 (1-5 star ratings updating the taste profile), Module M7 & M8 (Visitor-only Arrival Guide and Phrasebook with Web Speech API `ko-KR` audio), and Module M12 (Memories & Trend Board storing compressed 1080px photos in IndexedDB with album view — no video export)."

### Bước 6: Kiểm thử Unit Test, Xử lý Edge Cases & Đóng gói Zero-Setup (Tuần 3)
> "Write comprehensive Vitest unit tests in `tests/` covering all core functions (`geo`, `hours`, `features`, `recommender`, `optimizer`, `taste`, `settlement`, `filters`) and edge cases in Section 8.1, achieving >= 80% coverage on `src/core`. Configure `vite-plugin-singlefile` so running `npm run build` produces a standalone `index.html` inside the `.zip` that opens directly on double-click without a server, alongside standard GitHub Pages deployment."

---

## PHẦN 6: KỊCH BẢN QUAY VIDEO DEMO 5 PHÚT (NỘP KÈM BÀI CUỐI KỲ)

Giữ nhịp độ mạch lạc, mỗi phần dưới 1 phút để giáo sư thấy trọn vẹn vòng lặp **Input $\to$ Processing $\to$ Storage $\to$ Visualization $\to$ Feedback**:

1. **0:00 – 0:45 | Giới thiệu & Nạp dữ liệu mẫu:** Mở trang web trên GitHub Pages, giới thiệu bài toán thực tế tại Hàn Quốc, bấm **`Load Sample Data`** để hiển thị ngay chuyến đi Seoul 4 ngày của nhóm 4 người.
2. **0:45 – 1:45 | Tìm quán ăn chuẩn Hàn & Chuyển hướng Naver Map:** Mở tab **Explore**, lọc quán ăn theo giá tiền và đi 1 mình (`혼밥`), mở thẻ chi tiết quán xem ghi chú bản địa và bấm **Open in Naver Map**.
3. **1:45 – 2:45 | Cứu nguy "Plan B" tức thì (Trọng tâm AI 1):** Quay lại tab **Plan**, giả lập tình huống gặp quán xếp hàng dài (`Plan B -> Long queue`), chỉ rõ 3 quán thay thế hiện ra trong dưới 1 giây kèm độ tương đồng `%` và lý do, chọn 1 quán để thấy lịch trình và bản đồ tự động cập nhật.
4. **2:45 – 3:30 | Tối ưu lộ trình từ khách sạn (Trọng tâm AI 2):** Thêm 2 địa điểm mới và bấm **Auto-plan**, chỉ ra cách thuật toán gom cụm theo ngày, sắp xếp thứ tự từ khách sạn và hiển thị số phút di chuyển tiết kiệm được.
5. **3:30 – 4:15 | Ví chia tiền nhóm & Biểu đồ Insights:** Mở tab **Wallet**, thêm 1 khoản chi tiêu mới, bấm **Settle up** để xem thuật toán tối giản lượt chuyển khoản, sau đó lướt qua biểu đồ Recharts và các câu nhận xét tự động.
6. **4:15 – 5:00 | Chế độ Song ngữ Thích ứng & Kỷ niệm:** Chuyển đổi từ **Visitor Mode (EN)** (thử bấm nút phát âm tiếng Hàn và xem Arrival Guide) sang **Local Mode (`한국어`)** để chứng minh các mục dành riêng cho khách nước ngoài tự động ẩn đi; mở tab **Memories** xem album ảnh và checklist điểm đã đi.