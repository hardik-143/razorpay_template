/**
 * Payment Verification API Endpoint Template
 *
 * Path: app/api/payments/verify/route.ts
 *
 * SETUP:
 * 1. Update the import statements to match your project structure
 * 2. Replace database calls with your actual DB implementation
 * 3. Update authentication logic if needed
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature } from '@/lib/razorpay';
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

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().min(1, 'Signature is required'),
});

// ============================================
// POST HANDLER - Verify Payment
// ============================================

export const POST = async (request: NextRequest) => {
  try {
    // ============================================
    // STEP 1: Authenticate User
    // ============================================
    // 🔧 CUSTOMIZE: Replace with your actual auth logic
    // const user = await authenticateRequest(request);

    const user = {
      _id: 'user_id_placeholder', // 🔧 CUSTOMIZE: Get actual user from auth
    };

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ============================================
    // STEP 2: Validate Request
    // ============================================
    const payload = await request.json();
    const body = verifySchema.parse(payload);
    console.log('✅ Verification payload validated');

    // ============================================
    // STEP 3: Connect to Database
    // ============================================
    // 🔧 CUSTOMIZE: Add your database connection here
    // await connectToDatabase();
    console.log('✅ Database connected (placeholder)');

    // ============================================
    // STEP 4: Find Order
    // ============================================
    // 🔧 CUSTOMIZE: Replace with your order fetch logic
    // const order = await Order.findOne({
    //   razorpayOrderId: body.razorpay_order_id,
    //   userId: user._id,
    // });

    const order: {
      _id: string;
      razorpayOrderId: string;
      total: number;
      currency: string;
      items: Array<{ productId: string; quantity: number }>;
      status: string;
    } = {
      _id: 'order_id_placeholder',
      razorpayOrderId: body.razorpay_order_id,
      total: 1000,
      currency: 'INR',
      items: [{ productId: 'product_id_placeholder', quantity: 1 }],
      status: 'pending',
    }; // 🔧 CUSTOMIZE: Implement actual fetch

    if (!order || order === null) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    console.log('📋 Order found:', order._id);

    // ============================================
    // STEP 5: Check if Already Paid (Idempotent)
    // ============================================
    if (order.status === 'paid' || order.status === 'placed') {
      console.log('⚠️ Order already paid');
      return NextResponse.json({
        success: true,
        message: 'Payment already verified',
        order: {
          id: order._id,
          status: order.status,
        },
      });
    }

    // ============================================
    // STEP 6: Verify Payment Signature
    // ============================================
    // 🔒 CRITICAL FOR SECURITY: Always verify signature
    console.log('🔒 Verifying payment signature...');
    const isValid = verifyPaymentSignature({
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    });

    if (!isValid) {
      console.error('❌ Invalid payment signature - Payment rejected');

      // 🔧 CUSTOMIZE: Update order status to failed
      // await Order.findByIdAndUpdate(order._id, {
      //   status: 'failed',
      // });

      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    console.log('✅ Payment signature verified');

    // ============================================
    // STEP 7: Update Order with Payment Details
    // ============================================
    // 🔧 CUSTOMIZE: Replace with your order update logic
    // order.razorpayPaymentId = body.razorpay_payment_id;
    // order.razorpaySignature = body.razorpay_signature;
    // order.status = 'placed';
    // order.paidAt = new Date();
    // await order.save();

    console.log('✅ Order status updated to "placed"');

    // ============================================
    // STEP 8: Update Product Stock
    // ============================================
    // 🔧 CUSTOMIZE: Replace with your inventory update logic
    // This is critical - only reduce stock after payment verification

    console.log('📦 Updating product inventory...');

    // Example bulk operation (for MongoDB/Mongoose):
    // const bulkOps = order.items.map((item) => ({
    //   updateOne: {
    //     filter: { _id: item.productId },
    //     update: { $inc: { quantity: -item.quantity } },
    //   },
    // }));
    // await Product.bulkWrite(bulkOps);

    console.log('✅ Product inventory updated');

    // ============================================
    // STEP 9: Return Success Response
    // ============================================
    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      order: {
        id: order._id,
        status: 'placed',
        paidAt: new Date(),
        total: order.total,
      },
    });
  } catch (error) {
    console.error('❌ Payment verification error:', error);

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
      { error: 'Failed to verify payment. Check server logs for details.' },
      { status: 500 }
    );
  }
};

// ============================================
// IMPORTANT NOTES
// ============================================

/*
SECURITY REMINDERS:

1. SIGNATURE VERIFICATION IS CRITICAL
   - Never skip signature verification
   - Always use RAZORPAY_KEY_SECRET from server-side only
   - Compare exact hex strings

2. DATABASE ATOMICITY
   - Only reduce stock AFTER signature verification
   - Use transactions if available for safety

3. IDEMPOTENCY
   - Check if order already paid to prevent duplicate processing
   - Safe to call multiple times

4. ERROR HANDLING
   - Log all payment failures
   - Mark failed payments in database
   - Never expose sensitive data in error messages

5. TESTING
   - Use Razorpay test keys during development
   - Switch to live keys only in production
   - Test failure scenarios
*/
