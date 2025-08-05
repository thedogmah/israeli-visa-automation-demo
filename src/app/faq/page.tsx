export default function FAQPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl bg-white rounded-lg shadow p-8">
        <div className="mb-6 flex flex-wrap justify-between items-center">
          <a href="/" className="text-blue-700 underline">&larr; Home</a>
          <a href="/tips" className="text-green-700 underline">Tips for Travel</a>
          <a href="mailto:support@yourdomain.com" className="text-gray-700 underline">Contact Support</a>
        </div>
        <h1 className="text-3xl font-bold mb-6 text-blue-800">Frequently Asked Questions</h1>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Who can use this service?</h2>
          <p>Anyone who needs a B2 visa to visit Israel and wants a fast, premium, third-party application experience. We are not affiliated with the Israeli government, but we help you navigate the process and handle the paperwork for you.</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">How do I know if I need a B2 visa or ETA-IL?</h2>
          <p>If you are from a visa-exempt country, you may only need an ETA-IL. If not, you need a B2 visa. See our eligibility section or <a href="/apply" className="text-blue-700 underline">start your application</a> and we’ll guide you.</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">What documents do I need?</h2>
          <p>You’ll need a valid passport, travel dates, contact info, and a payment method. Some applicants may need proof of funds, insurance, or other documents. We’ll let you know if anything extra is required.</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">How long does it take?</h2>
          <p>Most applications are processed within a few days, but we recommend applying at least 72 hours before your trip. We’ll keep you updated by email.</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Can I correct a mistake after submitting?</h2>
          <p>If you notice a mistake, contact us immediately. If your application hasn’t been submitted to the official portal yet, we can help you correct it. Otherwise, you may need to submit a new application.</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Is my payment refundable?</h2>
          <p>Refunds are only possible if your application hasn’t been submitted to the official portal. Once submitted, the fee is non-refundable.</p>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">How do I contact support?</h2>
          <p>Email us at <a href="mailto:support@yourdomain.com" className="text-blue-700 underline">support@yourdomain.com</a> and we’ll respond as quickly as possible.</p>
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-2">Are you the official Israeli government?</h2>
          <p>No, we are a private, third-party service. We help you apply for your visa and handle the process for you, but we are not affiliated with the Israeli government.</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-6">
          <a href="/" className="text-blue-700 underline">&larr; Back to Home</a>
          <a href="/tips" className="text-green-700 underline">Tips for Travel</a>
          <a href="mailto:support@yourdomain.com" className="text-gray-700 underline">Contact Support</a>
        </div>
      </div>
    </div>
  );
}