# TechGear

Ứng dụng cửa hàng phụ kiện công nghệ được xây dựng bằng Next.js, React và PostgreSQL.

## Chạy dự án

### 1. Cài đặt

```bash
npm install
```

### 2. Cấu hình môi trường

Tạo file `.env.local` ở thư mục gốc và khai báo:

```env
DATABASE_URL=postgresql://user:password@host:5432/database
BETTER_AUTH_SECRET=replace-with-a-random-secret-at-least-32-characters
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
```

Tạo OAuth client dạng **Web application** trong Google Cloud Console và thêm
`http://localhost:3000/api/auth/callback/google` vào Authorized redirect URIs.
Khi deploy, cập nhật `BETTER_AUTH_URL` và URI callback sang domain production.

### 3. Khởi động

```bash
npm run dev
```

Mở `http://localhost:3000`.

## Cấu trúc đơn giản

- `src/app`: các trang và route của Next.js.
- `src/features`: code theo từng chức năng như product, cart, order và auth.
- `src/components/ui`: các component giao diện dùng lại.
- `src/db`: kết nối PostgreSQL và schema Drizzle.
- `src/lib`: các helper dùng chung.

Server Components lấy dữ liệu; Client Components xử lý tương tác như giỏ hàng và form. Sản phẩm, đơn hàng và giỏ hàng (kể cả khách chưa đăng nhập) được lưu trong PostgreSQL.

Checkout hỗ trợ COD và chuyển khoản VietQR. Mã QR được tạo offline và điền sẵn tài khoản, số tiền, mã đơn; thanh toán chuyển khoản cần quản trị viên đối soát thủ công.

## Lệnh thường dùng

```bash
npm run dev       # Chạy môi trường phát triển
npm run lint      # Kiểm tra ESLint
npm run build     # Build bản production
npm run db:push   # Đồng bộ schema database
npm run db:studio # Mở Drizzle Studio
```

### Tạo tài khoản quản trị

Trong PowerShell, đặt email và mật khẩu (tối thiểu 8 ký tự), sau đó chạy seed:

```powershell
$env:ADMIN_EMAIL = "admin@example.test"
$env:ADMIN_PASSWORD = "<mat-khau-cua-ban>"
npm run db:seed-admin
```

Tài khoản được tạo qua Better Auth và sau đó cấp role `admin` trong database.
