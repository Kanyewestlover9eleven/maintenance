// src/app/api/strapi/facilities/route.ts
import { strapiGet, strapiImg } from '@/lib/strapi';

export const runtime = "nodejs";

export async function GET() {
  try {
    // Use the strapiGet helper - tell TypeScript we expect an object with data property
    const response: { data?: any[] } = await strapiGet('/api/facilities?populate=cover&sort=publishedAt:desc&pagination[pageSize]=100');
    
    const facilities = (response?.data ?? []).map((item: any) => {
      // Handle cover image using the strapiImg helper
      let photo = "";
      if (item.cover) {
        // Try to get the largest available format
        const photoUrl = item.cover.formats?.large?.url || item.cover.formats?.medium?.url || item.cover.url || "";
        photo = strapiImg(photoUrl) || "";
      }
      
      // Convert rich text description to plain text (if needed)
      let description = null;
      if (item.description) {
        if (typeof item.description === 'string') {
          description = item.description;
        } else if (Array.isArray(item.description)) {
          // Handle rich text blocks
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
        photo: photo,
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