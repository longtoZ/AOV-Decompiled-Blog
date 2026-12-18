# Arena of Valor (Liên Quân Mobile) — Under the Hood

![Homepage](images/image.png)

> **Note:** This blog is strictly for educational and research purposes. Hacking, cheating, or bypassing game protections is strongly discouraged.

A bilingual (**English / Vietnamese**) interactive technical blog documenting how a 5v5 mobile MOBA works under the hood—from unpacking game binaries and decrypting assets to lockstep networking, battle simulation, anti-cheat protections, and live game-state observation.

## What's Inside

- **21 Bilingual Chapters (`EN` & `VI`):** Full English and Vietnamese editions covering:
  - **Introduction & Inside the App:** Unpacking `XAPK`, `Oodle`, `IL2CPP`, and `AssetBundle` structures, plus how game data tables and resources are organized and decoded.
  - **Networking:** 66 ms lockstep synchronization, UDP/TCP packet layers, frame-by-frame input handling, and deterministic replay playback.
  - **Battle Engine:** Navmesh pathfinding and wall-sliding, Fog of War visibility and ward mechanics, skill cooldowns, and hero stat scaling.
  - **Security & Anti-Cheat:** Binary protections, XOR/custom obfuscation, integrity checks, and resident memory scanning.
  - **Live Viewer & Case Studies:** Read-only `/proc/<pid>/mem` observation, a real match case study, toolkit and lab setup, a glossary of terms, and a five-week research journey.
- **Interactive Showcases & 3D Maps:**
  - **Map Evolution (1.0–5.0):** Timeline, side-by-side comparison slider, and interactive 3D 5v5 battlefield viewers across five game eras, complete with ward placement and tower/base overlays.
  - **Asset Gallery:** Extracted hero portraits, skin posters, and 5v5 icons.
  - **Interactive Demos:** Hands-on visualizations for lockstep ticks, navmesh movement, Fog of War, data decoding, skill cooldowns, stat scaling, and match scoreboards.

## Highlights

- **Bilingual Reading:** Switch seamlessly between English and Vietnamese across all chapters.
- **Visual & Hands-On:** Complex reverse-engineering and game-engine concepts are paired with interactive diagrams, live demos, and 3D map explorers.
- **Research-Driven:** Based on hands-on analysis of real game binaries, network captures, and match replays.

---

# Phần Tiếng Việt

> **Lưu ý:** Blog này chỉ phục vụ mục đích học tập và nghiên cứu. Mọi hành vi hack, gian lận hoặc vượt qua các lớp bảo vệ của trò chơi đều không được khuyến khích.

Một blog kỹ thuật tương tác song ngữ (**Anh / Việt**) ghi lại cách một game MOBA 5v5 trên di động vận hành bên dưới lớp vỏ—từ việc giải nén tệp nhị phân và giải mã tài nguyên cho đến mạng đồng bộ lockstep, mô phỏng trận đấu, các lớp bảo mật chống gian lận và quan sát trạng thái trận đấu trực tiếp.

## Nội dung chính

- **21 chương song ngữ (`EN` & `VI`):** Phiên bản tiếng Anh và tiếng Việt đầy đủ, bao gồm:
  - **Giới thiệu & Bên trong ứng dụng:** Giải nén `XAPK`, `Oodle`, `IL2CPP`, cấu trúc `AssetBundle`, cũng như cách các bảng dữ liệu và tài nguyên game được tổ chức và giải mã.
  - **Mạng & Đồng bộ:** Đồng bộ lockstep 66 ms, phân tầng gói tin UDP/TCP, xử lý đầu vào theo từng khung hình và phát lại replay tất định.
  - **Cơ chế trận đấu:** Tìm đường navmesh và trượt tường, tầm nhìn Fog of War và cơ chế cắm mắt, hồi chiêu kỹ năng và tăng tiến chỉ số tướng.
  - **Bảo mật & Chống gian lận:** Các lớp bảo vệ nhị phân, làm rối mã XOR/tùy chỉnh, kiểm tra toàn vẹn và quét bộ nhớ thường trú.
  - **Xem trực tiếp & Nghiên cứu thực tế:** Quan sát bộ nhớ chỉ đọc qua `/proc/<pid>/mem`, phân tích một trận đấu thực tế, thiết lập phòng lab và công cụ, bảng thuật ngữ và hành trình 5 tuần nghiên cứu.
- **Trưng bày tương tác & Bản đồ 3D:**
  - **Tiến hóa Bản đồ (1.0–5.0):** Dòng thời gian, thanh trượt so sánh trực tiếp và trình xem chiến trường 5v5 3D tương tác qua năm thời kỳ, kèm đặt mắt và lớp phủ trụ/nhà chính.
  - **Thư viện Tài nguyên:** Ảnh chân dung tướng, poster skin và biểu tượng 5v5 đã trích xuất.
  - **Bản demo tương tác:** Minh họa trực quan cho tick lockstep, di chuyển trên navmesh, Fog of War, giải mã dữ liệu, hồi chiêu, tăng tiến chỉ số và bảng điểm trận đấu.

## Điểm nổi bật

- **Đọc song ngữ:** Chuyển đổi mượt mà giữa tiếng Anh và tiếng Việt trên toàn bộ các chương.
- **Trực quan & Thực hành:** Các khái niệm dịch ngược và engine game phức tạp được minh họa bằng sơ đồ tương tác, bản demo trực tiếp và trình khám phá bản đồ 3D.
- **Dựa trên nghiên cứu thực tế:** Được đúc kết từ quá trình phân tích trực tiếp tệp nhị phân, gói tin mạng và replay trận đấu thực tế.
