import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const footer = await prisma.footer.findUnique({
            where: { id: "default" }
        })
        
        return NextResponse.json({ footer }, { status: 200 })
    } catch (error) {
        console.error('Fetch footer error:', error)
        return NextResponse.json({ footer: null }, { status: 500 })
    }
}