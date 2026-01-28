/**
 * Order Model Template
 *
 * DATABASE: MongoDB with Mongoose
 *
 * SETUP:
 * 1. Copy this to your models directory
 * 2. Customize fields based on your requirements
 * 3. Update import paths if needed
 */

import {
  Schema,
  model,
  models,
  type Model,
  type Document,
  Types,
} from 'mongoose';

// ============================================
// ORDER STATUS CONSTANTS
// ============================================

export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  PLACED: 'placed',
  PROCESSING: 'processing your order',
  OUT_FOR_DELIVERY: 'out for delivery',
  DELIVERED: 'delivered',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface OrderItem {
  productId: Types.ObjectId;
  name: string;
  quantity: number;
  price: number; // price per unit
  // 🔧 CUSTOMIZE: Add more fields as needed
  // sku?: string;
  // description?: string;
}

export interface OrderDocument extends Document {
  // User Information
  userId: Types.ObjectId;

  // Order Items
  items: OrderItem[];

  // Financial Details
  subtotal: number; // Sum of item prices
  tax: number; // Tax amount
  total: number; // Total amount in rupees
  currency: string; // Always 'INR'

  // Status Tracking
  status: OrderStatus;

  // Razorpay Integration
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;

  // Timestamps
  paidAt?: Date;

  // Shipping Information
  shippingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };

  // Custom Data
  notes?: Record<string, string>;

  // Document Timestamps
  createdAt: Date;
  updatedAt: Date;

  // 🔧 CUSTOMIZE: Add more fields as needed
  // trackingNumber?: string;
  // estimatedDelivery?: Date;
  // cancelReason?: string;
  // refundAmount?: number;
}

// ============================================
// ORDER ITEM SCHEMA
// ============================================

const OrderItemSchema = new Schema<OrderItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    // 🔧 CUSTOMIZE: Add more fields as needed
    // sku: { type: String },
    // description: { type: String },
  },
  { _id: false } // Don't create separate _id for items
);

// ============================================
// ORDER SCHEMA
// ============================================

const OrderSchema = new Schema<OrderDocument>(
  {
    // User Reference
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Order Items
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: [
        (val: OrderItem[]) => val.length > 0,
        'Order must have at least one item',
      ],
    },

    // Financial Fields
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
    },

    // Status
    status: {
      type: String,
      required: true,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
      index: true,
    },

    // Razorpay Fields
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      sparse: true,
      index: true,
    },
    razorpaySignature: {
      type: String,
      sparse: true,
    },

    // Payment Timestamp
    paidAt: {
      type: Date,
      sparse: true,
    },

    // Shipping Address
    shippingAddress: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
    },

    // Custom Notes
    notes: {
      type: Map,
      of: String,
      sparse: true,
    },

    // 🔧 CUSTOMIZE: Add more fields as needed
    // trackingNumber: {
    //   type: String,
    //   sparse: true,
    // },
    // estimatedDelivery: {
    //   type: Date,
    //   sparse: true,
    // },
    // cancelReason: {
    //   type: String,
    //   sparse: true,
    // },
    // refundAmount: {
    //   type: Number,
    //   min: 0,
    // },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// ============================================
// INDEXES
// ============================================

// Index for user order queries
OrderSchema.index({ userId: 1, createdAt: -1 });

// Index for status filtering
OrderSchema.index({ status: 1 });

// Index for payment reconciliation
OrderSchema.index({ razorpayPaymentId: 1 });

// 🔧 CUSTOMIZE: Add more indexes based on your queries
// OrderSchema.index({ paidAt: 1 });
// OrderSchema.index({ userId: 1, status: 1 });

// ============================================
// MODEL EXPORT
// ============================================

export default models.Order || model<OrderDocument>('Order', OrderSchema);

// ============================================
// USAGE EXAMPLES
// ============================================

/*
// Create an order
const order = await Order.create({
  userId: new ObjectId('user_id'),
  items: [
    {
      productId: new ObjectId('product_id'),
      name: 'Product Name',
      quantity: 2,
      price: 500
    }
  ],
  subtotal: 1000,
  tax: 0,
  total: 1000,
  currency: 'INR',
  status: 'pending',
  razorpayOrderId: 'order_xxxxx',
  shippingAddress: {
    line1: '123 Main St',
    city: 'Mumbai',
    state: 'MH',
    pincode: '400001'
  }
});

// Update order after payment
const updatedOrder = await Order.findByIdAndUpdate(
  order._id,
  {
    razorpayPaymentId: 'pay_xxxxx',
    razorpaySignature: 'signature_xxxxx',
    status: 'placed',
    paidAt: new Date()
  },
  { new: true }
);

// Find user orders
const userOrders = await Order.find({ userId: user._id })
  .sort({ createdAt: -1 });

// Find pending orders
const pendingOrders = await Order.find({ status: 'pending' });

// Update product stock after payment
await Product.updateMany(
  { _id: { $in: productIds } },
  { $inc: { quantity: -requestedQuantity } }
);
*/
