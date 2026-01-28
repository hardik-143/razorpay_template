/**
 * Razorpay Service Utilities Template
 *
 * SETUP: Update the import path to match your environment config file
 */

import Razorpay from 'razorpay';
import crypto from 'crypto';

// ============================================
// CUSTOMIZE THIS SECTION
// ============================================
// Replace with your actual env import
// import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from "@/app/env";

// Alternative: Get from process.env directly
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  console.error('❌ Missing Razorpay environment variables');
  console.error('Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local');
}

// ============================================
// INITIALIZE RAZORPAY
// ============================================

export const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID!,
  key_secret: RAZORPAY_KEY_SECRET!,
});

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface CreateOrderOptions {
  amount: number; // Amount in smallest currency unit (paise for INR)
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  notes: Record<string, string>;
  created_at: number;
}

// ============================================
// RAZORPAY SERVICE FUNCTIONS
// ============================================

/**
 * Create a Razorpay order for payment processing
 *
 * @param options Order options with amount in paise
 * @returns Razorpay order object
 *
 * @example
 * const order = await createRazorpayOrder({
 *   amount: 50000, // ₹500 in paise
 *   currency: 'INR',
 *   receipt: `receipt_${Date.now()}`,
 *   notes: { userId: 'user123', email: 'user@example.com' }
 * });
 */
export const createRazorpayOrder = async (
  options: CreateOrderOptions
): Promise<RazorpayOrder> => {
  const { amount, currency = 'INR', receipt, notes = {} } = options;

  try {
    const order = await razorpay.orders.create({
      amount, // amount in paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      notes,
    });

    return order as RazorpayOrder;
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    throw error;
  }
};

/**
 * Verify Razorpay payment signature
 *
 * CRITICAL FOR SECURITY: This prevents payment tampering
 *
 * @param params Order ID, Payment ID, and signature from Razorpay
 * @returns true if signature is valid, false otherwise
 *
 * @example
 * const isValid = verifyPaymentSignature({
 *   orderId: razorpay_order_id,
 *   paymentId: razorpay_payment_id,
 *   signature: razorpay_signature
 * });
 */
export const verifyPaymentSignature = (params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean => {
  const { orderId, paymentId, signature } = params;

  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex');

  const isValid = expectedSignature === signature;

  if (!isValid) {
    console.warn('⚠️ Invalid payment signature detected');
  }

  return isValid;
};

/**
 * Fetch payment details from Razorpay
 *
 * Used for payment reconciliation and status checks
 *
 * @param paymentId Razorpay payment ID
 * @returns Payment details object
 */
export const fetchPayment = async (paymentId: string) => {
  try {
    return await razorpay.payments.fetch(paymentId);
  } catch (error) {
    console.error('Error fetching payment:', error);
    throw error;
  }
};

/**
 * Fetch order details from Razorpay
 *
 * Used for order status checks and reconciliation
 *
 * @param orderId Razorpay order ID
 * @returns Order details object
 */
export const fetchOrder = async (orderId: string) => {
  try {
    return await razorpay.orders.fetch(orderId);
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

/**
 * Initiate a refund for a payment
 *
 * @param paymentId Razorpay payment ID
 * @param amount Optional: amount in paise (full refund if not provided)
 * @param notes Optional: custom notes for the refund
 * @returns Refund details object
 */
export const createRefund = async (
  paymentId: string,
  amount?: number,
  notes?: Record<string, string>
) => {
  try {
    return await razorpay.payments.refund(paymentId, {
      amount, // If not provided, full refund
      notes,
    });
  } catch (error) {
    console.error('Error creating refund:', error);
    throw error;
  }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Convert rupees to paise
 * Razorpay expects amounts in paise (smallest currency unit)
 */
export const rupeesToPaise = (rupees: number): number => {
  return Math.round(rupees * 100);
};

/**
 * Convert paise to rupees
 */
export const paiseToRupees = (paise: number): number => {
  return paise / 100;
};
