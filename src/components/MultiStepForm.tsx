import React, { useState } from 'react';
import { VisaApplicationData } from '@/types/visa';
import PaymentForm from './PaymentForm';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

// ISO country and nationality lists (shortened for brevity, expand as needed)
const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan',
  'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia',
  'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon',
  'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica', 'Croatia',
  'Cuba', 'Cyprus', 'Czech Republic', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador',
  'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia',
  'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti',
  'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy',
  'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia',
  'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia',
  'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco',
  'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand',
  'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine',
  'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia',
  'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia',
  'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan',
  'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania',
  'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda',
  'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam',
  'Yemen', 'Zambia', 'Zimbabwe',
];
const NATIONALITIES = [
  'Afghan', 'Albanian', 'Algerian', 'Andorran', 'Angolan', 'Argentine', 'Armenian', 'Australian', 'Austrian', 'Azerbaijani',
  'Bahamian', 'Bahraini', 'Bangladeshi', 'Barbadian', 'Belarusian', 'Belgian', 'Belizean', 'Beninese', 'Bhutanese', 'Bolivian',
  'Bosnian', 'Botswanan', 'Brazilian', 'Bruneian', 'Bulgarian', 'Burkinabe', 'Burundian', 'Cabo Verdean', 'Cambodian', 'Cameroonian',
  'Canadian', 'Central African', 'Chadian', 'Chilean', 'Chinese', 'Colombian', 'Comorian', 'Congolese', 'Costa Rican', 'Croatian',
  'Cuban', 'Cypriot', 'Czech', 'Danish', 'Djiboutian', 'Dominican', 'Ecuadorian', 'Egyptian', 'Salvadoran', 'Equatorial Guinean',
  'Eritrean', 'Estonian', 'Eswatini', 'Ethiopian', 'Fijian', 'Finnish', 'French', 'Gabonese', 'Gambian', 'Georgian',
  'German', 'Ghanaian', 'Greek', 'Grenadian', 'Guatemalan', 'Guinean', 'Bissau-Guinean', 'Guyanese', 'Haitian', 'Honduran',
  'Hungarian', 'Icelandic', 'Indian', 'Indonesian', 'Iranian', 'Iraqi', 'Irish', 'Israeli', 'Italian', 'Jamaican',
  'Japanese', 'Jordanian', 'Kazakh', 'Kenyan', 'Kiribati', 'Kuwaiti', 'Kyrgyz', 'Lao', 'Latvian', 'Lebanese',
  'Basotho', 'Liberian', 'Libyan', 'Liechtensteiner', 'Lithuanian', 'Luxembourgish', 'Malagasy', 'Malawian', 'Malaysian', 'Maldivian',
  'Malian', 'Maltese', 'Marshallese', 'Mauritanian', 'Mauritian', 'Mexican', 'Micronesian', 'Moldovan', 'Monacan', 'Mongolian',
  'Montenegrin', 'Moroccan', 'Mozambican', 'Burmese', 'Namibian', 'Nauruan', 'Nepalese', 'Dutch', 'New Zealander', 'Nicaraguan',
  'Nigerien', 'Nigerian', 'North Korean', 'Macedonian', 'Norwegian', 'Omani', 'Pakistani', 'Palauan', 'Palestinian', 'Panamanian',
  'Papua New Guinean', 'Paraguayan', 'Peruvian', 'Filipino', 'Polish', 'Portuguese', 'Qatari', 'Romanian', 'Russian', 'Rwandan',
  'Kittitian', 'Saint Lucian', 'Vincentian', 'Samoan', 'San Marinese', 'Sao Tomean', 'Saudi', 'Senegalese', 'Serbian', 'Seychellois',
  'Sierra Leonean', 'Singaporean', 'Slovak', 'Slovenian', 'Solomon Islander', 'Somali', 'South African', 'South Korean', 'South Sudanese', 'Spanish',
  'Sri Lankan', 'Sudanese', 'Surinamese', 'Swedish', 'Swiss', 'Syrian', 'Taiwanese', 'Tajik', 'Tanzanian', 'Thai',
  'Timorese', 'Togolese', 'Tongan', 'Trinidadian', 'Tunisian', 'Turkish', 'Turkmen', 'Tuvaluan', 'Ugandan', 'Ukrainian',
  'Emirati', 'British', 'American', 'Uruguayan', 'Uzbek', 'Vanuatuan', 'Vatican', 'Venezuelan', 'Vietnamese', 'Yemeni',
  'Zambian', 'Zimbabwean',
];

