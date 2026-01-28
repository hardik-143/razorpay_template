# Razorpay Integration Setup Guide

## Step 1: Prerequisites

Before you start, make sure you have:

- Node.js 16+ installed
- A Next.js project (App Router)
- MongoDB set up (or any database)
- Razorpay account with API keys

## Step 2: Install Dependencies

```bash
npm install razorpay zod
```

## Step 3: Get Razorpay API Keys

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Navigate to Settings → API Keys
3. Copy your **Key ID** and **Key Secret**
4. For testing, use **Test Mode** keys first

## Step 4: Set Environment Variables

Create or update your `.env.local` file:

```env
# Razorpay Keys
RAZORPAY_KEY_ID=your_test_key_id_here
RAZORPAY_KEY_SECRET=your_test_key_secret_here
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_test_key_id_here

# Database (customize based on your setup)
MONGODB_URI=your_mongodb_connection_string
```

## Step 5: Copy Files to Your Project

Copy the following files from this template to your project:

### Service Layer

```
razorpay_template/lib/razorpay.ts → your_project/lib/razorpay.ts
```

### React Hook

```
razorpay_template/hooks/useRazorpay.ts → your_project/hooks/useRazorpay.ts
```

### API Routes

```
razorpay_template/api/orders/route.ts → your_project/app/api/orders/route.ts
razorpay_template/api/payments/verify/route.ts → your_project/app/api/payments/verify/route.ts
```

### Database Model

```
razorpay_template/models/Order.ts → your_project/models/Order.ts
```

## Step 6: Customize Files for Your Project

### 6.1 Update Authentication (`lib/razorpay.ts`)

```typescript
// Change this line to use your actual env config file
// FROM:
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from '@/app/env';

// TO: Your actual env import
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from '@/your-env-file';
```

### 6.2 Update Database Calls in `api/orders/route.ts`

Find and customize these sections:

**Update imports:**

```typescript
// ADD YOUR IMPORTS HERE
// import connectToDatabase from '@/lib/your-db-connection';
// import Order from '@/models/Order';
// import Product from '@/models/Product';
// import { authenticateRequest } from '@/lib/your-auth';
```

**Update database connection:**

```typescript
// ADD YOUR DB CONNECTION CALL HERE
// Example: await connectToDatabase();
// Or if using Mongoose: await mongoose.connect(process.env.MONGODB_URI);
```

**Update user authentication:**

```typescript
// ADD YOUR AUTH LOGIC HERE
// Example: const user = await getSessionUser(request);
// Replace authenticateRequest with your auth function
```

**Update product fetch:**

```typescript
// ADD YOUR PRODUCT FETCH LOGIC HERE
// Example: const products = await db.products.find({ _id: { $in: productIds } });
```

**Update order creation:**

```typescript
// ADD YOUR ORDER CREATION LOGIC HERE
// Example: const order = await db.orders.create({ ... });
// Or if using Mongoose: const order = await Order.create({ ... });
```

### 6.3 Update Database Calls in `api/payments/verify/route.ts`

**Update imports and authentication:**

```typescript
// ADD YOUR IMPORTS HERE
// import { authenticateRequest } from '@/lib/your-auth';
// import Order from '@/models/Order';
// import Product from '@/models/Product';
```

**Update database calls:**

```typescript
// ADD YOUR DB CONNECTION HERE
// Update these:
// - const order = await Order.findOne({ ... });
// - await Order.findByIdAndUpdate(...);
// - await Product.bulkWrite(...);
```

### 6.4 Update Mongoose Connection (if using Mongoose)

In `api/orders/route.ts` and `api/payments/verify/route.ts`:

```typescript
// Replace connectToDatabase() with your actual connection logic
// Option 1: If using mongoose directly
import mongoose from 'mongoose';

export const connectToDatabase = async () => {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(process.env.MONGODB_URI!);
};

// Option 2: If you have a custom connection function
import { connectToDatabase } from '@/lib/mongoose';
```

### 6.5 Create Your Product Model (if needed)

Example Product model for reference:

```typescript
// models/Product.ts
import { Schema, model, models } from 'mongoose';

const ProductSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  // ADD YOUR FIELDS HERE
  createdAt: { type: Date, default: Date.now },
});

export default models.Product || model('Product', ProductSchema);
```

## Step 7: Test the Integration

### Test Order Creation

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "productId": "YOUR_PRODUCT_ID",
        "quantity": 1
      }
    ]
  }'
```

### Test Payment Verification

```bash
curl -X POST http://localhost:3000/api/payments/verify \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "razorpay_order_id": "order_XXXXX",
    "razorpay_payment_id": "pay_XXXXX",
    "razorpay_signature": "signature_hash_xxxxx"
  }'
```

## Step 8: Use the Hook in Your Components

```typescript
'use client';

import useRazorpay from '@/hooks/useRazorpay';
import { useState } from 'react';

export default function CheckoutPage() {
  const [items, setItems] = useState([
    { productId: 'PRODUCT_ID', quantity: 1 }
  ]);

  const { initiatePayment, loading, error } = useRazorpay({
    onSuccess: (result) => {
      console.log('Payment successful!', result);
      // Redirect to success page or show confirmation
    },
    onError: (error) => {
      console.error('Payment failed:', error);
    },
    prefill: {
      name: 'John Doe',
      email: 'john@example.com',
      contact: '9876543210'
    }
  });

  const handlePayment = async () => {
    await initiatePayment({
      items: items,
      shippingAddress: {
        line1: '123 Main St',
        city: 'Mumbai',
        state: 'MH',
        pincode: '400001'
      }
    });
  };

  return (
    <div>
      <button
        onClick={handlePayment}
        disabled={loading}
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
```

## Step 9: Switch to Live Keys (Production)

Once testing is complete:

1. Go to Razorpay Dashboard
2. Switch to **Live Mode**
3. Copy your **Live Key ID** and **Live Key Secret**
4. Update `.env.local` with production keys
5. Test thoroughly before deploying

## Troubleshooting

### Issue: "Missing Razorpay environment variables"

**Solution:** Check your `.env.local` file has the correct keys

```bash
# Verify in terminal
echo $RAZORPAY_KEY_ID
```

### Issue: "Cannot find module '@/lib/auth'"

**Solution:** Update the import path to match your project structure

```typescript
// Change this to your actual auth location
import { authenticateRequest } from '@/lib/your-actual-auth-file';
```

### Issue: "Order model not found"

**Solution:** Make sure you've copied and customized the Order model for your database

### Issue: "Invalid payment signature"

**Solution:** Ensure `RAZORPAY_KEY_SECRET` is correct and hasn't been exposed

## Next Steps

1. ✅ Complete the setup steps above
2. ✅ Customize files for your project
3. ✅ Test with Razorpay test credentials
4. ✅ Implement order tracking UI
5. ✅ Add email notifications for successful payments
6. ✅ Set up refund handling
7. ✅ Switch to live keys and deploy

## Additional Resources

- [Full Documentation](../RAZORPAY_DOCUMENTATION.md)
- [Razorpay API Docs](https://razorpay.com/docs/api/)
- [Razorpay Orders API](https://razorpay.com/docs/api/orders/)
- [Razorpay Security](https://razorpay.com/docs/security/)

---

**Need help?** Check the full documentation or Razorpay's official docs!
