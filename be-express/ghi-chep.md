# ghi-chep - Express core (bài tối 25/11)

## Chuẩn bị
- Node >= 20.19, `npm install`, `.env` với `DB_NAME=express-khoi` (không commit).
- MongoDB: `npm run db` (mongod do mongodb-memory-server tải về).
- Lần chạy đầu `node kiem-tra.js`: PASS 9, FAIL 9 (đúng như đề). Sau 5 bug: PASS 18, FAIL 0.

## Bài 1 - Bảng dò bug

Cột "Em đoán" viết TRƯỚC khi tra doc hay hỏi ai.

| Bước FAIL | Em đoán | Dừng ở file:dòng | Sửa ở file:dòng | Cũ -> mới |
|---|---|---|---|---|
| 2 (`/products/count` ra 404 "Không có product này") | <!-- Khôi tự điền, viết theo suy nghĩ thật của mình --> | `controllers/product-controller.js` getById (câu 404 nằm ở đây) | `routes/product-routes.js:9` | `/count` nằm sau `/:id` -> đưa `/count` lên trước `/:id` |
| 7, 8, 12, 13, 14 (400 "Body phải là một object") | <!-- Khôi tự điền --> | controller, chỗ đọc `req.body` | `app.js:12` | `express.json()` đứng sau 3 router -> chuyển lên trước `app.use('/products', ...)` |
| 9 (400 nhưng body là HTML) | <!-- Khôi tự điền --> | `middlewares/error-handler.js` | `error-handler.js:5` | `errorHandler(err, req, res)` -> `errorHandler(err, req, res, next)`: Express chỉ coi là error middleware khi hàm có 4 tham số |
| 10 (401 nhưng Bút bi vẫn bị xoá) | <!-- Khôi tự điền --> | `controllers/product-controller.js` remove | `middlewares/require-token.js:6` | `res.status(401).json(...)` -> `return res.status(401).json(...)`: thiếu `return` nên `next()` vẫn chạy |
| 15 (`GET /orders/<id>` có token ra 404 "Không tìm thấy route") | <!-- Khôi tự điền --> | `middlewares/error-handler.js` notFound | `routes/order-routes.js:10` | `router.get('/orders/:id')` -> `router.get('/:id')`: router đã mount ở `/orders`, route cũ thực tế là `/orders/orders/:id` |

Kết quả sau khi sửa: `node kiem-tra.js` -> **PASS 18, FAIL 0**; `node so-sanh.js` -> **Giống 16, khác 0**. Mỗi bug 1 commit (`b9791e6`, `706152e`, `6b46dcb`, `c81d3cb`, `7e202a8`).

## Bài 2 - Kết quả (code đã làm, câu trả lời Khôi tự viết bên dưới)

`node kiem-tra-btvn.js` -> **PASS 9, FAIL 0**; `node kiem-tra.js` vẫn **PASS 18, FAIL 0**; `node so-sanh.js` vẫn **Giống 16, khác 0**.
Mỗi phần 1 commit: Morgan, Multer, express.static, CORS (xem `git log`).

Điều quan sát thật khi làm (đáng ghi vào câu trả lời):
- CORS: `origin: 'http://localhost:5173'` (chuỗi) làm bước 8 **FAIL**: `cors` gắn `Access-Control-Allow-Origin: http://localhost:5173` cho mọi request, kể cả từ `:4000`. Đổi sang mảng `['http://localhost:5173']` thì origin lạ không nhận header -> PASS.
- Multer: `requireToken` đặt **trước** `upload`, nên thiếu token thì 401 mà chưa ghi file nào. File chỉ được lưu sau khi qua token.
- Multer lưu file xong controller mới biết product có không -> `uploadImage` phải `fs.promises.unlink(req.file.path)` khi 404 (bước 6).
- Tên file lưu phải có đuôi (`.png`), nếu không `express.static` trả `application/octet-stream`.

## Bài 2 - Câu trả lời

### Morgan
- Format `dev` in ra những gì mà `logRequest` không in?
- Morgan in lúc request vừa tới hay lúc response đã gửi xong? Vì sao biết được status?

### Multer
- Body gửi file có phải JSON không? Vì sao `express.json()` không đọc được?
- Multer báo file quá lớn / sai loại bằng cách nào? Lỗi đó đi tới đâu trong server?
- Product không có thì file đã lưu xử lý thế nào?

### express.static
- Gắn ở `/uploads` thì `GET /uploads/a.png` tìm file nào trên đĩa?
- Content-Type trả về là gì, dựa vào đâu?

### CORS
- `kiem-tra.js` không bị chặn, vậy khi FE khác origin gọi sang thì ai chặn?
- Preflight `OPTIONS` là gì, khi nào trình duyệt gửi?
- `origin` dạng chuỗi và dạng mảng khác nhau thế nào khi origin không được phép?

## AI hỗ trợ chỗ nào
- Trợ lý AI dựng môi trường (copy zip, `npm install`, bật MongoDB), chạy script chấm. Khôi tự đoán và sửa từng bug.
