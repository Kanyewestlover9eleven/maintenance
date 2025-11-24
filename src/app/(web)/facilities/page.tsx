// src/app/(web)/facilities/page.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, QueryClient, QueryClientProvider } from "@tanstack/react-query";

type Facility = {
  id: number | string;
  slug: string;
  name: string;
  description: string | null;
  photos: string[];
  ctaLabel: string;
  ctaUrl: string;
};

// Image Preview Modal Component (same as in Media page)
function ImagePreviewModal({ 
  images, 
  initialIndex, 
  onClose 
}: { 
  images: string[]; 
  initialIndex: number; 
  onClose: () => void 
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="relative max-w-6xl max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-black bg-opacity-50 text-white rounded-full p-2 z-10 hover:bg-opacity-75"
          aria-label="Close preview"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          onClick={prevImage}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white rounded-full p-2 z-10 hover:bg-opacity-75"
          aria-label="Previous image"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={nextImage}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white rounded-full p-2 z-10 hover:bg-opacity-75"
          aria-label="Next image"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <img
          src={images[currentIndex]}
          alt={`Preview ${currentIndex + 1}`}
          className="max-h-[80vh] max-w-[90vw] object-contain"
        />

        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </div>
  );
}

// Sub-component for the image slider within each facility card
// Sub-component for the image slider within each facility card
function ImageSlider({ 
  photos,
  onImageClick 
}: { 
  photos: string[];
  onImageClick?: (index: number) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % photos.length);
  };

  const goToImage = (index: number) => {
    setCurrentIndex(index);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(nextImage, 5000);
  };

  useEffect(() => {
    intervalRef.current = setInterval(nextImage, 5000);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [photos.length]);

  const handleMouseEnter = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handleMouseLeave = () => {
    intervalRef.current = setInterval(nextImage, 5000);
  };

  if (photos.length === 0) {
    return <div className="h-48 bg-gray-200 flex items-center justify-center">No Image</div>;
  }

  return (
    <div 
      className="h-48 overflow-hidden relative group cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onImageClick?.(currentIndex)}
    >
      {photos.map((photo, index) => (
        <img
          key={index}
          src={photo}
          alt={`Facility ${index + 1}`}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            index === currentIndex ? "opacity-100" : "opacity-0 absolute inset-0"
          } ${index === currentIndex ? "" : "hidden"}`}
        />
      ))}
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {photos.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                goToImage(idx);
              }}
              className={`w-2 h-2 rounded-full ${
                idx === currentIndex ? "bg-white" : "bg-gray-400"
              }`}
              aria-label={`Go to image ${idx + 1}`}
            />
          ))}
        </div>
      )}
      {/* Magnifying glass icon removed - no longer displayed on hover */}
    </div>
  );
}

function FacilitiesPageInner() {
  const [preview, setPreview] = useState<{ images: string[]; index: number } | null>(null);
  
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["strapi-facilities"],
    queryFn: async () => {
      const res = await fetch("/api/strapi/facilities", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as Facility[];
    },
  });

  const openPreview = (images: string[], index: number) => {
    setPreview({ images, index });
  };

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
            {/* Use the ImageSlider component with click handler */}
            <ImageSlider 
              photos={facility.photos} 
              onImageClick={(index) => openPreview(facility.photos, index)} 
            />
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

      {/* Preview Modal */}
      {preview && (
        <ImagePreviewModal
          images={preview.images}
          initialIndex={preview.index}
          onClose={() => setPreview(null)}
        />
      )}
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