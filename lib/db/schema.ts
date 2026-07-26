import mongoose, { Schema } from 'mongoose';

// Ensure we don't compile models multiple times in Next.js development
const getModel = (name: string, schema: Schema) => {
  return mongoose.models[name] || mongoose.model(name, schema);
};

export const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, default: 'cashier' }, // 'admin' | 'manager' | 'director' | 'cashier'
  employeeId: { type: String, unique: true, sparse: true },
});
export const User = getModel('User', userSchema);

export const posConfigSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true },
});
export const PosConfig = getModel('PosConfig', posConfigSchema);

export const categorySchema = new Schema({
  name: { type: String, required: true },
});
export const Category = getModel('Category', categorySchema);

export const productSchema = new Schema({
  name: { type: String, required: true },
  price: { type: String, required: true },
  smallPrice: { type: String },
  mediumPrice: { type: String },
  largePrice: { type: String },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  imageUrl: { type: String },
  isAvailable: { type: Boolean, required: true, default: true },
});
export const Product = getModel('Product', productSchema);

export const customerSchema = new Schema({
  name: { type: String },
  phone: { type: String, required: true, unique: true },
  email: { type: String, unique: true, sparse: true },
}, { timestamps: true });
export const Customer = getModel('Customer', customerSchema);

export const orderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  size: { type: String },
  quantity: { type: Number, required: true },
  price: { type: String, required: true },
});

export const orderSchema = new Schema({
  orderNumber: { type: String },
  subtotal: { type: String },
  taxAmount: { type: String },
  serviceCharge: { type: String },
  discount: { type: String },
  totalAmount: { type: String, required: true },
  status: { type: String, required: true, default: 'completed' }, // completed, unpaid, refunded
  orderType: { type: String, default: 'Takeaway' }, // DineIn, Takeaway, Online
  paymentMethod: { type: String }, // Cash, Card, QR, etc.
  refundAmount: { type: String },
  refundMethod: { type: String },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
  cashierName: { type: String },
  items: [orderItemSchema]
}, { timestamps: true });
export const Order = getModel('Order', orderSchema);

export const cashDropSchema = new Schema({
  amount: { type: String, required: true },
  reason: { type: String, required: true },
}, { timestamps: true });
export const CashDrop = getModel('CashDrop', cashDropSchema);
