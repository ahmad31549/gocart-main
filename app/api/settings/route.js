import { NextResponse } from 'next/server'
import prisma from "@/lib/prisma"

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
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
        
        return NextResponse.json({ settings: finalSettings })
    } catch (error) {
        console.error('Settings API error:', error)
        return NextResponse.json({ 
            settings: {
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