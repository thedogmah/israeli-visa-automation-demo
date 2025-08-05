import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="w-full bg-gray-100 border-t mt-12 py-4 text-center text-sm text-gray-600">
          <a href="/" className="mx-2 underline hover:text-blue-700">Home</a>
          |
          <a href="/apply" className="mx-2 underline hover:text-blue-700">Apply</a>
          |
          <a href="/faq" className="mx-2 underline hover:text-blue-700">FAQ</a>
          |
          <a href="/tips" className="mx-2 underline hover:text-blue-700">Tips</a>
          |
          <a href="/volunteer" className="mx-2 underline hover:text-orange-700">Volunteer Opportunities</a>
          |
          <a href="/terms" className="mx-2 underline hover:text-blue-700">Terms of Service</a>
          |
          <a href="/privacy" className="mx-2 underline hover:text-blue-700">Privacy Policy</a>
        </footer>
      </body>
    </html>
  );
} 
