import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Cache categories for 10 minutes to reduce database load
let cachedCategories = null
let cacheTime = 0
const CACHE_DURATION = 10 * 60 * 1000 // 10 minutes

// Public API to get all categories (for homepage display)
export async function GET(request) {
    try {
        // Return cached categories if still valid
        const now = Date.now()
        if (cachedCategories && (now - cacheTime) < CACHE_DURATION) {
            return NextResponse.json(
                { categories: cachedCategories },
                { status: 200 }
            )
        }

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

        // Update cache
        cachedCategories = categories
        cacheTime = now

        return NextResponse.json(
            { categories },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch categories error:', error)
        // Return empty array instead of error to prevent frontend breaking
        return NextResponse.json(
            { categories: cachedCategories || [] },
            { status: 200 }
        )
    }
}









