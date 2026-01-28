# Razorpay Template - What's Included

## 📂 Complete File Structure

```
razorpay_template/
│
├── 📄 README.md
│   └── Overview and quick start guide
│
├── 📄 SETUP.md ⭐ START HERE
│   └── Step-by-step installation and customization guide
│
├── 📄 QUICK_REFERENCE.md
│   └── Quick lookup for implementation details
│
├── 📄 IMPLEMENTATION_CHECKLIST.md
│   └── Detailed checklist to track your progress
│
├── 📄 .env.example
│   └── Environment variables template
│
├── 📁 lib/
│   └── 📄 razorpay.ts
│       └── Razorpay service functions (reusable)
│           ├── createRazorpayOrder()
│           ├── verifyPaymentSignature()
│           ├── fetchPayment()
│           ├── fetchOrder()
│           ├── createRefund()
│           ├── rupeesToPaise()
│           └── paiseToRupees()
│
├── 📁 hooks/
│   └── 📄 useRazorpay.ts
│       └── React hook for payment handling (reusable)
│           ├── initiatePayment()
│           ├── loading state
│           ├── error state
│           └── Razorpay SDK script loader
│
├── 📁 api/
│   ├── 📁 orders/
│   │   └── 📄 route.ts
│   │       └── POST /api/orders endpoint
│   │           ├── Create Razorpay order
│   │           ├── Validate products & stock
│   │           ├── Create database record
│   │           └── Return order details
│   │
│   └── 📁 payments/
│       └── 📁 verify/
│           └── 📄 route.ts
│               └── POST /api/payments/verify endpoint
│                   ├── Verify payment signature
│                   ├── Update order status
│                   ├── Reduce product stock
│                   └── Return success/error
│
└── 📁 models/
    └── 📄 Order.ts
        └── MongoDB Order schema with all fields
            ├── User reference
            ├── Order items
            ├── Financial details
            ├── Razorpay integration
            ├── Shipping address
            ├── Status tracking
            └── Timestamps
```

## 📖 Documentation Files

### 1. **README.md** (2 min read)

**Purpose**: Quick overview and what's included
**Contains**:

- What's in the template
- Folder structure
- Next steps

### 2. **SETUP.md** (10 min read) ⭐ **START HERE**

**Purpose**: Complete setup guide
**Contains**:

- Prerequisites
- Dependency installation
- API key setup
- File-by-file customization guide
- Testing instructions
- Troubleshooting

### 3. **QUICK_REFERENCE.md** (5 min read)

**Purpose**: Quick lookup reference
**Contains**:

- File list
- 3-step quick start
- What to customize
- Payment flow overview
- Security checklist
- Testing commands
- Usage examples
- Troubleshooting table

### 4. **IMPLEMENTATION_CHECKLIST.md** (To use while implementing)

**Purpose**: Track your progress
**Contains**:

- Setup checklist
- File integration checklist
- Customization checklist (for each file)
- Testing checklist
- Database verification
- Production preparation
- Deployment checklist
- Troubleshooting reference

## 🔧 Core Code Files

### 1. **lib/razorpay.ts**

**Status**: ✅ Ready to use (no customization needed)
**Purpose**: Razorpay service functions
**Exports**:

- `razorpay` - Razorpay client instance
- `createRazorpayOrder()` - Create payment order
- `verifyPaymentSignature()` - Verify payment signature (SECURITY CRITICAL)
- `fetchPayment()` - Get payment details
- `fetchOrder()` - Get order details
- `createRefund()` - Process refund
- `rupeesToPaise()` - Convert rupees to paise
- `paiseToRupees()` - Convert paise to rupees

**Customization Needed**: ❌ Update env import path only

---

### 2. **hooks/useRazorpay.ts**

**Status**: ✅ Ready to use (minimal customization needed)
**Purpose**: React hook for payment handling
**Features**:

- Lazy loads Razorpay SDK
- Handles payment flow
- Returns loading and error states
- Supports success/error callbacks
- Pre-fills customer details

**Customization Needed**:

- ✅ Update company name
- ✅ Update brand color

---

### 3. **api/orders/route.ts**

**Status**: 🔧 Template (needs customization)
**Purpose**: Create order endpoint
**Steps**:

1. Authenticate user
2. Validate request
3. Connect to database
4. Fetch and validate products
5. Validate stock
6. Calculate totals
7. Check for existing orders
8. Create Razorpay order
9. Create database record
10. Return order details

