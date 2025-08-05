export default function VolunteerPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl bg-white rounded-lg shadow p-8 overflow-y-auto max-h-[90vh]">
        <h1 className="text-3xl font-bold mb-4 text-center">Volunteer Opportunities in Israel</h1>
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
  );
}