import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Cache footer for 15 minutes
let cachedFooter = null
let cacheTime = 0
const CACHE_DURATION = 15 * 60 * 1000 // 15 minutes

export async function GET() {
    try {
        // Return cached footer if still valid
        const now = Date.now()
        if (cachedFooter && (now - cacheTime) < CACHE_DURATION) {
            return NextResponse.json({ footer: cachedFooter }, { status: 200 })
        }

        const footer = await prisma.footer.findUnique({
            where: { id: "default" }
        })
        
        // Update cache
        cachedFooter = footer
        cacheTime = now
        
        return NextResponse.json({ footer }, { status: 200 })
    } catch (error) {
        console.error('Fetch footer error:', error)
        // Return cached data or null on error
        return NextResponse.json({ footer: cachedFooter || null }, { status: 200 })
    }
}