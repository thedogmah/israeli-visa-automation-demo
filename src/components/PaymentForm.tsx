import React, { useState, useEffect } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

interface PaymentFormProps {
  clientSecret: string;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

export default function PaymentForm({ clientSecret, onSuccess, onError }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [visaFee, setVisaFee] = useState(25.00);

  // Fetch current visa fee
  useEffect(() => {
    const fetchVisaFee = async () => {
      try {
        // Add cache-busting parameter to force fresh data
        const response = await fetch(`/api/settings/price?t=${Date.now()}`, {
          cache: 'no-cache',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });
        const data = await response.json();
        console.log('PaymentForm - Fetched visa fee:', data.visaFee); // Debug log
        setVisaFee(data.visaFee || 25.00);
      } catch (error) {
        console.error('Failed to fetch visa fee:', error);
      }
    };
    fetchVisaFee();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    const card = elements.getElement(CardElement);
    if (!card) {
      onError('Card element not found');
      setLoading(false);
      return;
    }
    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card },
    });
    setLoading(false);
    if (error) {
      onError(error.message || 'Payment failed');
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess();
    } else {
      onError('Payment not successful');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <CardElement className="p-3 border rounded" options={{ hidePostalCode: true }} />
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        disabled={loading || !stripe}
      >
        {loading ? 'Processing...' : `Pay £${visaFee.toFixed(2)}`}
      </button>
    </form>
  );
}