# Razorpay Payment Integration Template

This is a ready-to-use template for integrating Razorpay payment gateway into your Next.js application. Follow the setup guide to get started.

## Quick Start

1. **Copy this folder** to your Next.js project root
2. **Follow** [SETUP.md](./SETUP.md) for step-by-step installation
3. **Customize** files with your database and business logic
4. **Test** the payment flow with Razorpay test credentials

## What's Included

- ✅ Razorpay service utilities (`lib/razorpay.ts`)
- ✅ React hook for payment handling (`hooks/useRazorpay.ts`)
- ✅ API endpoints for orders and payments
- ✅ MongoDB models for orders
- ✅ Environment configuration template
- ✅ Security best practices
- ✅ Error handling patterns

## Folder Structure

```
razorpay_template/
├── README.md                 # This file
├── SETUP.md                  # Detailed setup guide
├── .env.example              # Environment variables template
├── lib/
│   └── razorpay.ts           # Razorpay service functions
├── hooks/
│   └── useRazorpay.ts        # React payment hook
├── api/
│   ├── orders/
│   │   └── route.ts          # Create order endpoint
│   └── payments/
│       └── verify/
│           └── route.ts      # Verify payment endpoint
└── models/
    └── Order.ts              # MongoDB Order schema
```

## Next Steps

1. Read [SETUP.md](./SETUP.md) for detailed setup instructions
2. Copy files to your project
3. Install dependencies: `npm install razorpay zod`
4. Add environment variables to `.env.local`
5. Customize database calls and business logic
6. Test with Razorpay test credentials

## Support

For more details, refer to:

- [Razorpay Documentation](https://razorpay.com/docs/)
- [Full documentation](../RAZORPAY_DOCUMENTATION.md)
