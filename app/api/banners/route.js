import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Cache banners for 10 minutes to reduce database load
let cachedBanners = null
let cacheTime = 0
const CACHE_DURATION = 10 * 60 * 1000 // 10 minutes

export async function GET() {
    try {
        // Return cached banners if still valid
        const now = Date.now()
        if (cachedBanners && (now - cacheTime) < CACHE_DURATION) {
            return NextResponse.json({ banners: cachedBanners }, { status: 200 })
        }

        const banners = await prisma.banner.findMany({
            where: {
                isActive: true
            }
        })

        // Update cache
        cachedBanners = banners
        cacheTime = now

        return NextResponse.json({ banners }, { status: 200 })
    } catch (error) {
        console.error('Fetch public banners error:', error)
        // Return empty array or cached data instead of error
        return NextResponse.json({ banners: cachedBanners || [] }, { status: 200 })
    }
}