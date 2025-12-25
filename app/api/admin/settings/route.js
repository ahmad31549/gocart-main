import { NextResponse } from 'next/server'
import prisma from "@/lib/prisma"
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function GET() {
    try {
        let settings = await prisma.websiteSettings.findFirst()
        
        if (!settings) {
            settings = await prisma.websiteSettings.create({
                data: {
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

        return NextResponse.json({ settings: { ...settings, siteFavicon: settings.siteFavicon || '/favicon.ico' } })
    } catch (error) {
        console.error("Settings GET Error:", error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function PUT(request) {
    try {
        const body = await request.json()
        const { siteTitlePart1, siteTitlePart2, siteTitleColor1, siteTitleColor2, siteLogo, siteFavicon, metaTitle, metaDescription } = body

        let settings = await prisma.websiteSettings.findFirst()

        if (settings) {
            settings = await prisma.websiteSettings.update({
                where: { id: settings.id },
                data: { siteTitlePart1, siteTitlePart2, siteTitleColor1, siteTitleColor2, siteLogo, siteFavicon, metaTitle, metaDescription }
            })
        } else {
            settings = await prisma.websiteSettings.create({
                data: { siteTitlePart1, siteTitlePart2, siteTitleColor1, siteTitleColor2, siteLogo, siteFavicon, metaTitle, metaDescription }
            })
        }

        await logAdminActivity({
            request,
            action: 'Updated website settings',
            targetType: 'Settings',
            targetId: settings.id
        })

        return NextResponse.json({ success: true, settings })
    } catch (error) {
        console.error("Settings PUT Error:", error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
