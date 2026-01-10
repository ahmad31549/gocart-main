import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// Public API to get all categories (for homepage display)
export async function GET(request) {
    try {
        const categories = await prisma.category.findMany({
            select: {
                id: true,
                name: true,
                image: true
            },
            orderBy: {
                name: 'asc'
            }
        })

        return NextResponse.json(
            { categories },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch categories error:', error)
        return NextResponse.json(
            { categories: [] },
            { status: 200 }
        )
    }
}









