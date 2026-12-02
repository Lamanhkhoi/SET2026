# Day 30 - CRUD products (Node thuần, 1 file)

API quản lý `products` bằng module `http` của Node, **không framework**, dữ liệu in-memory (tắt server là mất).
Toàn bộ code nằm trong `server.js`.

## Chạy

```bash
node server.js            # http://localhost:3000   (đổi cổng: PORT=3100 node server.js)
```

Không cần `npm install`, không cần token (Day 30 chưa có auth).

## API

| Method | Path | Thành công | Lỗi |
|---|---|---|---|
| GET | `/products` | 200 + mảng | |
| GET | `/products?limit=N` | 200, N phần tử đầu | 400 nếu `limit` không phải số nguyên >= 0 (`abc`, `-1`, `1.5`, lặp 2 lần) |
| GET | `/products/:id` | 200 | 404 nếu id sai định dạng hoặc không tồn tại |
| POST | `/products` | 201 + product có `id` mới | 400: JSON hỏng, body không phải object, `name`/`price` sai |
| PUT | `/products/:id` | 200, thay cả product | 400 / 404 |
| PATCH | `/products/:id` | 200, chỉ đổi field gửi lên | 400 / 404 |
| DELETE | `/products/:id` | 204 không body | 404 |
| (route khác) | | | 404 |

Quy tắc:
- Product = `{ id, name, price }`. `name`: chuỗi không rỗng. `price`: số hữu hạn >= 0.
- `id` do server cấp (số tăng dần, **xoá product cũng không cấp lại id**). Body có gửi `id` thì bị bỏ qua.
- Body tối đa 1MB, vượt quá trả 413.

## Kết quả test

Bộ chấm `kiem-tra-crud.js` của đề (20 bước): **PASS 20, FAIL 0**.

```bash
node server.js                                  # terminal 1
node kiem-tra-crud.js http://localhost:3000     # terminal 2
```

## 3 điểm đặt breakpoint (F10 qua dòng, F11 vào hàm)

| Mốc | File:dòng | Nhìn gì |
|---|---|---|
| Đọc body | `server.js:125` (`JSON.parse(await readBody(req))`) | chunk gom thành chuỗi JSON thô trước khi parse |
| Validate | `server.js:83` (`validate(body, ...)` trong POST) | `body` và mảng `errors` |
| Sinh id | `server.js:85` (`nextId++`) | `nextId` trước và sau khi tạo product |
