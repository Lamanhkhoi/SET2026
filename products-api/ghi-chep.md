# ghi-chep - Day 31 tách 5 tầng

## Mỗi buổi làm gì

| Ngày | Việc | Commit |
|---|---|---|
| 25/11 | Bản baseline 1 file + bộ test hợp đồng 52 case | `88e80bd` |
| 25/11 | Tách 5 tầng: router / middleware / controller / repository / data-source | `dda01a1` |
| 25/11 | Thêm data source MongoDB (đổi bằng `DATA_SOURCE`), test chạy trên cả 3 target | `4eebb92` |
| 02/12 | Viết `README.md` (sơ đồ tầng, auth, 3 mốc breakpoint) và file ghi chép này | |

## Kết quả

- `node scripts/run-tests.js baseline file` -> **52/52 pass cho cả 2 target** (ảnh: `anh/day31-test-52.png`).
- Ảnh 3 breakpoint khi POST đi qua router -> controller -> data source: `anh/day31-bp-*.png` (vị trí dòng ở `README.md`).

## Quyết định thiết kế (hỏi vấn đáp có thể bị hỏi)

- Auth chỉ áp cho route ghi (POST/PUT/PATCH/DELETE), GET công khai.
- Repository chỉ nhận/trả object thuần, không biết `req/res`. Đổi file <-> Mongo chỉ đổi `DATA_SOURCE`.
- Thứ tự kiểm tra: 401 -> 400 (JSON hỏng) -> 404 (id sai) -> 400 (field sai) -> 404 (không tồn tại). Lý do và các giả định khác: `ghi-chu-de.md`.

## Kẹt gì, sửa gì

<!-- Khôi tự điền -->
-

## AI hỗ trợ chỗ nào

- Trợ lý AI viết `README.md` và khung file này (02/12), chạy lại test và đối chiếu số dòng breakpoint với code.
- Phần Khôi phải tự làm và tự giải thích được: đặt breakpoint, chụp ảnh, điền phần "Kẹt gì".
