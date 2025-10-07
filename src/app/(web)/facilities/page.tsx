// src/app/(web)/facilities/page.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, QueryClient, QueryClientProvider } from "@tanstack/react-query";

type Facility = {
  id: number | string;
  slug: string;
  name: string;
  description: string | null;
  photos: string[]; // Changed from 'photo' to 'photos' - an array of image URLs
  ctaLabel: string;
  ctaUrl: string;
};

// Sub-component for the image slider within each facility card
function ImageSlider({ photos }: { photos: string[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Function to go to the next image
  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % photos.length);
  };

  // Function to go to a specific image
  const goToImage = (index: number) => {
    setCurrentIndex(index);
    // Optionally, reset the auto-advance timer when manually selected
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(nextImage, 5000); // Restart timer
  };

  // Set up the auto-advance interval
  useEffect(() => {
    intervalRef.current = setInterval(nextImage, 5000); // Change image every 5 seconds
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [photos.length]); // Re-initialize interval if the number of images changes

  // Stop auto-advance when the slider is hovered
  const handleMouseEnter = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  // Resume auto-advance when the mouse leaves
  const handleMouseLeave = () => {
    intervalRef.current = setInterval(nextImage, 5000);
  };

  if (photos.length === 0) {
    return <div className="h-48 bg-gray-200 flex items-center justify-center">No Image</div>; // Placeholder if no photos
  }

  return (
    <div 
      className="h-48 overflow-hidden relative group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {photos.map((photo, index) => (
        <img
          key={index}
          src={photo}
          alt={`Facility ${index + 1}`}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            index === currentIndex ? "opacity-100" : "opacity-0 absolute inset-0"
          } ${index === currentIndex ? "" : "hidden"}`} // Ensure only one image is visible at a time
        />
      ))}
      {/* Optional: Indicators/Dots */}
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {photos.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goToImage(idx)}
              className={`w-2 h-2 rounded-full ${
                idx === currentIndex ? "bg-white" : "bg-gray-400"
              }`}
              aria-label={`Go to image ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}


function FacilitiesPageInner() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["strapi-facilities"],
    queryFn: async () => {
      const res = await fetch("/api/strapi/facilities", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as Facility[];
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">Loading facilities...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-red-800 font-semibold mb-2">Error Loading Facilities</h2>
          <p className="text-red-600">{(error as Error)?.message || "Failed to load facilities"}</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No facilities available at the moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((facility) => (
          <div
            key={facility.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
          >
            {/* Use the ImageSlider component instead of a single img tag */}
            <ImageSlider photos={facility.photos} />
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-3">{facility.name}</h2>
              {facility.description && (
                <div 
                  className="text-gray-600 text-sm mb-4 line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: facility.description }}
                />
              )}
              <a
                href={facility.ctaUrl}
                target={facility.ctaUrl.startsWith('http') ? "_blank" : undefined}
                rel={facility.ctaUrl.startsWith('http') ? "noopener noreferrer" : undefined}
                className="inline-block w-full text-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors duration-200 shadow-sm"
              >
                {facility.ctaLabel}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FacilitiesPage() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <FacilitiesPageInner />
    </QueryClientProvider>
  );
}