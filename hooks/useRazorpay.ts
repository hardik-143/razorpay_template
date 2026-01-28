/**
 * Razorpay Payment Hook Template
 *
 * SETUP: This hook is designed to work with your API endpoints
 * Make sure /api/orders and /api/payments/verify endpoints exist
 */

'use client';

import { useCallback, useState } from 'react';

// ============================================
// TYPE DEFINITIONS
// ============================================

interface OrderItem {
  productId: string;
  quantity: number;
}

interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

interface CreateOrderParams {
  items: OrderItem[];
  shippingAddress?: ShippingAddress;
  notes?: Record<string, string>;
}

interface PaymentResult {
  success: boolean;
  orderId?: string;
  paymentId?: string;
  error?: string;
}

interface UseRazorpayOptions {
  onSuccess?: (result: PaymentResult) => void;
  onError?: (error: string) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

// ============================================
// RAZORPAY SCRIPT LOADER
// ============================================

declare global {
  interface Window {
    Razorpay: any;
  }
}

// ============================================
// MAIN HOOK
// ============================================

export const useRazorpay = (options: UseRazorpayOptions = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load Razorpay SDK from CDN
   * Only loads once per session
   */
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        console.error('Failed to load Razorpay SDK');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  /**
   * Initiate payment process
   *
   * Steps:
   * 1. Load Razorpay SDK
   * 2. Create order via /api/orders
   * 3. Open Razorpay checkout modal
   * 4. Verify payment via /api/payments/verify
   * 5. Call success/error callbacks
   */
  const initiatePayment = useCallback(
    async (params: CreateOrderParams): Promise<PaymentResult> => {
      setLoading(true);
      setError(null);

      try {
        // ============================================
        // STEP 1: Load Razorpay SDK
        // ============================================
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          throw new Error('Failed to load Razorpay SDK');
        }

        // ============================================
        // STEP 2: Create Order via API
        // ============================================
        console.log('Creating order with items:', params.items);
        const orderRes = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });

        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          throw new Error(orderData.error || 'Failed to create order');
        }

        console.log('Order created:', orderData.order.id);

        // ============================================
        // STEP 3 & 4: Open Checkout & Verify Payment
        // ============================================
        return new Promise((resolve) => {
          const razorpayOptions = {
            // Razorpay checkout configuration
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            amount: orderData.order.amount,
            currency: orderData.order.currency,
            name: 'Your Company Name', // 🔧 CUSTOMIZE: Change to your company name
            description: 'Order Payment',
            order_id: orderData.order.razorpayOrderId,
            prefill: options.prefill || {},
            theme: {
              color: '#0f172a', // 🔧 CUSTOMIZE: Change to your brand color
            },

            // ============================================
            // Payment Success Handler
            // ============================================
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                console.log(
                  'Payment response received:',
                  response.razorpay_payment_id
                );

                // Verify payment signature
                const verifyRes = await fetch('/api/payments/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(response),
                });

                const verifyData = await verifyRes.json();
                if (!verifyRes.ok) {
                  throw new Error(
                    verifyData.error || 'Payment verification failed'
                  );
                }

                console.log('✅ Payment verified successfully');

                const result: PaymentResult = {
                  success: true,
                  orderId: verifyData.order.id,
                  paymentId: response.razorpay_payment_id,
                };

                setLoading(false);
                options.onSuccess?.(result);
                resolve(result);
              } catch (err) {
                const errorMsg =
                  err instanceof Error ? err.message : 'Verification failed';
                console.error('❌ Verification error:', errorMsg);
                setError(errorMsg);
                setLoading(false);
                options.onError?.(errorMsg);
                resolve({ success: false, error: errorMsg });
              }
            },

            // ============================================
            // Modal Close Handler (User Cancellation)
            // ============================================
            modal: {
              ondismiss: () => {
                console.log('User closed payment modal');
                setLoading(false);
                const result: PaymentResult = {
                  success: false,
                  error: 'Payment cancelled by user',
                };
                resolve(result);
              },
            },
          };

          // Initialize Razorpay checkout
          const razorpay = new window.Razorpay(razorpayOptions);

          // Handle payment failure
          razorpay.on(
            'payment.failed',
            (response: { error: { description: string } }) => {
              const errorMsg = response.error.description || 'Payment failed';
              console.error('❌ Payment failed:', errorMsg);
              setError(errorMsg);
              setLoading(false);
              options.onError?.(errorMsg);
              resolve({ success: false, error: errorMsg });
            }
          );

          // Open checkout modal
          razorpay.open();
        });
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Payment failed';
        console.error('❌ Payment initiation error:', errorMsg);
        setError(errorMsg);
        setLoading(false);
        options.onError?.(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [options]
  );

  return {
    initiatePayment,
    loading,
    error,
  };
};

export default useRazorpay;

// ============================================
// USAGE EXAMPLE
// ============================================
/*
'use client';

import useRazorpay from '@/hooks/useRazorpay';
import { useState } from 'react';

export default function CheckoutPage() {
  const [items, setItems] = useState([
    { productId: 'PRODUCT_ID', quantity: 1 }
  ]);

  const { initiatePayment, loading, error } = useRazorpay({
    onSuccess: (result) => {
      console.log('✅ Payment successful!', result);
      // Redirect to success page
      window.location.href = '/success';
    },
    onError: (error) => {
      console.error('❌ Payment failed:', error);
      // Show error to user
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
*/
