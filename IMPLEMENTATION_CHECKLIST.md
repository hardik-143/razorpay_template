# Implementation Checklist

Use this checklist to ensure you've completed all necessary steps to integrate Razorpay.

## 📦 Phase 1: Setup (Do this first)

- [ ] Copy `razorpay_template` folder to your project
- [ ] Read `README.md` for overview
- [ ] Read `SETUP.md` for detailed instructions
- [ ] Read `QUICK_REFERENCE.md` for quick lookup
- [ ] Copy `.env.example` to `.env.local`
- [ ] Add Razorpay API keys to `.env.local`
- [ ] Add database connection string to `.env.local`
- [ ] Run `npm install razorpay zod`

## 🔌 Phase 2: File Integration

### Copy Files to Your Project

- [ ] Copy `lib/razorpay.ts` → `your_project/lib/razorpay.ts`
- [ ] Copy `hooks/useRazorpay.ts` → `your_project/hooks/useRazorpay.ts`
- [ ] Copy `api/orders/route.ts` → `your_project/app/api/orders/route.ts`
- [ ] Copy `api/payments/verify/route.ts` → `your_project/app/api/payments/verify/route.ts`
- [ ] Copy `models/Order.ts` → `your_project/models/Order.ts`

## 🔧 Phase 3: Customization - lib/razorpay.ts

- [ ] Update Razorpay import path to match your env file:
  ```typescript
  import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from '@/your-env-path';
  ```

## 🔧 Phase 4: Customization - api/orders/route.ts

**Imports Section:**

- [ ] Update `authenticateRequest` import (your auth function)
- [ ] Update `connectToDatabase` import (your DB connection)
- [ ] Update `Order` import (your order model)
- [ ] Update `Product` import (your product model)

**Authentication:**

- [ ] Replace `authenticateRequest(request)` with your auth logic
- [ ] Ensure you extract the correct user ID and email

**Database Connection:**

- [ ] Implement database connection logic
- [ ] Handle connection errors

**Product Fetching:**

- [ ] Implement `Product.find()` or equivalent
- [ ] Ensure it returns the correct product fields (name, price, quantity)

**Stock Validation:**

- [ ] Implement stock check logic
- [ ] Return proper error if insufficient stock

**Order Creation:**

- [ ] Implement `Order.create()` or equivalent
- [ ] Ensure order is saved with correct structure
- [ ] Include `razorpayOrderId` in the database record

## 🔧 Phase 5: Customization - api/payments/verify/route.ts

**Imports Section:**

- [ ] Update `authenticateRequest` import (your auth function)
- [ ] Update `connectToDatabase` import (your DB connection)
- [ ] Update `Order` import (your order model)
- [ ] Update `Product` import (your product model)

**Authentication:**

- [ ] Replace `authenticateRequest(request)` with your auth logic

**Database Connection:**

- [ ] Implement database connection logic

**Order Lookup:**

- [ ] Implement `Order.findOne()` or equivalent
- [ ] Use both `razorpayOrderId` and `userId` for lookup

**Order Update:**

- [ ] Implement `Order.updateOne()` or equivalent
- [ ] Update status from "pending" to "placed"
- [ ] Record `razorpayPaymentId`, `razorpaySignature`, and `paidAt`

**Stock Reduction:**

- [ ] Implement bulk update for product stock
- [ ] Use `$inc` operator to reduce quantity
- [ ] Only do this AFTER signature verification

## 🔧 Phase 6: Customization - hooks/useRazorpay.ts

- [ ] Update company name:
  ```typescript
  name: 'Your Company Name';
  ```
- [ ] Update brand color:
  ```typescript
  theme: {
    color: '#your-brand-color';
  }
  ```
- [ ] Verify API endpoint paths match your project:
  - `/api/orders` (create order)
  - `/api/payments/verify` (verify payment)

## 🔧 Phase 7: Customization - models/Order.ts

- [ ] Copy entire file to your project OR verify your existing Order model matches
- [ ] Add any additional fields your business needs
- [ ] Ensure all indexes are set up
- [ ] Test model creation with sample data

## 🧪 Phase 8: Testing

### Pre-Testing Setup

- [ ] Ensure your database is running
- [ ] Verify environment variables are loaded
- [ ] Check all imports resolve correctly

### Test Order Creation

