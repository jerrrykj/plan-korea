# Hướng dẫn điền data/places-template.csv

Mỗi dòng là một địa điểm. Dòng `EXAMPLE-001` chỉ là ví dụ (dữ liệu bịa), script sẽ tự bỏ qua — đừng xoá header.
Mở file bằng Numbers hoặc Google Sheets, điền xong thì **xuất lại dạng CSV** đè lên file cũ.
Mỗi quán: mở trên Naver Map, xem thông tin + menu + review, rồi điền. Khoảng 5 phút/quán.

| Cột | Ý nghĩa | Ví dụ / cách điền |
|---|---|---|
| id | Mã riêng, không trùng | SC-001 (SC = Sinchon), HD-001 (Hongdae)... |
| nameKo | Tên tiếng Hàn (copy từ Naver Map) | 연남토마 |
| nameEn | Tên tiếng Anh hoặc phiên âm | Yeonnam Toma |
| category | Một trong: restaurant, cafe, dessert, bar, sight, shopping, activity | restaurant |
| cuisine | Loại món (quán ăn): korean, bbq, chicken, noodles, seafood, japanese, chinese, western, cafe, dessert, bar | bbq |
| area | Khu | Hongdae / Sinchon / Yeonnam / Seongsu |
| lat, lng | Vĩ độ, kinh độ. Cách lấy: Google Maps → chuột phải vào quán → bấm dòng số đầu tiên để copy | 37.5559, 126.9368 |
| addressKo | Địa chỉ tiếng Hàn (Naver Map) | 서울 마포구 ... |
| priceMin, priceMax | Giá mỗi người (KRW), ước theo menu: món rẻ nhất / suất thường gọi | 9000, 15000 |
| maxGroupSize | Bàn lớn nhất ngồi được bao nhiêu người (ước theo ảnh quán/review) | 6 |
| soloFriendly | Đi một mình ăn được không (혼밥) | true / false |
| dietary | vegetarian, halal, mild — nhiều cái thì ngăn bằng dấu ; | mild |
| englishMenu | Có menu tiếng Anh không | true / false |
| reservable | Đặt bàn trước được không | true / false |
| hours | Giờ mở cửa, ghi rõ ngày nghỉ | Mon-Sun 11:00-22:00; Tue closed |
| busyHours | Giờ hay đông (0–23), ngăn bằng ; | 12;13;19 |
| visitMinutes | Thời gian ở lại dự kiến (phút) | quán ăn 60, cafe 45, tham quan 90 |
| tags | quiet, group-friendly, photo-spot, late-night, view... ngăn bằng ; | photo-spot;quiet |
| naverUrl | Link quán trên Naver Map (nút Chia sẻ → copy link) | https://naver.me/... |
| noteEn, noteKo | **Ghi chú do bạn tự viết bằng lời của mình** (món nên gọi, mẹo, xếp hàng). Không chép review. | Order the set menu... |
| verifiedAt | Ngày bạn kiểm tra trên Naver Map | 2026-11-27 |

Lưu ý:
- Không chắc thì để trống — app sẽ hiện "chưa có thông tin", tốt hơn đoán sai.
- Trong một ô không dùng dấu phẩy (,) vì CSV dùng phẩy để ngăn cột; dùng dấu chấm phẩy (;) thay thế.
