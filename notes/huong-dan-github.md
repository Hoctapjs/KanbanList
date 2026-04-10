# Hướng Dẫn Các Lệnh Đẩy Project Lên GitHub

Tài liệu này ghi lại các lệnh cụ thể để đẩy project Kanban hiện tại lên GitHub.

## 1. Kiểm tra trạng thái project

```bash
git status
```

Lệnh này cho biết file nào đã thay đổi, file nào chưa được theo dõi, và bạn đang ở branch nào.

## 2. Khởi tạo git nếu project chưa có repo

```bash
git init
```

Chỉ chạy khi thư mục project chưa phải là một git repository.

## 3. Thiết lập branch chính là main

```bash
git branch -M main
```

Lệnh này đổi tên branch hiện tại thành `main`.

## 4. Kiểm tra hoặc thêm remote GitHub

Nếu chưa có remote:

```bash
git remote add origin https://github.com/<username>/<repository>.git
```

Nếu đã có remote và muốn đổi URL:

```bash
git remote set-url origin https://github.com/<username>/<repository>.git
```

Kiểm tra lại remote:

```bash
git remote -v
```

## 5. Thêm file vào staging

```bash
git add .
```

Lệnh này đưa toàn bộ file đã thay đổi vào staging area.

Nếu muốn thêm từng file riêng lẻ:

```bash
git add src/app/globals.css
```

```bash
git add src/components/kanban-dashboard.tsx
```

```bash
git add data/kanban.json
```

## 6. Tạo commit

```bash
git commit -m "Initial Odoo dev kanban implementation"
```

Bạn có thể đổi message thành nội dung phù hợp hơn với lần đẩy hiện tại.

## 7. Đẩy lên GitHub lần đầu

```bash
git push -u origin main
```

Lệnh này đẩy branch `main` lên GitHub và đặt upstream cho các lần push sau.

## 8. Các lần cập nhật sau này

Khi có thay đổi mới, dùng chuỗi lệnh sau:

```bash
git status
```

```bash
git add .
```

```bash
git commit -m "Describe your change"
```

```bash
git push
```

## 9. Kiểm tra lịch sử commit

```bash
git log --oneline --decorate --graph --all
```

Lệnh này giúp xem lịch sử commit gọn hơn.

## 10. Kiểm tra lại trước khi push

Nên chạy trước khi commit hoặc push:

```bash
npm test
```

```bash
npm run build
```

## Gợi ý thứ tự chạy nhanh

```bash
git status
git add .
git commit -m "Initial Odoo dev kanban implementation"
git push -u origin main
```

## Ghi chú
- Nếu repo GitHub đã tạo sẵn, chỉ cần thay URL trong lệnh `git remote add origin`.
- Nếu project đã có remote, dùng `git remote set-url origin ...` thay vì thêm mới.
- Nếu chưa muốn đẩy file nào đó, hãy thêm nó vào `.gitignore` trước khi `git add .`.
