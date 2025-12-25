import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function GET() {
    // Default structure to return if database query fails
    const defaultContact = {
        id: "default",
        heroTitle: "Contact Us",
        heroSubtitle: "We'd love to hear from you. Get in touch with our team.",
        address: "MOI mall F11 Markz 1st Floor Near by EQUATOR",
        phone: "+92 333 0542007",
        email: "royalluxurydecor25@gmail.com",
        businessHours: "Monday - Sunday\n11:00 AM - 11:00 PM",
        mapEmbedUrl: ""
    }

    try {
        // Check if Contact model exists in Prisma client
        if (!prisma.contact) {
            console.warn('Contact model not found in Prisma client. Returning default data.')
            return NextResponse.json({ contact: defaultContact }, { status: 200 })
        }

        const contact = await prisma.contact.findUnique({
            where: { id: "default" }
        })
        
        // If not found, return default structure
        if (!contact) {
            return NextResponse.json({ contact: defaultContact }, { status: 200 })
        }
        
        return NextResponse.json({ contact }, { status: 200 })
    } catch (error) {
        console.error('Fetch contact error:', error)
        // Return default structure even on error so page can still load
        return NextResponse.json({ contact: defaultContact }, { status: 200 })
    }
}

export async function POST(request) {
    try {
        // Check if Contact model exists in Prisma client
        if (!prisma.contact) {
            return NextResponse.json({ 
                error: 'Contact model not found in Prisma client. Please run: npx prisma generate',
                details: 'The Prisma client needs to be regenerated to include the Contact model.'
            }, { status: 500 })
        }

        const data = await request.json()
        
        // Ensure required fields have default values (required fields cannot be null)
        const contactData = {
            id: "default",
            heroTitle: data.heroTitle?.toString() || "Contact Us",
            heroSubtitle: data.heroSubtitle?.toString() || "We'd love to hear from you. Get in touch with our team.",
            address: data.address?.toString() || null,
            phone: data.phone?.toString() || null,
            email: data.email?.toString() || null,
            businessHours: data.businessHours?.toString() || null,
            mapEmbedUrl: data.mapEmbedUrl?.toString() || null
        }
        
        const contact = await prisma.contact.upsert({
            where: { id: "default" },
            update: contactData,
            create: contactData
        })
        
        // Revalidate pages that use the contact page
        revalidatePath('/contact', 'page')
        revalidatePath('/', 'layout')

        await logAdminActivity({
            request,
            action: 'Updated contact page',
            targetType: 'Contact',
            targetId: 'default'
        })
        
        return NextResponse.json({ contact, message: 'Contact page updated successfully' }, { status: 200 })

    } catch (error) {
        console.error('Update contact error:', error)
        console.error('Error details:', error.message, error.stack)
        return NextResponse.json({ 
            error: 'Failed to update contact page',
            details: error.message 
        }, { status: 500 })
    }
}

