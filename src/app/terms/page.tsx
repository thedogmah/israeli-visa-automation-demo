'use client';

import { useState, useEffect } from 'react';

export default function TermsPage() {
  const [visaFee, setVisaFee] = useState(25.00);

  // Fetch current visa fee on component mount
  useEffect(() => {
    const fetchVisaFee = async () => {
      try {
        const response = await fetch('/api/settings/price');
        const data = await response.json();
        setVisaFee(data.visaFee || 25.00);
      } catch (error) {
        console.error('Failed to fetch visa fee:', error);
      }
    };
    fetchVisaFee();
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl bg-white rounded-lg shadow p-8">
        <div className="mb-6 text-right">
          <a href="/" className="text-blue-700 underline">&larr; Home</a>
        </div>
        <h1 className="text-3xl font-bold mb-6 text-blue-800">Terms of Service</h1>
        <p className="mb-4">Welcome to Israel B2 Visa Express. By using our website and services, you agree to the following terms. Please read them carefully.</p>
        <h2 className="text-xl font-semibold mt-6 mb-2">1. Service Overview</h2>
        <p className="mb-4">We provide a premium, third-party service to assist travelers in applying for the Israeli B2 visa. We are not affiliated with the Israeli government. Our service includes application review, guidance, payment handling, and status tracking.</p>
        <h2 className="text-xl font-semibold mt-6 mb-2">2. Payment & Fees</h2>
        <p className="mb-4">Our all-inclusive fee is £{visaFee.toFixed(2)}, which covers the official visa fee and our service charge. Payment is required before your application is processed. All payments are securely handled via Stripe.</p>
        <h2 className="text-xl font-semibold mt-6 mb-2">3. User Responsibilities</h2>
        <ul className="list-disc ml-6 mb-4">
          <li>Provide accurate and complete information in your application.</li>
          <li>Ensure your passport and travel documents are valid.</li>
          <li>Check your email regularly for status updates or requests for additional information.</li>
        </ul>
        <h2 className="text-xl font-semibold mt-6 mb-2">4. Refund Policy</h2>
        <p className="mb-4">Refunds are only available if your application has not yet been submitted to the official portal. Once submitted, the fee is non-refundable. If your visa is denied due to incorrect information provided by you, we cannot offer a refund.</p>
        <h2 className="text-xl font-semibold mt-6 mb-2">5. Legal Disclaimer</h2>
        <p className="mb-4">We do our best to ensure your application is processed quickly and accurately, but we cannot guarantee approval or specific processing times. Final decisions are made by the Israeli authorities. We are not liable for any travel disruptions or losses resulting from visa issues.</p>
        <h2 className="text-xl font-semibold mt-6 mb-2">6. Privacy & Data</h2>
        <p className="mb-4">Your data is handled securely and only used for the purpose of processing your visa application. See our <a href="/privacy" className="text-blue-700 underline">Privacy Policy</a> for details.</p>
        <h2 className="text-xl font-semibold mt-6 mb-2">7. Contact</h2>
        <p>If you have questions, contact us at <a href="mailto:support@yourdomain.com" className="text-blue-700 underline">support@yourdomain.com</a>.</p>
        <div className="mt-8 text-center">
          <a href="/" className="text-blue-700 underline">&larr; Back to Home</a>
        </div>
      </div>
    </div>
  );
}