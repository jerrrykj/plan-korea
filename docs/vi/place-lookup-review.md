# Kiểm tra dữ liệu địa điểm do Claude tra trên web (2026-12-15)

Claude đã tra trên web (Michelin Guide, polle.com, catchtable, bài báo...) rồi điền vào **các ô còn trống** trong `data/places-template.csv`: tên tiếng Hàn, địa chỉ, giờ mở cửa, tọa độ (OpenStreetMap).
Không ô nào có sẵn dữ liệu bị ghi đè. Không đánh dấu `verifiedAt`: bạn mở `npm run data:verify`, so với Naver Map, rồi tự bấm "Save + mark verified".

**Ưu tiên xem trước** các dòng có ghi chú ở cột "Cần chú ý": quán có thể đã đóng cửa, không tìm thấy, hoặc địa chỉ khác nguồn.
Giá tiền (priceMin/priceMax) không điền vì nguồn không ghi giá rõ ràng; không đoán.

| id | Tên | Đã điền | Cần chú ý | Nguồn |
|---|---|---|---|---|
| YN-003 | Tuktuk Noodle Thai | nameKo = 툭툭누들타이 | polle.com marks it closed/moving; Michelin still lists it | https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/tuktuk-noodle-thai |
| HJ-001 | Okdongsik | nameKo = 옥동식 |  | https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/okdongsik |
| HD-003 | Jin Jin | nameKo = 진진 |  | https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/jin-jin |
| HD-004 | Seokyo Nanmyunbang | nameKo = 서교난면방 |  | https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/seokyonanmyunbang |
| HJ-002 | Mipildam | nameKo = 미필담 |  | https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/mipildam |
| MP-002 | Base is Nice | nameKo = 베이스이즈나이스 | Korean spelling not seen in a Korean source; check on Naver | https://www.whatmytrip.com/en/food/3104247 |
| SS-003 | FAGP (Freaking Awesome Good Pasta) | nameKo = 팩피 |  | https://polle.com/place/1yGmpI |
| SS-004 | Choigane Seongsu Ttukseom | nameKo = 최가네 샤브 버섯 칼국수 성수점<br>lat = 37.547598<br>lng = 127.042827 |  | https://polle.com/place/2pDdpx |
| SS-005 | Now Night Seongsu | — | NOT FOUND online — check it exists, or delete the row |  |
| SS-010 | Namjimreut Seongsu | — | NOT FOUND online — check it exists, or delete the row |  |
| SS-011 | Sketch Table Seongsu | lat = 37.539743<br>lng = 127.056911 | Korean name not found; hotplacehunter says closed Mon-Tue | https://www.catchtable.net/discovery/koreas-10-famous-bar-pub-restaurants-in-seongsu.html |
| SS-012 | Dokbo Seongsu | — | NOT FOUND online — check it exists, or delete the row |  |
| SS-013 | Shabu in Seoul Seongsu | nameKo = 샤브인서울 성수점<br>lat = 37.544241<br>lng = 127.055857 |  | https://mom-mom.net/travel/places/6a2b9b148e171bdec95bc980 |
| SS-014 | Haneum 1st Branch | — | NOT FOUND online — check it exists, or delete the row |  |
| SS-015 | Seoul Forest Grape Pizza | nameKo = 서울숲 포도피자<br>lat = 37.547339<br>lng = 127.042811 | pin is residential-level, move it to the door | https://polle.com/place/5qVldq |
| SS-016 | Seoul Brewery Seongsu | nameKo = 서울브루어리 성수 | hours differ between sources (11:00-24:00 / 12:00-24:00) | https://polle.com/place/5AmpDe |
| SS-017 | Bribeet Seongsu | nameKo = 브리비트 성수 |  | https://polle.com/place/3C7SkY |
| SS-018 | Kuna Seongsu | nameKo = 쿠나 | polle.com marks it CLOSED (폐점) | https://polle.com/place/5sn4GS |
| SS-020 | Mcchic | — | polle.com marks it CLOSED (폐점) | https://polle.com/place/4q0EvI |
| SS-021 | SANDOS Seongsu | nameKo = 산도스 성수 |  | https://wanderlog.com/place/details/9425283 |
| SS-022 | Petta Seongsu | nameKo = 페타 | Korean spelling not confirmed; Raisin lists road as Wangsimni-ro 16ga-gil (왕십리로16가길?) | https://www.raisin.digital/en/explore/south-korea/seoul/venues/petta-26255/ |
| SS-023 | Seongsu Myeongdang | nameKo = 성수명당 | polle.com marks it CLOSED (폐점) | https://polle.com/place/54WfPq |
| SS-025 | Horangdo Seongsu | nameKo = 호랑도 |  | https://www.esquirekorea.co.kr/eee/2414 |
| SS-026 | RIVNA Seongsu | nameKo = 리브나 |  | https://polle.com/place/4DExkH |
| SS-027 | Your Naked Cheese | nameKo = 유어네이키드치즈<br>hours = Wed-Sun 12:00-23:00 |  | https://www.ktriptips.com/kor/food/2894951 |
| SS-029 | Kochi Seongsu | nameKo = 코치 |  | https://polle.com/place/2hHerS |
| SS-030 | Schedule Seongsu | nameKo = 스케줄 성수 |  | https://polle.com/place/3kLW8Q |
| SS-031 | Sushidoku The Seongsu | nameKo = 스시도쿠 더성수 |  | https://www.trvlogue.com/ko/seongsu-sushi-sushidoku |
| SS-033 | oiljang Seongsu | nameKo = 오일장 |  | https://polle.com/place/4YeLel |
| SS-034 | Matthew Seongsu | nameKo = 매튜 |  | https://polle.com/place/4Kq2fK |
| SS-035 | Tenba Seongsu | nameKo = 텐바 | Korean spelling not seen in a Korean source | https://es.restaurantguru.com/Tenba-Seoul |
| SS-036 | Jinjak Dining Seongsu | nameKo = 진작다이닝 |  | https://polle.com/place/5ipoXn |
| SS-037 | Murojung Seongsu Naknak | nameKo = 무로정 성수낙낙점 |  | https://polle.com/place/40SWbt |
| SS-038 | Dodohanmyeon | nameKo = 도도한면 성수본점<br>addressKo = 서울 성동구 연무장길 41-17<br>lat = 37.544176<br>lng = 127.050619 | source spelled the road Yeonmu-gil; real road is 연무장길<br>pin is residential-level, move it to the door | https://polle.com/place/4CRv33 |
| SS-041 | Super Matcha Seoul Forest | nameKo = 슈퍼말차 |  | https://polle.com/place/5f8VOO |
| SS-043 | 5to7 | nameKo = 파이브투세븐 |  | https://www.ktriptips.com/kor/food/2895025 |
| SS-044 | Backerin Seongsu | — | NOT FOUND online — check it exists, or delete the row |  |
| HJ-003 | Burgundy Wine Bar Hapjeong | lat = 37.549926<br>lng = 126.919660 | NOT FOUND online — check it exists, or delete the row |  |
| HD-005 | Yukhyeonjeon Hongdae | nameKo = 육현전 홍대직영점 | address 홍익로5안길 24 not confirmed by the source | https://autoreserve.com/en/restaurants/8YtKjatNJNPmNcjScEL3 |
| HJ-004 | TOP SHOP BAR Hapjeong | nameKo = 탭샵바 합정점 |  | https://polle.com/place/2BYaUC |
| HJ-005 | Jangsalon reserve | — | NOT FOUND online — check it exists, or delete the row |  |
| HJ-007 | Nebbiolo Hapjeong | nameKo = 네비올로 |  | https://polle.com/place/2w2XJp |
| MW-002 | Frog Highball Bar | nameKo = 프로그 하이볼 바 |  | https://polle.com/place/1SNhGp |
| YN-004 | Wine&Pasta BLANCNOIR | nameKo = 블랑누아 |  | https://polle.com/place/5t21uF |
| HJ-009 | Ikki Seoul Hapjeong | nameKo = 이키 | address is 1F per sources, not B1 | https://polle.com/place/4RvU3c |
| HJ-010 | Hapjeong Gwangalli | addressKo = 서울 마포구 독막로3길 38 | source spelled Dongmak-ro; real road is 독막로3길 | https://polle.com/place/3f7Asb |
| HJ-013 | Bbaere Hapjeong | nameKo = 빼레<br>lat = 37.549162<br>lng = 126.918211 |  | https://polle.com/place/3Adcw7 |
| MW-005 | Commentary Sound | nameKo = 코멘터리사운드 | Korean spelling not seen in a Korean source | https://app.daytrip.io/daylog/6277c000d1c1a4365e6009a4 |
| MW-006 | Chaeg Bar | — | one review says open until 01:30; no full hours found | https://polle.com/place/4AM8pv |
| MW-007 | Clovelly Mangwon | nameKo = 클로벨리 | polle.com gives a different address: 서울 마포구 양화로12길 19 — check which is right | https://polle.com/place/5yUgVO |
| HJ-015 | Kitchen 485 Hapjeong | nameKo = 키친485 |  | https://polle.com/place/1yhdCy |
| HJ-016 | Hwaryu Hapjeong | — | NOT FOUND online — check it exists, or delete the row |  |
| YN-008 | Zesty Saloon | nameKo = 제스티살룬 연남점 | address 연희로 31 not confirmed; no full hours (last order 20:30) | https://world.nol.com/en/content/pois/529144d2-544e-4c86-8110-84ac512a0f45 |
| YN-011 | Cafe JAMJAM | nameKo = 잼잼 |  | https://polle.com/place/5hAxdF |
| YN-012 | Coffee Nap Roasters Yeonnam | nameKo = 커피냅로스터스 연남점 |  | https://angela-wijaya.squarespace.com/blog/tag/Coffee+Nap+Roasters |
| YN-013 | Grain | nameKo = 그레인 | may have MOVED to 서울 서대문구 연희로11가길 53 2층 (user comment on mapstr) | https://mapstr.com/place/ruhQNDdBDUg |
| HD-010 | Judy Mary Hongdae | nameKo = 주디마리 |  | https://polle.com/place/3bUhNV |
| HD-011 | Sanrio Lovers Club Hongdae | nameKo = 산리오 러버스 클럽 | may have been a pop-up that ended (creatrip lists 2023-04-27 to 2024-11-30) | https://www.ktriptips.com/eng/shopping/3395083 |
| YN-014 | Bärentreff | nameKo = 베렌트레프 |  | https://polle.com/place/2uqzmr |
| YN-015 | Acorn Caricature | nameKo = 에이콘 캐리커처 연남점 | Korean spelling not seen in a Korean source | https://www.ivisitkorea.com/yeonnam-dong-guide/ |
| SS-045 | Arc N Book Seongsu | — | NOT FOUND online — check it exists, or delete the row<br>no Arc N Book branch in Seongsu found |  |
| YN-016 | Gyeongui Line Forest Park (Yeonnam section) | addressKo = 서울 마포구 연남동<br>hours = Mon-Sun 00:00-24:00<br>lat = 37.562660<br>lng = 126.922611 | pin is suburb-level, move it to the door | https://mediahub.seoul.go.kr/archives/1001450 |
| MW-008 | Mangwon Market | addressKo = 서울 마포구 포은로6길 27<br>hours = Mon-Sun 10:00-20:00 | each shop has its own hours | https://mediahub.seoul.go.kr/archives/2010536 |
| MW-009 | Mangwon Hangang Park | addressKo = 서울 마포구 마포나루길 467<br>hours = Mon-Sun 00:00-24:00 | from general knowledge (Hangang Park official address); check | https://hangang.seoul.go.kr |
| HD-012 | Hongdae Walking Street | addressKo = 서울 마포구 어울마당로<br>hours = Mon-Sun 00:00-24:00 | street, open all day; from general knowledge; check |  |
| SC-003 | Yonsei University | addressKo = 서울 서대문구 연세로 50 | from general knowledge (official campus address); hours left empty | https://www.yonsei.ac.kr |
| SC-004 | Ewha Womans University | addressKo = 서울 서대문구 이화여대길 52 | from general knowledge (official campus address); hours left empty | https://www.ewha.ac.kr |
| SC-005 | Sogang University | addressKo = 서울 마포구 백범로 35<br>lat = 37.552091<br>lng = 126.940988 | from general knowledge (official campus address); hours left empty | https://www.sogang.ac.kr |
