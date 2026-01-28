/**
 * Order Creation API Endpoint Template
 *
 * Path: app/api/orders/route.ts
 *
 * SETUP:
 * 1. Update the import statements to match your project structure
 * 2. Replace database calls with your actual DB implementation
 * 3. Update authentication logic if needed
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRazorpayOrder } from '@/lib/razorpay';
import { z } from 'zod';

// ============================================
// CUSTOMIZE: Add your imports here
// ============================================
// import { authenticateRequest } from '@/lib/auth';
// import { connectToDatabase } from '@/lib/mongoose';
// import Order from '@/models/Order';
// import Product from '@/models/Product';

// ============================================
// VALIDATION SCHEMA
// ============================================

const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  shippingAddress: z
    .object({
      line1: z.string().min(1, 'Address line 1 is required'),
      line2: z.string().optional(),
      city: z.string().min(1, 'City is required'),
      state: z.string().min(1, 'State is required'),
      pincode: z.string().min(5, 'Valid pincode is required'),
    })
    .optional(),
  notes: z.record(z.string(), z.string()).optional(),
});

// ============================================
// POST HANDLER - Create Order
// ============================================

export const POST = async (request: NextRequest) => {
  try {
    // ============================================
    // STEP 1: Authenticate User
    // ============================================
    // 🔧 CUSTOMIZE: Replace with your actual auth logic
    // const user = await authenticateRequest(request);
    // if (!user) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const user = {
      _id: 'user_id_placeholder', // 🔧 CUSTOMIZE: Get actual user from auth
      email: 'user@example.com',
    };

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ============================================
    // STEP 2: Validate Request
    // ============================================
    const payload = await request.json();
    const body = createOrderSchema.parse(payload);
    console.log('✅ Payload validated:', body);

    // ============================================
    // STEP 3: Connect to Database
    // ============================================
    // 🔧 CUSTOMIZE: Add your database connection here
    // await connectToDatabase();
    console.log('✅ Database connected (placeholder)');

    // ============================================
    // STEP 4: Fetch and Validate Products
    // ============================================
    // 🔧 CUSTOMIZE: Replace with your actual product fetch logic
    // const products = await Product.find({ _id: { $in: productIds } }).lean();

    const products = []; // Placeholder
    console.log('📦 Products found:', products.length);

    // Example product validation
    if (products.length !== body.items.length) {
      return NextResponse.json(
        { error: 'One or more products not found' },
        { status: 400 }
      );
    }

    // ============================================
    // STEP 5: Validate Stock & Calculate Totals
    // ============================================
    let subtotal = 0;
    const orderItems = [];

    for (const item of body.items) {
      // 🔧 CUSTOMIZE: Implement your product lookup logic
      const product = null; // Replace with actual product lookup

      if (!product) {
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 400 }
        );
      }

      // 🔧 CUSTOMIZE: Check your stock/inventory logic
      // if (product.quantity < item.quantity) {
      //   return NextResponse.json(
      //     {
      //       error: `Insufficient stock for ${product.name}. Available: ${product.quantity}`,
      //     },
      //     { status: 400 }
      //   );
      // }

      const itemTotal = 100 * item.quantity; // 🔧 CUSTOMIZE: Use actual product price
      subtotal += itemTotal;

      orderItems.push({
        productId: item.productId,
        name: 'Product Name', // 🔧 CUSTOMIZE: Use product.name
        quantity: item.quantity,
        price: 100, // 🔧 CUSTOMIZE: Use product.price
      });
    }

    const tax = 0; // 🔧 CUSTOMIZE: Implement tax calculation if needed
    const total = subtotal + tax;
    console.log('💰 Totals calculated:', { subtotal, tax, total });

    // ============================================
    // STEP 6: Check for Existing Pending Orders
    // ============================================
    // 🔧 CUSTOMIZE: Add your order lookup logic
    // const existingOrder = await Order.findOne({
    //   userId: user._id,
    //   status: 'pending',
    // });

    let order: {
      _id: string;
      razorpayOrderId: string;
      total: number;
      currency: string;
      items: typeof orderItems;
      status: string;
    };
    const existingOrder = null; // Placeholder

    if (existingOrder) {
      // Reuse existing pending order
      console.log('♻️ Reusing existing pending order');

      // 🔧 CUSTOMIZE: Update your order model
      // existingOrder.items = orderItems;
      // existingOrder.subtotal = subtotal;
      // existingOrder.tax = tax;
      // existingOrder.total = total;
      // existingOrder.shippingAddress = body.shippingAddress;
      // await existingOrder.save();
      order = existingOrder;
    } else {
      // ============================================
      // STEP 7: Create Razorpay Order
      // ============================================
      console.log('🔄 Creating Razorpay order...');
      const razorpayOrder = await createRazorpayOrder({
        amount: Math.round(total * 100), // Convert to paise
        currency: 'INR',
        receipt: `order_${Date.now()}`,
        notes: {
          userId: user._id.toString(),
          customerEmail: user.email,
          ...body.notes,
        },
      });
      console.log('✅ Razorpay order created:', razorpayOrder.id);

      // ============================================
      // STEP 8: Create Order in Database
      // ============================================
      // 🔧 CUSTOMIZE: Replace with your order creation logic
      // order = await Order.create({
      //   userId: user._id,
      //   items: orderItems,
      //   subtotal,
      //   tax,
      //   total,
      //   currency: 'INR',
      //   status: 'pending',
      //   razorpayOrderId: razorpayOrder.id,
      //   shippingAddress: body.shippingAddress,
      //   notes: body.notes,
      // });

      order = {
        _id: 'order_id_placeholder',
        razorpayOrderId: razorpayOrder.id,
        total,
        currency: 'INR',
        items: orderItems,
        status: 'pending',
      };

      console.log('✅ Order created in database');
    }

    // ============================================
    // STEP 9: Return Response
    // ============================================
    return NextResponse.json(
      {
        success: true,
        order: {
          id: order._id,
          razorpayOrderId: order.razorpayOrderId,
          amount: order.total * 100, // Amount in paise
          currency: order.currency,
          total: order.total,
          items: order.items,
          status: order.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('❌ Create order error:', error);

    // Handle validation errors
    if (error instanceof z.ZodError) {
      const errorMessage = error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: `Validation error: ${errorMessage}` },
        { status: 422 }
      );
    }

    // Handle known errors
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { error: 'Failed to create order. Check server logs for details.' },
      { status: 500 }
    );
  }
};

// ============================================
// GET HANDLER - Health Check
// ============================================

export const GET = async (request: NextRequest) => {
  return NextResponse.json({
    message: 'Orders API is working',
    timestamp: new Date().toISOString(),
    env_check: {
      razorpay_key_id: !!process.env.RAZORPAY_KEY_ID,
      razorpay_key_secret: !!process.env.RAZORPAY_KEY_SECRET,
    },
  });
};
