// app/api/blast/preview/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const runtime = "nodejs";
const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { filters } = await request.json();
    
    // Build Prisma where clause from filters
    const where: any = { 
      status: { not: 'DECEASED' },
      // ✅ Check BOTH email fields - member must have at least one
      OR: [
        { email: { not: null } },
        { addressEmail: { not: null } }
      ]
    };
    
    if (filters && Array.isArray(filters)) {
      filters.forEach(filter => {
        const { field, operator, value } = filter;
        if (!field || !value) return;
        
        switch (operator) {
          case 'equals':
            where[field] = value;
            break;
          case 'contains':
            where[field] = { contains: value, mode: 'insensitive' };
            break;
          case 'startsWith':
            where[field] = { startsWith: value, mode: 'insensitive' };
            break;
          case 'endsWith':
            where[field] = { endsWith: value, mode: 'insensitive' };
            break;
          case 'notEquals':
            where[field] = { not: value };
            break;
        }
      });
    }
    
    const count = await prisma.contractor.count({ where });
    
    return Response.json({ count });
  } catch (error) {
    console.error('Error in preview endpoint:', error);
    return Response.json({ 
      count: 0,
      error: 'Failed to fetch member count'
    }, { status: 500 });
  }
}