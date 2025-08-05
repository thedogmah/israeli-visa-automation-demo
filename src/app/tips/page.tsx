export default function TipsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl bg-white rounded-lg shadow p-8">
        <div className="mb-6 text-right">
          <a href="/" className="text-blue-700 underline">&larr; Home</a>
        </div>
        <h1 className="text-3xl font-bold mb-6 text-blue-800">Tips for Travel in Israel</h1>
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-2 text-red-700">Stay Safe</h2>
          <ul className="list-disc ml-6 mb-4 text-gray-700">
            <li>Always know the location of the nearest <strong>mammad</strong> (bomb shelter) in your hotel or neighborhood. Ask your host or hotel staff if unsure.</li>
            <li>Download the <a href="https://play.google.com/store/apps/details?id=com.tzofar" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">Tzofar</a> app for real-time rocket/siren alerts and safety instructions.</li>
            <li>Follow local news and official guidance. In case of a siren, calmly proceed to the nearest shelter and stay there until the all-clear.</li>
            <li>Register with your embassy if possible and keep emergency contacts handy.</li>
            <li>Most of Israel is very safe for tourists, but always stay aware of your surroundings and follow local advice.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-2 text-blue-800">Tel Aviv & Jaffa</h2>
          <ul className="list-disc ml-6 mb-4 text-gray-700">
            <li>Enjoy the beaches, vibrant nightlife, and world-class restaurants.</li>
            <li>Stroll through the historic streets of Jaffa, visit the flea market, and enjoy the sea views.</li>
            <li>Use the city’s excellent public transport or rent a bike/scooter for easy travel.</li>
            <li>Tel Aviv is very LGBTQ+ friendly and cosmopolitan.</li>
            <li>Stay hydrated and use sunscreen, especially in summer.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-blue-800">Jerusalem</h2>
          <ul className="list-disc ml-6 mb-4 text-gray-700">
            <li>Visit the Old City: Western Wall, Church of the Holy Sepulchre, Dome of the Rock.</li>
            <li>Dress modestly when visiting religious sites.</li>
            <li>Try local foods in the Mahane Yehuda market.</li>
            <li>Use the light rail or buses to get around; taxis are also widely available.</li>
            <li>Be respectful of local customs and diverse communities.</li>
          </ul>
        </section>
        <div className="mt-8 text-center">
          <a href="/" className="text-blue-700 underline">&larr; Back to Home</a>
        </div>
      </div>
    </div>
  );
}