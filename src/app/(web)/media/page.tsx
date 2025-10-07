// src/app/(web)/media/page.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { MediaItem } from "@/types/strapi"; // Ensure your MediaItem type includes the images array

// Define the updated MediaItem type to include the images array
// You might need to update your "@/types/strapi" file accordingly:
// export interface MediaItem {
//   id: number;
//   name: string;
//   url: string; // Primary URL
//   images: string[]; // Array of all image URLs for this item
//   alternativeText?: string;
//   text?: string;
// }

export default function MediaPage() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <MediaPageInner />
    </QueryClientProvider>
  );
}

function MediaPageInner() {
  const { data, isLoading, isError, error } = useQuery<MediaItem[]>({
    queryKey: ["strapi-media-items"],
    queryFn: async () => {
      const qs = new URLSearchParams();
      qs.set("pagination[pageSize]", "100"); // load up to 100
      qs.set("sort", "updatedAt:desc");

      const res = await fetch(`/api/strapi/media-items?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as MediaItem[]; // Ensure return type matches updated structure
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Media Library</h1>
        <p className="px-4 py-10 sm:px-6 text-sm text-gray-600">Loading…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Media Library</h1>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="text-red-700">
            {(error as Error)?.message || "Failed to load media."}
          </p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Media Library</h1>
        <div className="rounded-2xl bg-gray-50 p-12 text-center">
          <p className="text-gray-600">No media found.</p>
        </div>
      </div>
    );
  }

  // Filter items that have at least one image URL
  const items = data.filter((f) => Array.isArray(f.images) && f.images.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Media Library</h1>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {items.map((file) => (
          <li
            key={file.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1"
          >
            <div className="h-48 w-full overflow-hidden bg-gray-100 relative group">
              {/* Image Slider Component */}
              <ImageSlider images={Array.isArray(file.images) ? file.images : []} alt={file.alternativeText || file.name} />
            </div>
            <div className="p-5">
              {file.text && (
                <p className="mt-2 text-sm text-gray-600 line-clamp-2">{file.text}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Sub-component for the image slider
function ImageSlider({ images, alt }: { images: string[]; alt: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Function to go to the next image
  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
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
  }, [images.length]); // Re-initialize interval if the number of images changes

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

  if (images.length === 0) {
    return null; // Or a placeholder
  }

  return (
    <div 
      className="relative h-full w-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {images.map((imgUrl, index) => (
        <img
          key={index}
          src={imgUrl}
          alt={`${alt} - Image ${index + 1}`} // Provide specific alt text for each image
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            index === currentIndex ? "opacity-100" : "opacity-0"
          }`}
          loading="lazy"
          style={{ display: index === currentIndex ? 'block' : 'none' }} // Ensure only one image is visible at a time
        />
      ))}
      {/* Optional: Indicators/Dots */}
      {images.length > 1 && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {images.map((_, idx) => (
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