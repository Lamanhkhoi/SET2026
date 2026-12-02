'use strict';
// Day 30 - CRUD products bằng Node thuần, 1 file, dữ liệu in-memory (mất khi tắt server).
// Chạy: node server.js   (PORT mặc định 3000)
const http = require('http');

const MAX_BODY = 1024 * 1024; // 1MB

let products = [
  { id: 1, name: 'Bút bi', price: 5000 },
  { id: 2, name: 'Vở kẻ ngang', price: 12000 },
  { id: 3, name: 'Bìa hồ sơ', price: 8000 },
];
let nextId = 4; // chỉ tăng, xoá product cũng không cấp lại id

function sendJson(res, status, body) {
  if (status === 204) {
    res.writeHead(204);
    return res.end();
  }
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

// Body là stream: gom từng chunk rồi mới JSON.parse được
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('Body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// "12" -> 12; "abc", "0", "-1", "1.5", "01" -> null
const parseId = (s) => (/^[1-9]\d*$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : null);

function validate(body, { partial }) {
  const errors = [];
  const hasName = 'name' in body;
  const hasPrice = 'price' in body;
  if (!partial || hasName) {
    if (typeof body.name !== 'string' || body.name.trim() === '') errors.push('name: chuỗi không rỗng');
  }
  if (!partial || hasPrice) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      errors.push('price: số >= 0');
    }
  }
  return errors;
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.split('/').filter(Boolean); // '/products/5' -> ['products', '5']
  if (parts[0] !== 'products' || parts.length > 2) return sendJson(res, 404, { error: 'Not found' });

  // ---- /products ----
  if (parts.length === 1) {
    if (req.method === 'GET') {
      const limits = url.searchParams.getAll('limit');
      if (limits.length === 0) return sendJson(res, 200, products);
      if (limits.length > 1 || !/^\d+$/.test(limits[0])) {
        return sendJson(res, 400, { error: 'limit phải là số nguyên >= 0' });
      }
      return sendJson(res, 200, products.slice(0, Number(limits[0])));
    }
    if (req.method === 'POST') {
      const body = await readJsonObject(req, res);
      if (!body) return;
      const errors = validate(body, { partial: false });
      if (errors.length) return sendJson(res, 400, { error: 'Dữ liệu không hợp lệ', details: errors });
      const product = { id: nextId++, name: body.name.trim(), price: body.price };
      products.push(product);
      return sendJson(res, 201, product);
    }
    return sendJson(res, 404, { error: 'Not found' });
  }

  // ---- /products/:id ----
  const id = parseId(parts[1]);
  if (id === null) return sendJson(res, 404, { error: 'Product not found' });
  const index = products.findIndex((p) => p.id === id);

  if (req.method === 'GET') {
    return index === -1 ? sendJson(res, 404, { error: 'Product not found' }) : sendJson(res, 200, products[index]);
  }
  if (req.method === 'DELETE') {
    if (index === -1) return sendJson(res, 404, { error: 'Product not found' });
    products.splice(index, 1);
    return sendJson(res, 204);
  }
  if (req.method === 'PUT' || req.method === 'PATCH') {
    const body = await readJsonObject(req, res);
    if (!body) return;
    const errors = validate(body, { partial: req.method === 'PATCH' });
    if (errors.length) return sendJson(res, 400, { error: 'Dữ liệu không hợp lệ', details: errors });
    if (index === -1) return sendJson(res, 404, { error: 'Product not found' });
    // Chỉ lấy name/price: body có gửi id thì bỏ qua, id do server cấp
    const changes = {};
    if ('name' in body) changes.name = body.name.trim();
    if ('price' in body) changes.price = body.price;
    products[index] = { ...(req.method === 'PUT' ? {} : products[index]), ...changes, id };
    return sendJson(res, 200, products[index]);
  }
  return sendJson(res, 404, { error: 'Not found' });
}

// Đọc + parse body; trả về object, hoặc đã gửi 400 và trả undefined
async function readJsonObject(req, res) {
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch (err) {
    if (err.status) throw err; // 413 để catch ngoài xử lý
    sendJson(res, 400, { error: 'JSON không hợp lệ' });
    return undefined;
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, { error: 'Body phải là JSON object' });
    return undefined;
  }
  return body;
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    if (res.headersSent) return res.destroy();
    sendJson(res, err.status || 500, { error: err.status ? err.message : 'Internal Server Error' });
  });
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, () => console.log(`Day 30 CRUD products: http://localhost:${port}`));
