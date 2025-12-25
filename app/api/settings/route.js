import { NextResponse } from 'next/server'
import prisma from "@/lib/prisma"
import cache from "@/lib/cache"

const CACHE_KEY = 'website_settings'
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export async function GET() {
    try {
        // Check cache first
        const cached = cache.get(CACHE_KEY, CACHE_DURATION)
        if (cached) {
            return NextResponse.json({ settings: cached })
        }

        const settings = await prisma.websiteSettings.findFirst()

        // Default settings if none exist
        const defaultSettings = {
            siteTitlePart1: 'ROYAL&LUXURY',
            siteTitlePart2: 'DECORE',
            siteTitleColor1: '#1e293b',
            siteTitleColor2: '#dc2626',
            siteLogo: '/logo.png',
            siteFavicon: '/favicon.ico',
            metaTitle: 'ROYAL&LUXURY DECORE',
            metaDescription: 'Your ultimate destination for luxury home decor'
        }

        const finalSettings = { ...defaultSettings, ...(settings || {}) }
        
        // Update cache
        cache.set(CACHE_KEY, finalSettings)

        return NextResponse.json({ settings: finalSettings })
    } catch (error) {
        console.error('Settings API error:', error)
        // Return cached data or defaults on error
        const cached = cache.get(CACHE_KEY)
        return NextResponse.json({ 
            settings: cached || {
                siteTitlePart1: 'ROYAL&LUXURY',
                siteTitlePart2: 'DECORE',
                siteTitleColor1: '#1e293b',
                siteTitleColor2: '#dc2626',
                siteLogo: '/logo.png',
                siteFavicon: '/favicon.ico',
                metaTitle: 'ROYAL&LUXURY DECORE',
                metaDescription: 'Your ultimate destination for luxury home decor'
            }
        })
    }
}