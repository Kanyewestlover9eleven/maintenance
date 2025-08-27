// app/(web)/components/About.tsx
"use client";

import Image from "next/image";

export default function About() {
  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero / intro */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">About Us</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Championing the interests of Dayak entrepreneurs and professionals since 2003
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-20">
          <div className="relative h-80 w-full md:h-96">
            <Image
              src="/hero.png"
              alt="Our DCCI Team"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
          <div className="p-8 md:p-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-6">
              Dayak Chamber of Commerce & Industry (DCCI)
            </h3>
            <div className="prose prose-lg text-gray-700 max-w-none">
              <p>
                The Dayak Chamber of Commerce and Industry (DCCI) 
                Sarawak was officially established and registered under the Societies Act, 
                1966 on 11 January 2003. As a pioneering business chamber, DCCI serves as the official voice 
                and platform for the Dayak business community, championing the interests of Dayak entrepreneurs, 
                professionals, and enterprises. It was founded with a clear mission: to promote economic empowerment, 
                foster business development, and advocate for greater Dayak participation in the mainstream economy of 
                Sarawak and Malaysia.
              </p>
            </div>
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="grid gap-8 md:grid-cols-2 mb-20">
          {/* Vision Panel */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl shadow-lg border border-blue-100">
            <div className="flex items-center mb-5">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
              <h4 className="text-2xl font-bold text-gray-900">Our Vision</h4>
            </div>
            <p className="text-gray-700 text-lg leading-relaxed">
              To empower and elevate the Dayak community as a driving force in 
              realizing the goals of PCDS 2030 with a focused commitment to strengthening Bumiputera 
              participation in the commercial and industrial sectors.
            </p>
          </div>

          {/* Mission Panel */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl shadow-lg border border-green-100">
            <div className="flex items-center mb-5">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <h4 className="text-2xl font-bold text-gray-900">Our Mission</h4>
            </div>
            <ul className="space-y-4 text-gray-700">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">•</span>
                <span>Creating self-reliant and sustainable Dayak entrepreneurs through programs to develop Dayak Commercial and Industrial Community (DCIC)</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">•</span>
                <span>Providing an enabling environment for the Dayaks to face the challenges of globalization</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">•</span>
                <span>Promoting effective participation of disadvantaged Dayaks in the knowledge-based economy</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">•</span>
                <span>Ensuring employment participation that reflects the ethnic composition of the Dayak minority groups</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Objectives */}
        <div className="bg-white p-8 rounded-2xl shadow-lg mb-20">
          <div className="flex items-center mb-8">
            <div className="w-3 h-3 bg-amber-500 rounded-full mr-3"></div>
            <h4 className="text-2xl font-bold text-gray-900">Objectives</h4>
          </div>
          <dl className="space-y-10">
            <div className="relative pl-8 border-l-2 border-amber-200">
              <div className="absolute left-[-9px] top-1 w-4 h-4 bg-amber-500 rounded-full"></div>
              <dt className="text-xl font-bold text-gray-900 mb-3">Support and Advocacy for Members</dt>
              <dd className="text-gray-700">
                Act as an umbrella body for Dayak entrepreneurs and professionals, promoting,
                protecting, and preserving their interests, representing them in business forums
                and liaising with relevant authorities.
              </dd>
            </div>

            <div className="relative pl-8 border-l-2 border-amber-200">
              <div className="absolute left-[-9px] top-1 w-4 h-4 bg-amber-500 rounded-full"></div>
              <dt className="text-xl font-bold text-gray-900 mb-3">Capacity Building and Knowledge Sharing</dt>
              <dd className="text-gray-700 mb-3">
                Provide training programs, disseminate trade information, and publish resources to prepare members for active business participation and ensure access to critical knowledge.
              </dd>
              <dd className="text-gray-700">
                Application of grants to further enhance the well-being of members and the broader community.
              </dd>
            </div>

            <div className="relative pl-8 border-l-2 border-amber-200">
              <div className="absolute left-[-9px] top-1 w-4 h-4 bg-amber-500 rounded-full"></div>
              <dt className="text-xl font-bold text-gray-900 mb-3">Collaboration and Networking</dt>
              <dd className="text-gray-700">
                Establish links and cooperate with organizations or associations that share similar objectives to foster partnerships and mutual growth.
              </dd>
            </div>

            <div className="relative pl-8 border-l-2 border-amber-200">
              <div className="absolute left-[-9px] top-1 w-4 h-4 bg-amber-500 rounded-full"></div>
              <dt className="text-xl font-bold text-gray-900 mb-3">Investment and Resource Management</dt>
              <dd className="text-gray-700">
                Set up investment arms, acquire and develop properties, and manage financial resources such as shares, stocks, and bonds to benefit members and support the Chamber sustainability.
              </dd>
            </div>
          </dl>
        </div>

        {/* Milestones & Achievements */}
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-8 rounded-2xl shadow-lg">
          <div className="flex items-center mb-8">
            <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
            <h4 className="text-2xl font-bold text-gray-900">Milestones & Achievements</h4>
          </div>
          <ul className="space-y-6">
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1 mr-4">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">1</div>
              </div>
              <div>
                <strong className="text-lg text-gray-900">10th Anniversary (2013):</strong>
                <p className="text-gray-700 mt-1">
                  Marked a significant milestone—ten years of growth, achievement, and commitment as a business chamber
                  serving the Dayak community. This celebration honoured our pioneers and
                  helped chart a forward-looking path for future challenges.
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1 mr-4">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">2</div>
              </div>
              <div>
                <strong className="text-lg text-gray-900">20th Anniversary (2023):</strong>
                <p className="text-gray-700 mt-1">
                  Celebrated two decades of service to the Dayak business community, reflecting on our journey so
                  far and setting sights on the next chapter.
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1 mr-4">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">3</div>
              </div>
              <div>
                <strong className="text-lg text-gray-900">Expanding Membership:</strong>
                <p className="text-gray-700 mt-1">
                  Grew our family to over 1,018 professionals, SMEs, cooperatives, and corporate entities (as of May 2025).
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1 mr-4">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">4</div>
              </div>
              <div>
                <strong className="text-lg text-gray-900">Thought Leadership:</strong>
                <p className="text-gray-700 mt-1">
                  Contributed key perspectives on inclusive development, Dayak entrepreneurship, and cultural economic
                  integration through papers, panels, and public forums.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}