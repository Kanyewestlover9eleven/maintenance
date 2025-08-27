// src/app/(web)/components/Stats.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type StatItem = {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
};

export default function Stats() {
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/strapi/stats");
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        setStats(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4 mx-auto"></div>
            <div className="h-96 bg-gray-200 rounded-2xl"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center text-red-500">
          <p>Error loading stats: {error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">Our Leadership</h2>
          <p className="text-gray-600 mt-2">Meet our dedicated team driving DCCI forward</p>
        </div>
        
        <div className="space-y-20">
          {stats.map((stat) => (
            <div key={stat.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="md:flex">
                {/* Image Side */}
                <div className="md:w-1/2 p-4 md:p-0">
                  {stat.imageUrl ? (
                    <Image
                      src={stat.imageUrl}
                      alt={stat.imageAlt || stat.title}
                      width={1200} // 👈 Set actual image width (adjust as needed)
                      height={800} // 👈 Set actual image height (adjust as needed)
                      className="w-full h-auto object-contain max-h-[600px]"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500">No image</span>
                    </div>
                  )}
                </div>

                {/* Text Side */}
                <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{stat.title}</h3>
                  <div className="prose prose-lg text-gray-700">
                    <p>{stat.description}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}