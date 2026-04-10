# Hướng Dẫn Khởi Chạy Project Kanban

Tài liệu này hướng dẫn cách cài đặt và chạy project Kanban trong workspace hiện tại.

## Yêu cầu trước khi chạy
- Cài đặt Node.js phiên bản LTS.
- Mở terminal tại thư mục gốc của project: `D:\Project_Personal\Kanban`.

## Cài đặt thư viện
Chạy lệnh sau để cài các dependency cần thiết:

```bash
npm install
```

## Chạy project ở chế độ phát triển
Khởi động ứng dụng local bằng lệnh:

```bash
npm run dev
```

Sau khi chạy xong, mở trình duyệt và truy cập địa chỉ mà Next.js hiển thị, thường là:

```bash
http://localhost:3000
```

## Chạy kiểm thử
Để chạy bộ test cho logic ghi JSON và API CRUD, dùng:

```bash
npm test
```

## Build production
Nếu muốn kiểm tra bản build production, chạy:

```bash
npm run build
```

## Chạy bản build production
Sau khi build xong, dùng lệnh sau để chạy bản production local:

```bash
npm start
```

## Làm mới dữ liệu mẫu
Project có file dữ liệu seed riêng để reset lại trạng thái ban đầu. Dùng một trong hai lệnh sau:

```bash
npm run seed:data
```

```bash
npm run reset:data
```

Hai lệnh này sẽ đồng bộ lại dữ liệu trong file `data/kanban.json` từ seed gốc.

## Ghi chú quan trọng
- Dữ liệu Kanban được lưu trực tiếp trong `data/kanban.json`.
- Các thao tác thêm, sửa, xóa sẽ cập nhật vào file JSON này.
- Hệ thống có thêm backup gần nhất tại `data/kanban.backup.json` để giảm rủi ro mất dữ liệu.

## Luồng chạy nhanh
Nếu muốn chạy nhanh từ đầu đến cuối, dùng thứ tự sau:

```bash
npm install
npm run dev
```

Sau đó mở trình duyệt ở `http://localhost:3000`.
