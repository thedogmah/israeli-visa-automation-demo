'use client'

import MultiStepForm from '@/components/MultiStepForm';
import { VisaApplicationData } from '@/types/visa';
import { useState } from 'react';

export default function ApplyPage() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: VisaApplicationData) => {
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch('/api/visa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || 'Submission failed');
        return;
      }
      setSuccess(true);
    } catch (e) {
      setError('Submission failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">B2 Visa Application</h1>
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
          {success ? (
            <div className="flex flex-col items-center text-center py-8">
              <div className="text-5xl mb-4">🎉</div>
              <div className="text-2xl font-bold text-green-700 mb-2">Application Submitted Successfully!</div>
              <div className="text-lg text-gray-700 mb-4">Thank you for choosing Israel B2 Visa Express. We’ve received your application and will process it as quickly as possible. You’ll receive updates by email.</div>
              <a href="/" className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-blue-700 transition-colors">Return to Home Page</a>
              <a href="/tips" className="mt-4 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-green-700 transition-colors">Tips for Travel in Israel</a>
            </div>
          ) : (
            <MultiStepForm onSubmit={handleSubmit} />
          )}
          {error && <div className="text-red-600 text-center mt-4">{error}<br /><a href='/faq' className='text-blue-700 underline block mt-2'>Need help? See our FAQ</a></div>}
          {!success && <div className="text-center mt-4"><a href="/faq" className="text-blue-700 underline">Need help? See our FAQ</a></div>}
        </div>
      </div>
    </div>
  );
}
