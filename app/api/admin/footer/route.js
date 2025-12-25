import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function GET() {
    try {
        const footer = await prisma.footer.findUnique({
            where: { id: "default" }
        })
        
        // If not found (shouldn't happen due to seed, but safe fallback), return null
        return NextResponse.json({ footer }, { status: 200 })
    } catch (error) {
        console.error('Fetch footer error:', error)
        return NextResponse.json({ error: 'Failed to fetch footer settings' }, { status: 500 })
    }
}

export async function POST(request) {
    try {
        const data = await request.json()
        
        // Basic validation or sanitization could go here
        
        const footer = await prisma.footer.upsert({
            where: { id: "default" },
            update: data,
            create: { id: "default", ...data }
        })
        
        // Revalidate pages that use the footer
        revalidatePath('/', 'layout') 

        await logAdminActivity({
            request,
            action: 'Updated footer',
            targetType: 'Footer',
            targetId: 'default'
        })
        
        return NextResponse.json({ footer, message: 'Footer updated successfully' }, { status: 200 })

    } catch (error) {
        console.error('Update footer error:', error)
        return NextResponse.json({ error: 'Failed to update footer settings' }, { status: 500 })
    }
}
