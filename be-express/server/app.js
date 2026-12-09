const path = require('path');
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const { notFound, errorHandler } = require('./middlewares/error-handler');
const productRoutes = require('./routes/product-routes');
const orderRoutes = require('./routes/order-routes');
const reportRoutes = require('./routes/report-routes');

const app = express();

app.use(morgan('dev'));

// Chỉ FE ở localhost:5173 được gọi API. origin dạng MẢNG: chỉ origin nằm trong mảng mới nhận header Access-Control-Allow-Origin.
// (Dạng chuỗi thì cors gắn header 5173 cho mọi request, kể cả từ origin lạ.)
// Đặt TRƯỚC router để mọi route (kể cả 404, preflight OPTIONS) đều đi qua cors.
app.use(cors({
  origin: ['http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
}));

app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // GET /uploads/a.png -> server/uploads/a.png, không cần token
app.use(express.json());

app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
