'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import MultiStepForm from '@/components/MultiStepForm';
import { VisaApplicationData } from '@/types/visa';

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [sharePhone, setSharePhone] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [showVolunteer, setShowVolunteer] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [visaFee, setVisaFee] = useState(25.00);

  // Fetch current visa fee on component mount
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
        console.log('Fetched visa fee:', data.visaFee); // Debug log
        setVisaFee(data.visaFee || 25.00);
      } catch (error) {
        console.error('Failed to fetch visa fee:', error);
        // Keep default fee on error
      }
    };
    fetchVisaFee();
  }, []);

  const handleFormSubmit = async (data: VisaApplicationData) => {
    setFormError(null);
    setFormSuccess(false);
    try {
      const res = await fetch('/api/visa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        setFormError(err.error || 'Submission failed');
        return;
      }
      setFormSuccess(true);
    } catch (e) {
      setFormError('Submission failed');
    }
  };

  const handleSendEmail = async () => {
    setEmailSending(true);
    await fetch('/api/admin/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: shareEmail,
        subject: 'Check out this Israel B2 Visa Service',
        body: 'Hi! I thought you might find this visa service helpful: ' + window.location.href,
      }),
    });
    setEmailSending(false);
    setEmailSent(true);
  };

  const handleSendWhatsApp = () => {
    const msg = encodeURIComponent('Check out this Israel B2 Visa Service: ' + window.location.href);
    const phone = sharePhone.replace(/[^\d]/g, '');
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const handleSendTelegram = () => {
    const msg = encodeURIComponent('Check out this Israel B2 Visa Service: ' + window.location.href);
    window.open(`https://t.me/share/url?url=${window.location.href}&text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-blue-800 mb-4">Israel B2 Visa Express</h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto mb-6">
            We help travelers, business visitors, and diplomats apply for the Israeli B2 visa quickly and securely. We understand that travel to Israel can be complex, especially in uncertain times. Our service is here to make the process as smooth and clear as possible.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-block bg-blue-600 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-blue-700 transition-colors"
          >
            Start Your Visa Application
          </button>
          <div className="mt-4 flex flex-col md:flex-row justify-center gap-4">
            <a href="/tips" className="inline-block bg-green-600 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-green-700 transition-colors">Tips for Travel in Israel</a>
            <a href="/faq" className="inline-block bg-yellow-500 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-yellow-600 transition-colors">FAQ</a>
            <button onClick={() => setShowShare(true)} className="inline-block bg-gray-800 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-gray-900 transition-colors">Send this page to a friend</button>
            <button onClick={() => setShowVolunteer(true)} className="inline-block bg-orange-600 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-orange-700 transition-colors">Volunteer Opportunities</button>
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-10 max-w-2xl mx-auto rounded">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-yellow-600 text-xl">⚠️</span>
            <span className="font-semibold text-yellow-800">Travel Safety & Updates</span>
          </div>
          <div className="text-gray-700 text-sm">
            Please check our <a href="/tips" className="text-blue-700 underline">Travel Tips & Safety</a> page for the latest advice and resources for visiting Israel during the current situation. We encourage all travelers to stay informed and prepared.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow p-4 flex flex-col items-center">
            <Image src="/israel1.jpg" alt="Jerusalem Old City" width={350} height={200} className="rounded mb-4 object-cover" />
            <h2 className="text-xl font-bold mb-2">Experience History</h2>
            <p className="text-gray-600 text-center">Explore Jerusalem&apos;s ancient streets, world heritage sites, and diverse cultures.</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 flex flex-col items-center">
            <Image src="/israel2.jpg" alt="Tel Aviv Beach" width={350} height={200} className="rounded mb-4 object-cover" />
            <h2 className="text-xl font-bold mb-2">Relax by the Sea</h2>
            <p className="text-gray-600 text-center">Enjoy Tel Aviv&apos;s beaches, vibrant city life, and Mediterranean atmosphere.</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 flex flex-col items-center">
            <Image src="/israel3.jpg" alt="Dead Sea" width={350} height={200} className="rounded mb-4 object-cover" />
            <h2 className="text-xl font-bold mb-2">Travel with Confidence</h2>
            <p className="text-gray-600 text-center">We provide up-to-date information and guidance to help you travel safely and confidently.</p>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-8 text-center max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold mb-2 text-blue-800">Why Choose Us?</h3>
          <ul className="text-gray-700 text-lg space-y-2 mb-4">
            <li>✔️ Fast, secure online application</li>
            <li>✔️ Clear guidance for all travelers</li>
                              <li>✔️ £{visaFee.toFixed(2)} all-inclusive fee (covers official payment)</li>
            <li>✔️ Track your application status online</li>
            <li>✔️ Trusted by travelers, business visitors, and diplomats</li>
          </ul>
          <button
            onClick={() => setShowForm(true)}
            className="inline-block bg-blue-600 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-blue-700 transition-colors"
          >
            Apply Now
          </button>
          <div className="mt-4 flex flex-col md:flex-row justify-center gap-4">
            <a href="/tips" className="inline-block bg-green-600 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-green-700 transition-colors">Tips for Travel in Israel</a>
            <a href="/faq" className="inline-block bg-yellow-500 text-white text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-yellow-600 transition-colors">FAQ</a>
            <a href="mailto:support@yourdomain.com" className="inline-block bg-gray-200 text-gray-800 text-lg font-semibold px-8 py-4 rounded-lg shadow hover:bg-gray-300 transition-colors">Contact Support</a>
          </div>
        </div>
      </div>
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-8 relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={() => { setShowForm(false); setFormSuccess(false); setFormError(null); }}
              aria-label="Close form"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4 text-center">B2 Visa Application</h2>
            {!formSuccess ? (
              <>
                <MultiStepForm onSubmit={handleFormSubmit} />
                {formError && <div className="text-red-600 text-center mt-4">{formError}<br /><a href='/faq' className='text-blue-700 underline block mt-2'>Need help? See our FAQ</a></div>}
              </>
            ) : (
              <div className="flex flex-col items-center text-center py-8">
                <div className="text-5xl mb-4">🎉</div>
                <div className="text-2xl font-bold text-green-700 mb-2">Application Submitted Successfully!</div>
                <div className="text-lg text-gray-700 mb-4">Thank you for choosing Israel B2 Visa Express. We&apos;ve received your application and will process it as quickly as possible. You&apos;ll receive updates by email.</div>
                <button
                  className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-blue-700 transition-colors"
                  onClick={() => { setShowForm(false); setFormSuccess(false); setFormError(null); }}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {showShare && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-8 relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={() => setShowShare(false)}
              aria-label="Close share"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4 text-center">Send this page to a friend</h2>
            <div className="mb-4">
              <label className="block mb-1 font-medium">Send by Email</label>
              <input
                type="email"
                className="w-full border rounded px-3 py-2 mb-2"
                placeholder="Friend&apos;s email address"
                value={shareEmail}
                onChange={e => setShareEmail(e.target.value)}
              />
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded w-full"
                onClick={handleSendEmail}
                disabled={emailSending || !shareEmail}
              >
                {emailSending ? 'Sending...' : 'Send Email'}
              </button>
              {emailSent && <div className="text-green-600 mt-2">Email sent!</div>}
            </div>
            <div className="mb-4">
              <label className="block mb-1 font-medium">Send by WhatsApp</label>
              <input
                type="tel"
                className="w-full border rounded px-3 py-2 mb-2"
                placeholder="Friend's full mobile number (e.g. 447700900123)"
                value={sharePhone}
                onChange={e => setSharePhone(e.target.value)}
              />
              <button
                className="bg-green-600 text-white px-4 py-2 rounded w-full"
                onClick={handleSendWhatsApp}
                disabled={!sharePhone}
              >
                Send WhatsApp Message
              </button>
            </div>
            <div className="mb-4">
              <label className="block mb-1 font-medium">Send by Telegram</label>
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded w-full"
                onClick={handleSendTelegram}
              >
                Send via Telegram
              </button>
            </div>
          </div>
        </div>
      )}
      {showVolunteer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-8 relative animate-fade-in overflow-y-auto max-h-[90vh]">
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={() => setShowVolunteer(false)}
              aria-label="Close volunteer"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4 text-center">Volunteer Opportunities in Israel</h2>
            <div className="mb-4 text-yellow-700 font-semibold text-center">These opportunities are not affiliated with us, but we hope they help you find ways to contribute.</div>
            <div className="mb-4 text-gray-700 text-center">Volunteering in Israel is a meaningful way to help on the ground, especially during challenging times. Many organizations and groups need support with food distribution, logistics, and community aid. Always check the legitimacy of any group before volunteering.</div>
            <h3 className="text-lg font-bold mt-6 mb-2 text-blue-800">Featured: Sword of Iron</h3>
            <ul className="list-disc ml-6 mb-4 text-blue-700">
              <li>
                <a href="https://swordsofiron.org.il/" target="_blank" rel="noopener noreferrer" className="underline">
                  Sword of Iron Volunteer Opportunities (Official Site)
                </a>
                <span className="block text-gray-600 text-sm">
                  A major grassroots and non-profit effort supporting soldiers and civilians during the current conflict. Many opportunities for hands-on volunteering, logistics, and support.
                </span>
              </li>
              <li>
                <a href="https://www.facebook.com/groups/volunteeringinisrael/" target="_blank" rel="noopener noreferrer" className="underline">
                  Sword of Iron - Facebook Group
                </a>
                <span className="block text-gray-600 text-sm">
                  Connect with other volunteers and find the latest opportunities and updates.
                </span>
              </li>
            </ul>
            <h3 className="text-lg font-bold mt-6 mb-2 text-blue-800">Top Facebook Groups</h3>
            <ul className="list-disc ml-6 mb-4 text-blue-700">
              <li><a href="https://www.facebook.com/groups/volunteeringsecrettelaviv/" target="_blank" rel="noopener noreferrer" className="underline">Secret Tel Aviv Volunteers</a></li>
              <li><a href="https://www.facebook.com/ruachtova.org.il/" target="_blank" rel="noopener noreferrer" className="underline">Ruach Tova - Good Spirit</a></li>
              <li><a href="https://www.facebook.com/voisvolunteer/" target="_blank" rel="noopener noreferrer" className="underline">VOIS - Volunteer in Israel</a></li>
            </ul>
            <h3 className="text-lg font-bold mt-6 mb-2 text-blue-800">Reputable Volunteering Websites</h3>
            <ul className="list-disc ml-6 mb-4 text-blue-700">
              <li><a href="https://www.ruachtova.org.il/en/" target="_blank" rel="noopener noreferrer" className="underline">Ruach Tova (Good Spirit)</a></li>
              <li><a href="https://govextra.gov.il/molsa/vois-volunteer-in-israel/en/" target="_blank" rel="noopener noreferrer" className="underline">VOIS - Volunteer in Israel (Ministry of Welfare)</a></li>
              <li><a href="https://hfl.org.il/" target="_blank" rel="noopener noreferrer" className="underline">Lachamim LeLo Gvulot (Soldiers Without Borders)</a></li>
            </ul>
            <div className="mt-6 text-gray-600 text-sm text-center">We are not affiliated with these groups or organizations. This is just a helping hand to connect you with opportunities to make a difference.</div>
          </div>
        </div>
      )}
    </div>
  );
} 
