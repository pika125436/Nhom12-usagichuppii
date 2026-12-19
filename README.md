# Shop Đồng Hồ – Ứng dụng bán đồng hồ

Đồ án xây dựng ứng dụng bán đồng hồ trên điện thoại bằng React Native (Expo) kết hợp máy chủ Node.js/Express và MongoDB. Người dùng có thể xem đồng hồ, tìm kiếm, lọc theo danh mục, thêm vào giỏ hàng, đặt hàng theo tồn kho thực tế, xem lịch sử mua hàng và đánh giá sản phẩm; quản trị viên (Admin) quản lý danh sách đồng hồ (thêm, sửa, xóa, cập nhật giá và tồn kho) và kiểm duyệt bình luận.

**Người thực hiện:** *Nguyễn Văn Nghĩa, Huỳnh Tấn Trung, Nguyễn Hữu Đức*

## Công nghệ sử dụng

* **Giao diện:** React Native (Expo, Expo Router)
* **Máy chủ:** Node.js, Express
* **Cơ sở dữ liệu:** MongoDB Atlas (Mongoose)
* **Xác thực:** Token (SHA-256) lưu trong MongoDB, mật khẩu mã hóa bằng `crypto.pbkdf2Sync`

## Chức năng chính

### Khách hàng

* Xem danh sách đồng hồ có phân trang, tìm kiếm theo từ khóa và lọc theo danh mục (Đồng Hồ Nam, Đồng Hồ Nữ, Bộ Đồng Hồ & Đồng Hồ Cặp, Đồng Hồ Trẻ Em, Phụ Kiện Đồng Hồ, Khác)
* Xem chi tiết sản phẩm, số lượng tồn kho thực tế (tự động cập nhật khi quay lại màn hình chính và báo `Hết hàng` khi tồn kho về 0)
* Quản lý giỏ hàng (thêm, xóa, tăng/giảm hoặc nhập số lượng trực tiếp) và đặt hàng (tự động kiểm tra và trừ tồn kho bằng `$gte` & `$inc` trên MongoDB)
* Đăng ký, đăng nhập, cập nhật thông tin cá nhân, đổi ảnh đại diện
* Xem lịch sử đơn hàng đã mua (`/orders`)
* Gửi, sửa và xóa đánh giá/bình luận theo từng sản phẩm

### Admin

* Thêm, sửa, xóa sản phẩm đồng hồ (hỗ trợ tải ảnh lên thư mục `uploads/`)
* Cập nhật giá tiền (`price`) và số lượng tồn kho (`stock`) cho từng sản phẩm
* Quản lý sản phẩm thông qua middleware xác thực quyền `admin`

## Cấu trúc thư mục

```text
backend/   # Máy chủ Node.js + Express (server.js, models/User.js, models/Review.js, uploads/)
myapp/     # Ứng dụng Expo (src/app/(tabs)/index.jsx, cart.jsx, orders.jsx, WatchCard.jsx, data.js)
```
Hướng dẫn chạy
1. Máy chủTạo file backend/.env:Đoạn mãMONGODB_URI=chuoi_ket_noi_mongodb_atlas
ADMIN_EMAILS=nghia@gmail.com
Cài thư viện và khởi chạy:Bashcd backend
npm install
node server.js
Máy chủ chạy tại cổng 3000 (0.0.0.0) và tự động tạo thư mục uploads/ để lưu ảnh nếu chưa có.2. Ứng dụngCập nhật địa chỉ IP máy đang chạy backend trong các file gọi API (ví dụ http://192.168.1.10:3000 hoặc http://192.168.1.15:3000), sau đó chạy:Bashcd myapp
npm install
npx expo start
Mở ứng dụng bằng Expo Go trên điện thoại (đảm bảo điện thoại và máy tính dùng chung một mạng Wi-Fi).
Tài khoản Admin
Tài khoản đăng ký trực tiếp trên ứng dụng mặc định có quyền khách hàng (customer). Để cấp quyền admin:
Thêm email vào biến môi trường ADMIN_EMAILS trong backend/.env (mặc định là nghia@gmail.com).
Đăng ký hoặc đăng nhập lại bằng email đó, hệ thống sẽ tự động gán role: 'admin'.
## API chính
### Sản phẩm (Đồng hồ)
* `GET /api/watches` — Lấy danh sách đồng hồ
* `POST /api/watches` — Thêm đồng hồ mới (Admin, có upload ảnh)
* `PATCH /api/watches/:id` — Cập nhật thông tin, giá và tồn kho (Admin)
* `DELETE /api/watches/:id` — Xóa đồng hồ (Admin)
### Đơn hàng
* `POST /api/orders` — Tạo đơn hàng mới và trừ tồn kho
* `GET /api/orders/my-orders` — Lấy lịch sử đơn hàng của tài khoản đang đăng nhập
### Đánh giá & Bình luận
* `GET /api/reviews/flower/:flowerId` — Lấy danh sách đánh giá theo sản phẩm
* `POST /api/reviews` — Gửi đánh giá mới
* `PATCH /api/reviews/:id` — Sửa đánh giá của chính mình
* `DELETE /api/reviews/:id` — Xóa đánh giá của chính mình
### Tài khoản
* `POST /api/auth/register` — Đăng ký tài khoản
* `POST /api/auth/login` — Đăng nhập
* `GET /api/auth/me` — Xem thông tin tài khoản hiện tại
* `PATCH /api/auth/me` — Cập nhật thông tin tài khoản
* `PATCH /api/auth/me/avatar` — Cập nhật ảnh đại diện
* Giới hạn hiện tại
Chưa tích hợp cổng thanh toán trực tuyến.
Lịch sử đơn hàng chỉ tải khi người dùng đã đăng nhập.
Giỏ hàng hiện lưu ở phía ứng dụng (chưa đồng bộ giỏ hàng tạm lên cơ sở dữ liệu theo tài khoản).
Các sản phẩm mẫu trong data.js chưa có trên MongoDB sẽ không bị trừ tồn kho khi đặt hàng.
