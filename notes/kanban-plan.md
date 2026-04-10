# Kanban Project Plan

## Mục tiêu
Xây dựng một project Kanban có giao diện giống ảnh tham chiếu, với dữ liệu item được thêm, sửa, xóa trực tiếp trong một file JSON nằm trong thư mục `data` của project.

## Định hướng kỹ thuật
- Frontend: giao diện Kanban hiện đại, responsive, bám sát layout trong ảnh.
- Backend: API local để đọc/ghi dữ liệu JSON an toàn.
- Storage: dữ liệu nguồn nằm trong file JSON trong thư mục `data`.
- CRUD: thao tác thêm, sửa, xóa item sẽ cập nhật trực tiếp file JSON.

## Phase 1 - Chốt kiến trúc và cấu trúc project
- Chọn stack phù hợp cho frontend và backend.
- Tạo cấu trúc thư mục cho app, API, `data`, và assets.
- Thiết kế schema cho board, column, item, assignee, priority, status.
- Xác định quy tắc CRUD và validate dữ liệu.

## Phase 2 - Dựng giao diện nền
- Xây layout tổng thể gồm sidebar, header, tabs, và board nhiều cột.
- Làm các component cơ bản: sidebar, top bar, tab filter, column, card, badge, avatar.
- Tinh chỉnh màu sắc, spacing, typography, shadow, bo góc để giống ảnh.
- Đảm bảo responsive cho nhiều kích thước màn hình.

## Phase 3 - Kết nối dữ liệu từ JSON
- Tạo API đọc dữ liệu từ file JSON.
- Render toàn bộ board từ dữ liệu thật thay vì hardcode.
- Đồng bộ state frontend với dữ liệu từ server.
- Thêm loading, empty state, và error state.

## Phase 4 - CRUD item
- Làm form thêm task mới.
- Làm chức năng sửa task hiện có.
- Làm chức năng xóa task kèm xác nhận.
- Sau mỗi thao tác, API ghi lại file JSON và frontend refresh dữ liệu.
- Validate input để tránh ghi dữ liệu sai cấu trúc.

## Phase 5 - Trải nghiệm người dùng
- Thêm search và filter theo trạng thái hoặc ưu tiên.
- Cập nhật số lượng task trên từng cột.
- Nếu cần, thêm kéo thả item giữa các cột.
- Thêm toast hoặc thông báo khi thao tác thành công hoặc lỗi.

## Phase 6 - Hoàn thiện và bảo vệ dữ liệu
- Xử lý ghi file an toàn để tránh lỗi khi có nhiều thao tác liên tiếp.
- Thêm backup hoặc cơ chế khôi phục dữ liệu nếu cần.
- Tạo file seed JSON ban đầu.
- Viết test cho API và luồng ghi dữ liệu.
- Rà soát UI cuối cùng để khớp ảnh tham chiếu hơn.

## Gợi ý lộ trình ngắn
1. Dựng khung project và UI tĩnh.
2. Kết nối JSON và CRUD cơ bản.
3. Hoàn thiện filter, kéo thả, và polish giao diện.
