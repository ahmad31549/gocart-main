import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
    const defaultContact = {
        id: 'default',
        heroTitle: 'Contact Us',
        heroSubtitle: "We'd love to hear from you. Get in touch with our team.",
        address: 'MOI mall F11 Markz 1st Floor Near by EQUATOR',
        phone: '+92 333 0542007',
        email: 'royalluxurydecor25@gmail.com',
        businessHours: 'Monday - Sunday\n11:00 AM - 11:00 PM',
        mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3319.5!2d72.989937!3d33.683060!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzPCsDQwJzU5LjAiTiA3MsKwNTknMjMuOCJF!5e0!3m2!1sen!2s!4v1234567890'
    }

    try {
        if (!prisma.contact) {
            console.warn('Contact model not found in Prisma client. Returning default data.')
            return NextResponse.json({ contact: defaultContact }, { status: 200 })
        }

        const contact = await prisma.contact.findUnique({
            where: { id: 'default' }
        })

        if (!contact) {
            return NextResponse.json({ contact: defaultContact }, { status: 200 })
        }

        return NextResponse.json({ contact }, { status: 200 })
    } catch (error) {
        console.error('Public contact fetch error:', error)
        return NextResponse.json({ contact: defaultContact }, { status: 200 })
    }
}