const PRIORITY_COUNTRIES = [
  'United Kingdom', 'United States', 'Israel', 'Russia'
];
const PRIORITY_NATIONALITIES = [
  'British', 'American', 'Israeli', 'Russian'
];
const COUNTRIES_SORTED = [
  ...PRIORITY_COUNTRIES,
  ...COUNTRIES.filter(c => !PRIORITY_COUNTRIES.includes(c)).sort()
];
const NATIONALITIES_SORTED = [
  ...PRIORITY_NATIONALITIES,
  ...NATIONALITIES.filter(n => !PRIORITY_NATIONALITIES.includes(n)).sort()
];

// Validation helper
const validateStep = (step: number, data: VisaApplicationData) => {
  const errors: Partial<Record<keyof VisaApplicationData, string>> = {};
  if (step === 1) {
    if (!data.firstName) errors.firstName = 'First name is required';
    if (!data.lastName) errors.lastName = 'Last name is required';
    if (!data.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) errors.email = 'Valid email is required';
    if (!data.phone) errors.phone = 'Phone is required';
    if (!data.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
    if (!data.nationality) errors.nationality = 'Nationality is required';
  }
  if (step === 2) {
    if (!data.passportNumber) errors.passportNumber = 'Passport number is required';
    if (!data.passportExpiryDate) errors.passportExpiryDate = 'Passport expiry date is required';
    if (!data.passportCountry) errors.passportCountry = 'Passport country is required';
  }
  if (step === 3) {
    if (!data.arrivalDate) errors.arrivalDate = 'Arrival date is required';
    if (!data.departureDate) errors.departureDate = 'Departure date is required';
    if (!data.purposeOfVisit) errors.purposeOfVisit = 'Purpose of visit is required';
  }
  return errors;
};

const initialData: VisaApplicationData = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '+44 7700 900123',
  dateOfBirth: '1990-01-15',
  nationality: 'British',
  passportNumber: 'ABC123456',
  passportExpiryDate: '2030-12-31',
  passportCountry: 'United Kingdom',
  arrivalDate: '2024-06-01',
  departureDate: '2024-06-15',
  purposeOfVisit: 'Tourism',
};

const STRIPE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const BYPASS_PAYMENT = process.env.NEXT_PUBLIC_SKIP_PAYMENT === 'true';
const stripePromise = STRIPE_KEY ? loadStripe(STRIPE_KEY) : null;

