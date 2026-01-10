import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const banners = await prisma.banner.findMany({
            where: {
                isActive: true
            }
        })

        return NextResponse.json({ banners }, { status: 200 })
    } catch (error) {
        console.error('Fetch public banners error:', error)
        return NextResponse.json({ banners: [] }, { status: 200 })
    }
}