**Customization Needed**:

- 🔧 Authentication logic
- 🔧 Database connection
- 🔧 Product fetch logic
- 🔧 Stock validation
- 🔧 Order creation

**Comments**: `🔧 CUSTOMIZE:` and database call sections marked

---

### 4. **api/payments/verify/route.ts**

**Status**: 🔧 Template (needs customization)
**Purpose**: Verify payment endpoint
**Steps**:

1. Authenticate user
2. Validate request
3. Connect to database
4. Find order
5. Check if already paid
6. Verify signature (SECURITY CRITICAL)
7. Update order status
8. Reduce product stock
9. Return success response

**Customization Needed**:

- 🔧 Authentication logic
- 🔧 Database connection
- 🔧 Order lookup
- 🔧 Order update
- 🔧 Stock reduction

**Comments**: `🔧 CUSTOMIZE:` and database call sections marked

---

### 5. **models/Order.ts**

**Status**: 📋 Reference (copy and adapt)
**Purpose**: MongoDB Order schema
**Fields**:

- User: `userId` (reference to User)
- Items: `items[]` with product details
- Financials: `subtotal`, `tax`, `total`, `currency`
- Status: `status` (pending, placed, processing, delivered, etc.)
- Razorpay: `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`
- Dates: `paidAt`, `createdAt`, `updatedAt`
- Shipping: `shippingAddress` (address details)
- Custom: `notes` (metadata)

**Customization Needed**:

- ✅ Copy to your project OR verify your existing model matches
- 🔧 Add any additional fields you need

---

### 6. **.env.example**

**Status**: 📋 Template (copy to .env.local)
**Contains**:

```env
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=...
MONGODB_URI=...
JWT_SECRET=...
NODE_ENV=...
```

**Customization Needed**:

- ✅ Copy to `.env.local`
- 🔧 Add your actual values
- 🔧 Add any other env vars your project needs

---

## 🎯 What Each File Does

| File                         | Purpose            | Customization               |
| ---------------------------- | ------------------ | --------------------------- |
| README.md                    | Overview           | Read only                   |
| SETUP.md                     | Installation guide | Read and follow             |
| QUICK_REFERENCE.md           | Quick lookup       | Reference while coding      |
| IMPLEMENTATION_CHECKLIST.md  | Progress tracking  | Use while implementing      |
| .env.example                 | Env template       | Copy and fill in values     |
| lib/razorpay.ts              | Service functions  | Update env import path only |
| hooks/useRazorpay.ts         | React hook         | Update company name & color |
| api/orders/route.ts          | Create order       | Replace all DB calls        |
| api/payments/verify/route.ts | Verify payment     | Replace all DB calls        |
| models/Order.ts              | Schema             | Copy to your project        |

## 🔄 Implementation Flow

```
1. Read README.md (2 min)
        ↓
2. Read SETUP.md carefully (10 min)
        ↓
3. Follow IMPLEMENTATION_CHECKLIST.md
        ├─→ Phase 1: Copy files
        ├─→ Phase 2: Update env import
        ├─→ Phase 3: Replace API keys
        ├─→ Phase 4-6: Customize each file
        ├─→ Phase 7-9: Test everything
        ├─→ Phase 10-12: Production
        ↓
4. Deploy! 🚀
```

## ✨ Key Features

✅ **Production-Ready**

- Proper error handling
- Input validation with Zod
- Security best practices
- Comprehensive logging
- Idempotent operations

✅ **Well-Documented**

- Inline comments for customization
- Usage examples
- Step-by-step guides
- Troubleshooting section
- Checklists

✅ **Easy to Customize**

- Clear `🔧 CUSTOMIZE:` markers
- Database-agnostic
- Auth-agnostic
- Works with any database

✅ **Complete Coverage**

- Frontend hook
- Backend API endpoints
- Database model
- Service functions
- Configuration

✅ **Security**

- HMAC signature verification
- JWT authentication
- Input validation
- Server-side secrets
- Idempotency checks

## 🚀 Getting Started

1. **Read** `SETUP.md` - Follow all steps
2. **Copy** files to your project
3. **Customize** following comments marked with `🔧`
4. **Test** using provided test commands
5. **Deploy** when ready

## 📞 Support

- Check `QUICK_REFERENCE.md` for common issues
- Review `SETUP.md` for detailed steps
- Refer to [Razorpay Docs](https://razorpay.com/docs/)
- Check inline comments in code files

---

**Happy integrating! 🎉**
