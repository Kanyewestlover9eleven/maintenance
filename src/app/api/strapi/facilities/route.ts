// src/app/api/strapi/facilities/route.ts
import { strapiGet, strapiImg } from '@/lib/strapi';

export const runtime = "nodejs";

export async function GET() {
  try {
    // Fetch facilities and populate the 'cover' field
    const response: { data?: any[] } = await strapiGet('/api/facilities?populate=cover&sort=publishedAt:desc&pagination[pageSize]=100');
    
    const facilities = (response?.data ?? []).map((item: any) => {
      // Handle the 'cover' field - Strapi returns it directly as an array of image objects
      let photos: string[] = [];
      
      // Check if 'cover' exists and is an array
      if (item.cover && Array.isArray(item.cover)) {
          // Map over each image object in the array
          const mappedUrls = item.cover.map((imgData: any) => {
            // imgData contains the image properties like url and formats
            const url = imgData.formats?.large?.url || imgData.formats?.medium?.url || imgData.url || "";
            // Apply the strapiImg helper to construct the full URL (returns string | null)
            return strapiImg(url); 
          });
          // Filter out any null or empty URLs, then assign the remaining strings to photos
          // Use type predicate to tell TS the resulting array is string[]
          photos = mappedUrls.filter((url: any): url is string => !!url);
      }
      
      // If no images were found from the 'cover' field, add a placeholder
      if (photos.length === 0) {
        const placeholderUrl = strapiImg("/placeholder.jpg"); // Use strapiImg helper if needed
        if (placeholderUrl) photos.push(placeholderUrl); // Add only if it's not null
      }

      // Convert rich text description to plain text (if needed)
      let description = null;
      if (item.description) {
        if (typeof item.description === 'string') {
          description = item.description;
        } else if (Array.isArray(item.description)) {
          description = item.description
            .map((block: any) => {
              if (block.type === 'paragraph' && block.children) {
                return block.children.map((child: any) => child.text || '').join('');
              }
              return '';
            })
            .filter((text: string) => text.trim() !== '')
            .join(' ');
        }
      }
      
      return {
        id: item.id,
        slug: item.slug || "",
        name: item.name || "Unnamed Facility",
        description: description || null,
        photos: photos, // Return the array of processed photo URLs (frontend expects this name)
        ctaLabel: item.ctaLabel || "Book Now",
        ctaUrl: (item.bookingUrl || "#").trim(), // Remove extra spaces
      };
    });

    return new Response(JSON.stringify(facilities), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error: any) {
    console.error("Facilities API Error:", error);
    return new Response(JSON.stringify({ 
      error: "Internal server error",
      message: error?.message || "Unknown error"
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}