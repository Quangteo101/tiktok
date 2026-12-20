# LAST VIEWER STANDING — TikTok LIVE bridge

## Có gì trong gói này
- `public/index.html`: game 3D chạy trên Safari.
- `server.mjs`: máy chủ Node.js nhận comment/quà LIVE rồi đẩy sang game qua WebSocket.
- `package.json`: dependencies.

## Điều kiện
- Node.js 20+ trên máy chủ (không cần cài trên iPhone).
- TikTok LIVE đang công khai và tài khoản có thể xem LIVE.
- Kết nối TikTok dùng thư viện cộng đồng không chính thức `tiktok-live-connector`, không phải API chính thức của TikTok. Giao thức có thể đổi, giới hạn theo khu vực/tài khoản hoặc ngừng hoạt động.

## Chạy thử trên máy chủ Node
```bash
npm install
TIKTOK_USERNAME=ten_tiktok_cua_ban npm start
```
Mở URL máy chủ trên iPhone. Trang game kết nối WebSocket `/ws` tự động.
Trên dịch vụ hosting, đặt biến môi trường:
- `TIKTOK_USERNAME`: username TikTok, không có @.
- `CLIENT_KEY`: tùy chọn, khóa bảo vệ WebSocket. Nếu đặt khóa, cần cập nhật URL WebSocket trong `public/index.html` để truyền `?key=...`; mặc định để trống khi mới thử.

## Triển khai qua GitHub + Render (có thể làm bằng Safari)
1. Tạo GitHub repository mới, ví dụ `last-viewer-live-bridge`.
2. Upload toàn bộ nội dung thư mục này, giữ nguyên `public/index.html`, `server.mjs`, `package.json`.
3. Trên Render, tạo **New → Web Service**, kết nối repository GitHub.
4. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
5. Trong Environment, thêm `TIKTOK_USERNAME` bằng username tài khoản sẽ phát LIVE (không có @).
6. Deploy. Khi dịch vụ chạy, mở URL `https://...onrender.com` trên iPhone.
7. Mở TikTok LIVE trên cùng tài khoản. Máy chủ sẽ theo dõi LIVE công khai và gửi comment/quà về game.
8. Người xem bình luận `JOIN` để vào trận. Quà sẽ tạo hiệu ứng và điểm demo trong game.

## Lưu ý quan trọng
- Gói này chưa được kiểm thử với tài khoản TikTok của bạn hoặc trên dịch vụ hosting của bạn. Cần thử một LIVE riêng tư/ít người xem trước.
- Một số dịch vụ hosting miễn phí có thể ngủ khi không có truy cập, giới hạn thời gian chạy hoặc yêu cầu xác minh/thanh toán. Không đảm bảo chạy liên tục miễn phí.
- Avatar hiện là avatar chữ viết tắt tạo trong game; connector có thể cung cấp thông tin người dùng nhưng bản này chưa tải ảnh đại diện TikTok thật.
- Sự kiện quà tặng có thể phát nhiều lần trong chuỗi quà (streak). Bản mẫu hiện xử lý mỗi sự kiện nhận được; cần bổ sung khử trùng lặp/streak-end trước khi dùng thực tế.
- Không dùng để yêu cầu người xem gửi quà hoặc tham gia trò chơi có yếu tố cá cược. Không lưu dữ liệu cá nhân người xem.
- Không gửi mật khẩu TikTok, cookie hoặc session ID cho bất kỳ ai.