export default function MultiStepForm({ onSubmit }: { onSubmit: (data: VisaApplicationData) => void }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<VisaApplicationData>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof VisaApplicationData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [bypassWarning, setBypassWarning] = useState(false);

  const handleChange = (field: keyof VisaApplicationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleNext = async () => {
    const stepErrors = validateStep(step, formData);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    // On step 3, prepare payment or bypass
    if (step === 3) {
      // If payment bypass is enabled, skip payment entirely
      if (BYPASS_PAYMENT) {
        setBypassWarning(true);
        setSubmitting(true);
        onSubmit(formData);
        setSubmitting(false);
        return;
      }
      // If no bypass but no Stripe key, show error
      if (!STRIPE_KEY) {
        setPaymentError('Stripe is not configured. Please contact support.');
        return;
      }
      setLoadingPayment(true);
      setPaymentError(null);
      try {
        const res = await fetch('/api/stripe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Payment initiation failed');
        setClientSecret(data.clientSecret);
        setStep(4);
      } catch (e: any) {
        setPaymentError(e.message || 'Payment initiation failed');
      } finally {
        setLoadingPayment(false);
      }
      return;
    }
    setStep(step + 1);
  };

  const handlePrev = () => setStep(step - 1);

  const handlePaymentSuccess = () => {
    setPaymentSuccess(true);
    setSubmitting(true);
    onSubmit(formData);
    setSubmitting(false);
  };

  const handlePaymentError = (msg: string) => {
    setPaymentError(msg);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Should never be called directly, handled by payment
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      {step === 1 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">First Name</label>
              <input type="text" className="w-full border rounded px-3 py-2" value={formData.firstName} onChange={e => handleChange('firstName', e.target.value)} />
              {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Last Name</label>
              <input type="text" className="w-full border rounded px-3 py-2" value={formData.lastName} onChange={e => handleChange('lastName', e.target.value)} />
              {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Email</label>
              <input type="email" className="w-full border rounded px-3 py-2" value={formData.email} onChange={e => handleChange('email', e.target.value)} />
              {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Phone</label>
              <input type="tel" className="w-full border rounded px-3 py-2" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} />
              {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Date of Birth</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={formData.dateOfBirth} onChange={e => handleChange('dateOfBirth', e.target.value)} />
              {errors.dateOfBirth && <p className="text-red-500 text-sm">{errors.dateOfBirth}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Nationality</label>
              <select className="w-full border rounded px-3 py-2" value={formData.nationality} onChange={e => handleChange('nationality', e.target.value)}>
                <option value="">Select nationality</option>
                {NATIONALITIES_SORTED.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              {errors.nationality && <p className="text-red-500 text-sm">{errors.nationality}</p>}
            </div>
          </div>
        </div>
      )}
      {step === 2 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Passport Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Passport Number</label>
              <input type="text" className="w-full border rounded px-3 py-2" value={formData.passportNumber} onChange={e => handleChange('passportNumber', e.target.value)} />
              {errors.passportNumber && <p className="text-red-500 text-sm">{errors.passportNumber}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Passport Expiry Date</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={formData.passportExpiryDate} onChange={e => handleChange('passportExpiryDate', e.target.value)} />
              {errors.passportExpiryDate && <p className="text-red-500 text-sm">{errors.passportExpiryDate}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Passport Country</label>
              <select className="w-full border rounded px-3 py-2" value={formData.passportCountry} onChange={e => handleChange('passportCountry', e.target.value)}>
                <option value="">Select country</option>
                {COUNTRIES_SORTED.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.passportCountry && <p className="text-red-500 text-sm">{errors.passportCountry}</p>}
            </div>
          </div>
        </div>
      )}
      {step === 3 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Travel Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Arrival Date</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={formData.arrivalDate} onChange={e => handleChange('arrivalDate', e.target.value)} />
              {errors.arrivalDate && <p className="text-red-500 text-sm">{errors.arrivalDate}</p>}
            </div>
            <div>
              <label className="block mb-1 font-medium">Departure Date</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={formData.departureDate} onChange={e => handleChange('departureDate', e.target.value)} />
              {errors.departureDate && <p className="text-red-500 text-sm">{errors.departureDate}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 font-medium">Purpose of Visit</label>
              <input type="text" className="w-full border rounded px-3 py-2" value={formData.purposeOfVisit} onChange={e => handleChange('purposeOfVisit', e.target.value)} />
              {errors.purposeOfVisit && <p className="text-red-500 text-sm">{errors.purposeOfVisit}</p>}
            </div>
          </div>
        </div>
      )}
      {step === 4 && clientSecret && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Payment</h2>
          <Elements stripe={stripePromise!} options={{ clientSecret }}>
            <PaymentForm
              clientSecret={clientSecret}
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
            />
          </Elements>
          {paymentError && <div className="text-red-600 text-center mt-4">{paymentError}</div>}
        </div>
      )}
      {bypassWarning && (
        <div className="text-yellow-600 text-center mt-4 font-semibold">Payment bypassed for debugging. No real payment was processed.</div>
      )}
      {paymentError && step === 3 && (
        <div className="text-red-600 text-center mt-4">{paymentError}</div>
      )}
      <div className="flex justify-between pt-4">
        {step > 1 && step < 4 && (
          <button type="button" className="bg-gray-300 text-gray-700 px-4 py-2 rounded" onClick={handlePrev} disabled={submitting}>
            Previous
          </button>
        )}
        {step < 4 && (
          <button type="button" className="bg-blue-600 text-white px-4 py-2 rounded ml-auto" onClick={handleNext} disabled={submitting || loadingPayment}>
            {loadingPayment ? 'Preparing payment...' : 'Next'}
          </button>
        )}
      </div>
    </form>
  );
} 