- [ ] Test creating an order via API:
  ```bash
  curl -X POST http://localhost:3000/api/orders \
    -H "Authorization: Bearer YOUR_JWT" \
    -H "Content-Type: application/json" \
    -d '{"items": [{"productId": "TEST_ID", "quantity": 1}]}'
  ```
- [ ] Verify order is created in database
- [ ] Verify Razorpay order ID is returned
- [ ] Verify status is "pending"

### Test GET Endpoint

- [ ] Test health check:
  ```bash
  curl http://localhost:3000/api/orders
  ```
- [ ] Verify environment variables are detected

### Test Payment Verification

- [ ] Get a valid `razorpay_order_id` from order creation
- [ ] Get signature from actual Razorpay payment (or use test data)
- [ ] Test verification API:
  ```bash
  curl -X POST http://localhost:3000/api/payments/verify \
    -H "Authorization: Bearer YOUR_JWT" \
    -H "Content-Type: application/json" \
    -d '{...}'
  ```
- [ ] Verify order status changed to "placed"
- [ ] Verify payment details are saved
- [ ] Verify product stock was reduced

### Test with Razorpay Checkout

- [ ] Implement payment button in your frontend using hook
- [ ] Test complete payment flow with test card:
  - Card: 4111 1111 1111 1111
  - Expiry: Any future date
  - CVV: Any 3 digits
- [ ] Verify payment success callback fires
- [ ] Verify order marked as paid in database
- [ ] Verify stock is reduced

### Test Error Scenarios

- [ ] Test with invalid product ID
- [ ] Test with insufficient stock
- [ ] Test with invalid JWT
- [ ] Test with invalid signature
- [ ] Test with non-existent order
- [ ] Test payment cancellation

## 🔄 Phase 9: Database Verification

- [ ] Connect to your MongoDB instance
- [ ] Verify `orders` collection exists
- [ ] Verify documents have correct structure:
  ```javascript
  {
    _id: ObjectId,
    userId: ObjectId,
    items: [...],
    subtotal: Number,
    tax: Number,
    total: Number,
    currency: "INR",
    status: "pending" | "placed",
    razorpayOrderId: String,
    razorpayPaymentId: String (if paid),
    razorpaySignature: String (if paid),
    paidAt: Date (if paid),
    shippingAddress: {...},
    notes: {...},
    createdAt: Date,
    updatedAt: Date
  }
  ```
- [ ] Verify indexes are created
- [ ] Verify data is being updated correctly

## 🚀 Phase 10: Production Preparation

- [ ] Switch Razorpay keys from Test to Live mode
- [ ] Update `.env.local` with live keys
- [ ] Test payment flow with live keys (small amount)
- [ ] Implement email notifications for orders
- [ ] Implement order tracking page
- [ ] Set up error monitoring/logging
- [ ] Implement webhook handling (optional)
- [ ] Set up database backups
- [ ] Document your customizations
- [ ] Create user guide for support team

## 📋 Phase 11: Deployment

- [ ] Add all environment variables to production
- [ ] Ensure database is accessible from production server
- [ ] Test all endpoints in staging environment
- [ ] Verify payment flow works end-to-end
- [ ] Set up monitoring and alerts
- [ ] Create runbook for common issues
- [ ] Deploy to production

## ✨ Phase 12: Post-Launch

- [ ] Monitor payment success rate
- [ ] Track failed payment reasons
- [ ] Gather user feedback on checkout experience
- [ ] Implement improvements based on feedback
- [ ] Set up analytics for payment metrics
- [ ] Plan for future enhancements (refunds, subscriptions, etc.)

---

## 🆘 Troubleshooting Reference

| Issue                | Solution                                    |
| -------------------- | ------------------------------------------- |
| Missing env vars     | Check `.env.local` and restart server       |
| Cannot find module   | Update import paths to match your structure |
| Order not created    | Check database connection and logs          |
| Payment not verified | Check `RAZORPAY_KEY_SECRET` and signature   |
| Stock not reduced    | Verify signature verification passed first  |
| API returns 401      | Check authentication logic and JWT token    |
| API returns 404      | Check order exists in database              |

---

## 📞 Getting Help

1. Check `QUICK_REFERENCE.md` for common issues
2. Review `SETUP.md` for detailed setup steps
3. Check server logs for error details
4. Refer to [Razorpay Docs](https://razorpay.com/docs/)
5. Check your database directly for data issues

---

**Keep this checklist handy and mark items as you complete them! ✅**
