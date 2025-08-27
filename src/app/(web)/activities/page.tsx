// src/app/(web)/activities/page.tsx
import Link from "next/link";

export default function ActivitiesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">Latest Activities</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Facebook Feed - Takes 2 columns on large screens */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
            <div className="bg-[#4B5043] text-white p-6">
              <h2 className="text-xl font-bold">DCCI Community Updates</h2>
              <p className="text-blue-100 text-sm mt-1">Stay updated with our latest activities</p>
            </div>
            
            <div className="p-4 bg-gray-50">
              <div className="relative bg-white rounded-lg overflow-hidden border border-gray-200">
                <iframe 
                  src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2FDCCISarawak%2F&tabs=timeline&width=500&height=700&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&appId" 
                  width="500" 
                  height="700" 
                  style={{ 
                    border: 'none', 
                    overflow: 'hidden',
                    maxWidth: '100%',
                    display: 'block'
                  }}
                  scrolling="no" 
                  frameBorder="0" 
                  allowFullScreen={true} 
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
        
        {/* Supplementary Content - Takes 1 column on large screens */}
        <div className="lg:col-span-2">
          <div className="space-y-6">
            {/* About Our Activities */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-bold mb-4">About Our Activities</h3>
              <p className="text-gray-600">
                Stay connected with DCCI's latest events, workshops, and community initiatives.
              </p>
            </div>

            {/* Get Involved */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-bold mb-4">Get Involved</h3>
              <p className="text-gray-600 mb-4">
                Join us in our mission to empower the Dayak business community.
              </p>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-2"></span>
                  Attend our workshops and seminars
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-2"></span>
                  Participate in networking events
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-2"></span>
                  Collaborate on community projects
                </li>
              </ul>
              <Link 
                href="/contact" 
                className="mt-4 w-full bg-[#4B5043] text-white py-2 px-4 rounded-lg hover:bg-[#3d4235] transition text-center block"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}