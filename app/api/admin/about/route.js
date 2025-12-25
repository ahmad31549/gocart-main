import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function GET() {
    // Default structure to return if database query fails
    const defaultAbout = {
        id: "default",
        heroTitle: "About ROYAL&LUXURY DECORE",
        heroSubtitle: "Discover the art of timeless luxury",
        missionTitle: "Our Mission",
        missionContent: "Discover the art of timeless luxury with Royal Luxury Decor. We curate exceptional antique and vintage pieces that redefine opulent living.",
        missionQuote: "Elevate your home from beautiful to breathtaking.",
        values: [],
        whyChooseUs: [],
        location: "MOI mall F11 Markz 1st Floor Near by EQUATOR",
        businessHours: "11:00 AM to 11:00 PM (Daily)",
        mapEmbedUrl: ""
    }

    try {
        // Check if About model exists in Prisma client
        if (!prisma.about) {
            console.warn('About model not found in Prisma client. Returning default data.')
            return NextResponse.json({ about: defaultAbout }, { status: 200 })
        }

        const about = await prisma.about.findUnique({
            where: { id: "default" }
        })
        
        // If not found, return default structure
        if (!about) {
            return NextResponse.json({ about: defaultAbout }, { status: 200 })
        }
        
        return NextResponse.json({ about }, { status: 200 })
    } catch (error) {
        console.error('Fetch about error:', error)
        // Return default structure even on error so page can still load
        return NextResponse.json({ about: defaultAbout }, { status: 200 })
    }
}

export async function POST(request) {
    try {
        // Check if About model exists in Prisma client
        if (!prisma.about) {
            return NextResponse.json({ 
                error: 'About model not found in Prisma client. Please run: npx prisma generate',
                details: 'The Prisma client needs to be regenerated to include the About model.'
            }, { status: 500 })
        }

        const data = await request.json()
        
        // Ensure required fields have default values (required fields cannot be null)
        const aboutData = {
            id: "default",
            heroTitle: data.heroTitle?.toString() || "About ROYAL&LUXURY DECORE",
            heroSubtitle: data.heroSubtitle?.toString() || "Discover the art of timeless luxury",
            missionTitle: data.missionTitle?.toString() || null,
            missionContent: data.missionContent?.toString() || "",
            missionQuote: data.missionQuote?.toString() || "",
            values: Array.isArray(data.values) ? data.values : [],
            whyChooseUs: Array.isArray(data.whyChooseUs) ? data.whyChooseUs : [],
            location: data.location?.toString() || null,
            businessHours: data.businessHours?.toString() || null,
            mapEmbedUrl: data.mapEmbedUrl?.toString() || null
        }
        
        const about = await prisma.about.upsert({
            where: { id: "default" },
            update: aboutData,
            create: aboutData
        })
        
        // Revalidate pages that use the about page
        revalidatePath('/about', 'page')
        revalidatePath('/', 'layout')

        await logAdminActivity({
            request,
            action: 'Updated about page',
            targetType: 'About',
            targetId: 'default'
        })
        
        return NextResponse.json({ about, message: 'About page updated successfully' }, { status: 200 })

    } catch (error) {
        console.error('Update about error:', error)
        console.error('Error details:', error.message, error.stack)
        return NextResponse.json({ 
            error: 'Failed to update about page',
            details: error.message 
        }, { status: 500 })
    }
}

