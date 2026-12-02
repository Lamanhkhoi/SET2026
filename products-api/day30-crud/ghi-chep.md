# ghi-chep - Day 30 CRUD products

## Mỗi buổi làm gì

| Ngày | Việc |
|---|---|
| 25/11 | Viết bản 1 file `products-api/baseline/server.js` (có thêm `category` và token), kèm bộ test hợp đồng 52 case |
| 02/12 | Đóng gói nộp Day 30: tạo `day30-crud/server.js` đúng đề (chỉ `name` + `price`, không auth) để chạy bộ chấm `kiem-tra-crud.js` |

## Kết quả

- `node kiem-tra-crud.js http://localhost:3000` -> **PASS 20, FAIL 0** (ảnh: `anh/day30-pass-20.png`).
- Ảnh gọi tay từng route (curl/Postman): `anh/day30-*.png`.
- Ảnh breakpoint 3 mốc (đọc body, validate, sinh id): `anh/day30-bp-*.png` (vị trí dòng ở `README.md`).

## Chỗ phải sửa khi đóng gói (ghi lại cho trung thực)

- Bản `baseline/` **không chạy được với bộ chấm Day 30**: bộ chấm gửi POST không token (baseline trả 401) và chỉ gửi `{name, price}` (baseline bắt buộc `category`, trả 400).
  Hai thứ đó là phần mình tự thêm cho chủ đề sưu tầm, không phải đề Day 30. Nên Day 30 dùng file riêng `day30-crud/server.js`.

## Kẹt gì, sửa gì

<!-- Khôi tự điền: chỗ nào kẹt, đoán gì, sửa thế nào -->
-

## AI hỗ trợ chỗ nào

- Trợ lý AI (Hermes/Claude) viết `day30-crud/server.js`, `README.md` và khung file này ngày 02/12, chạy bộ chấm và ghi kết quả.
- Phần Khôi phải tự làm và tự giải thích được: đọc code, đặt 3 breakpoint, chụp ảnh, điền phần "Kẹt gì" ở trên.
