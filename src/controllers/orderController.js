const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const Product = require("../models/productModel");
const Errorhandler = require("../utils/errorhandler");
const Order = require("../models/orderModel");

//create new order
exports.newOrder = catchAsyncErrors(async (req, res, next) => {
  const {
    shippingInfo,
    orderItems,
    paymentInfo,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  const order = await Order.create({
    shippingInfo,
    orderItems,
    paymentInfo,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    paidAt: Date.now(),
    user: req.user._id,
  });

  res.status(200).json(order);
});

//get single order
exports.getSigleOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );

  if (!order) {
    return next(new Errorhandler("there is no order with this id", 401));
  }

  res.status(200).json(order);
});

exports.getSingleOrder = exports.getSigleOrder;

//get logged in user orders
exports.myOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id });

  res.status(200).json(orders);
});

//get all orders -- admin
exports.getAllOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find();

  let totalAmount = 0;

  orders.forEach((order) => {
    totalAmount += order.totalPrice;
  });

  res.status(200).json({ orders, totalAmount });
});

//update order status -- admin
exports.updateOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new Errorhandler("Order with this id does not exist", 401));
  }

  if (order.orderStatus === "Delivered") {
    return next(new Errorhandler("This order is already delivered", 400));
  }

  await Promise.all(
    order.orderItems.map((item) => updateStock(item.product, item.quantity))
  );

  order.orderStatus = req.body.status;

  if (req.body.status === "Delivered") {
    order.deliveredAt = Date.now();
  }

  await order.save();

  res.status(200).json(order);
});

async function updateStock(id, quantity) {
  const product = await Product.findById(id);

  if (!product) {
    throw new Error(`Product ${id} not found`);
  }

  if (product.stock < quantity) {
    throw new Error(`Insufficient stock for product ${id}`);
  }

  product.stock -= quantity;

  await product.save();
}

//delete order -- admin
exports.deleteOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new Errorhandler("Order with this id does not exist", 401));
  }

  await order.deleteOne();

  res.status(200).json(order);
});
