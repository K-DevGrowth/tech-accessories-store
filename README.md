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
```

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

Server Components lấy dữ liệu; Client Components xử lý tương tác như giỏ hàng và form. Dữ liệu giỏ hàng và đơn hàng mẫu được lưu trong `localStorage` của trình duyệt.

## Lệnh thường dùng

```bash
npm run dev       # Chạy môi trường phát triển
npm run lint      # Kiểm tra ESLint
npm run build     # Build bản production
npm run db:push   # Đồng bộ schema database
npm run db:studio # Mở Drizzle Studio
```
