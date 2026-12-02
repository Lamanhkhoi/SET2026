# products-api - Day 31: tách 5 tầng (Node thuần)

Cùng API CRUD products với Day 30, tách thành 5 tầng. Chủ đề dữ liệu: mô hình / thẻ bài sưu tầm
(`{ id, name, price, category }`). Commit tách tầng: `dda01a1`.

## Sơ đồ tầng

```
request
  -> src/server.js              tạo http server, bắt lỗi toàn cục
  -> src/router.js              (method + path) -> chuỗi middleware -> controller. KHÔNG xử lý dữ liệu
       -> middlewares/          log-request, require-token (401), parse-json-body (400) -> req.body
       -> controllers/          đọc req, validate, chọn status code, gọi repository. KHÔNG biết dữ liệu ở đâu
            -> repositories/    hợp đồng hàm thuần (findAll, create, ...). KHÔNG nhận req/res
                 -> data-sources/   file-data-source.js | mongo-data-source.js (chọn bằng DATA_SOURCE)
  <- error-handler.js           throw -> 500 JSON, 413 body quá lớn
```

Đổi nguồn dữ liệu (file <-> MongoDB) chỉ đổi biến `DATA_SOURCE`; router, controller, middleware không đổi.

## Chạy

```bash
npm install
copy .env.example .env        # DATA_SOURCE=file là chạy được ngay, không cần MongoDB
npm start                     # http://localhost:3000
npm test                      # 52 test x 2 target: baseline (1 file) và file (5 tầng)
```

MongoDB: đặt `DATA_SOURCE=mongo` + `MONGODB_URI`, `MONGODB_DB` trong `.env`, rồi `npm run seed`, `npm run test:mongo`.
**Không commit `.env`.**

## API và xác thực

| Method | Path | Token | Thành công |
|---|---|---|---|
| GET | `/products`, `/products?limit=N`, `/products/:id` | **không cần** (công khai) | 200 |
| POST | `/products` | cần | 201 |
| PUT / PATCH | `/products/:id` | cần | 200 |
| DELETE | `/products/:id` | cần | 204 |

Token: header `Authorization: Bearer demo-token` (đọc từ `AUTH_TOKEN`). Thiếu/sai token: 401.
Thứ tự kiểm tra route ghi: **401 -> 400 (JSON/body hỏng) -> 404 (id sai) -> 400 (field sai) -> 404 (không tồn tại)**.
Giả định và quyết định tự đặt: xem `ghi-chu-de.md`.

## Test

`test/contract.test.js` là bộ test hợp đồng 52 case, chạy giống hệt trên 3 target:
`baseline/server.js` (1 file), `src/` + file, `src/` + MongoDB.
Kết quả lần chạy gần nhất: `baseline` 52/52, `file` 52/52 (`node scripts/run-tests.js baseline file`).

## 3 mốc breakpoint khi 1 request `POST /products` đi qua

| # | Mốc | File:dòng | Xem biến |
|---|---|---|---|
| 1 | Router chạy middleware rồi gọi controller | `src/router.js:35` (`await middleware(req, res)`) | `route.middlewares`, `req.method`, `match[1]` |
| 2 | Controller nhận `req.body` đã parse | `src/controllers/product-controller.js:25` | `req.body` (do `parse-json-body.js:35` đặt) |
| 3 | Repository/data source cấp id và lưu | `src/data-sources/file-data-source.js:49` | `state.nextId`, `product` |

`src/repositories/product-repository.js` chỉ chuyển tiếp sang data source, không có `req/res`.

Bản 1 file để đối chiếu: `baseline/`. Bài Day 30 (bản đơn giản, không auth): `day30-crud/`.
