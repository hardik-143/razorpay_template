# Razorpay Template - Quick Reference

## 📋 Files Included

```
razorpay_template/
├── README.md                    # Overview & quick start
├── SETUP.md                     # Detailed setup guide ⭐ START HERE
├── QUICK_REFERENCE.md           # This file
├── .env.example                 # Environment variables
├── lib/
│   └── razorpay.ts             # Service functions (reusable)
├── hooks/
│   └── useRazorpay.ts          # React hook (reusable)
├── api/
│   ├── orders/
│   │   └── route.ts            # Create order endpoint
│   └── payments/
│       └── verify/
│           └── route.ts        # Verify payment endpoint
└── models/
    └── Order.ts                # MongoDB Order schema
```

## 🚀 Quick Start (3 Steps)

### 1. Install Dependencies

```bash
npm install razorpay zod
```

### 2. Add Environment Variables

```env
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id
MONGODB_URI=your_db_uri
```

### 3. Copy Files & Customize

- Copy all files to your project
- Find all `🔧 CUSTOMIZE:` comments
- Replace with your actual implementation
- Replace all `❌ ADD YOUR DB CALL HERE` sections

## 🔧 What to Customize

### Environment (`lib/razorpay.ts`)

```typescript
// Change this import to match your env file
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from '@/your-env-file';
```

### Authentication (Both API routes)

```typescript
// 🔧 Replace with your actual auth
const user = await authenticateRequest(request);
```

### Database Calls (`api/orders/route.ts`)

```typescript
// 1️⃣ Connect to DB
await connectToDatabase();

// 2️⃣ Fetch products
const products = await Product.find({ _id: { $in: productIds } });

// 3️⃣ Create order
order = await Order.create({
  /* ... */
});
```

### Database Calls (`api/payments/verify/route.ts`)

```typescript
// 1️⃣ Find order
const order = await Order.findOne({ razorpayOrderId: body.razorpay_order_id });

// 2️⃣ Update order
order.status = 'placed';
await order.save();

// 3️⃣ Reduce stock
await Product.bulkWrite(/* ... */);
```

### React Hook (`hooks/useRazorpay.ts`)

```typescript
// Update company name
name: 'Your Company Name',

// Update brand color
theme: { color: '#your-color' }
```

## 📊 Payment Flow Overview

```
1. User clicks "Pay" → Calls useRazorpay.initiatePayment()
                ↓
2. API: POST /api/orders → Creates order & Razorpay Order
                ↓
3. Frontend: Opens Razorpay Checkout Modal
                ↓
4. User pays via Razorpay (UPI, Card, Wallet, etc.)
                ↓
5. API: POST /api/payments/verify → Verifies signature & Updates order
                ↓
6. Success/Error callback triggers
                ↓
7. Redirect or show confirmation
```

## 🔒 Security Checklist

- ✅ Never expose `RAZORPAY_KEY_SECRET` in frontend
- ✅ Always verify payment signature in backend
- ✅ Authenticate all API endpoints with JWT
- ✅ Only reduce stock AFTER signature verification
- ✅ Use HTTPS in production
- ✅ Use live keys only in production environment
- ✅ Validate all input with Zod
- ✅ Log all payment transactions

## 🧪 Testing

### Test Order Creation

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"items": [{"productId": "PRODUCT_ID", "quantity": 1}]}'
```

### Test Payment Verification

```bash
curl -X POST http://localhost:3000/api/payments/verify \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{
    "razorpay_order_id": "order_XXXXX",
    "razorpay_payment_id": "pay_XXXXX",
    "razorpay_signature": "signature_xxxxx"
  }'
```

### Test Cards (Razorpay Test Mode)

- **Card**: 4111 1111 1111 1111
- **Expiry**: Any future date
- **CVV**: Any 3 digits

## 📱 Frontend Usage Example

```typescript
'use client';

import useRazorpay from '@/hooks/useRazorpay';

export default function CheckoutPage() {
  const { initiatePayment, loading, error } = useRazorpay({
    onSuccess: (result) => {
      console.log('✅ Payment successful!', result.orderId);
      // Redirect to success page
    },
    onError: (error) => {
      console.error('❌ Payment failed:', error);
    },
    prefill: {
      name: 'John Doe',
      email: 'john@example.com',
      contact: '9876543210'
    }
  });

  const handlePayment = async () => {
    await initiatePayment({
      items: [{ productId: 'PRODUCT_ID', quantity: 1 }],
      shippingAddress: {
        line1: '123 Main St',
        city: 'Mumbai',
        state: 'MH',
        pincode: '400001'
      }
    });
  };

  return (
    <button onClick={handlePayment} disabled={loading}>
      {loading ? 'Processing...' : 'Pay Now'}
    </button>
  );
}
```

## 🐛 Troubleshooting

### "Missing Razorpay environment variables"

→ Add keys to `.env.local` and restart dev server

### "Cannot find module '@/lib/auth'"

→ Update import path to match your actual auth file location

### "Invalid payment signature"

→ Check `RAZORPAY_KEY_SECRET` is correct and matches the key in Razorpay dashboard

### "Order not found after payment"

→ Verify order was created successfully in database

### "Stock not reduced after payment"

→ Check order status is 'placed' and signature verification passed

## 📚 Documentation Links

- **Full Documentation**: See `RAZORPAY_DOCUMENTATION.md` in parent directory
- **Setup Guide**: Read `SETUP.md` for step-by-step instructions
- **Razorpay Docs**: https://razorpay.com/docs/
- **Next.js API Routes**: https://nextjs.org/docs/app/building-your-application/routing/route-handlers

## ✅ Implementation Checklist

- [ ] Copy all files to project
- [ ] Install dependencies: `npm install razorpay zod`
- [ ] Add environment variables to `.env.local`
- [ ] Update authentication logic
- [ ] Implement database connection
- [ ] Implement product fetch logic
- [ ] Implement order creation logic
- [ ] Implement order lookup logic
- [ ] Implement stock reduction logic
- [ ] Test with Razorpay test keys
- [ ] Update company name in hook
- [ ] Update brand color in hook
- [ ] Test complete payment flow
- [ ] Test with test cards
- [ ] Switch to live keys when ready
- [ ] Deploy to production

## 🎯 Next Steps

1. Read `SETUP.md` completely
2. Copy files to your project
3. Find all `🔧 CUSTOMIZE:` comments
4. Find all database call sections
5. Implement your DB logic
6. Test the payment flow
7. Deploy when ready

---

**Happy integrating! 🚀**
