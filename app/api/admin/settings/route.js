import { NextResponse } from 'next/server'
import prisma from "@/lib/prisma"
import { logAdminActivity } from '@/lib/adminActivityLogger'
import { revalidatePath } from 'next/cache'
import { unlink } from 'fs/promises'
import path from 'path'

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

async function deleteOldFile(fileUrl) {
    if (!fileUrl || !fileUrl.startsWith('/uploads/')) return
    
    try {
        const filePath = path.join(process.cwd(), 'public', fileUrl)
        await unlink(filePath)
        console.log(`Deleted old file: ${filePath}`)
    } catch (error) {
        console.error(`Error deleting file ${fileUrl}:`, error)
    }
}

export async function PUT(request) {
    try {
        const body = await request.json()
        const { siteTitlePart1, siteTitlePart2, siteTitleColor1, siteTitleColor2, siteLogo, siteFavicon, metaTitle, metaDescription } = body

        const oldSettings = await prisma.websiteSettings.findFirst()
        let settings

        if (oldSettings) {
            // Check if logo or favicon changed
            if (oldSettings.siteLogo && oldSettings.siteLogo !== siteLogo) {
                await deleteOldFile(oldSettings.siteLogo)
            }
            if (oldSettings.siteFavicon && oldSettings.siteFavicon !== siteFavicon && oldSettings.siteFavicon !== '/favicon.ico') {
                await deleteOldFile(oldSettings.siteFavicon)
            }

            settings = await prisma.websiteSettings.update({
                where: { id: oldSettings.id },
                data: { siteTitlePart1, siteTitlePart2, siteTitleColor1, siteTitleColor2, siteLogo, siteFavicon, metaTitle, metaDescription }
            })
        } else {
            settings = await prisma.websiteSettings.create({
                data: { siteTitlePart1, siteTitlePart2, siteTitleColor1, siteTitleColor2, siteLogo, siteFavicon, metaTitle, metaDescription }
            })
        }

        revalidatePath('/')
        revalidatePath('/admin/settings')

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
