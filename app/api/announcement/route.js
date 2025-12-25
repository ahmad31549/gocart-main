import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const announcement = await prisma.announcementBar.findUnique({
            where: { id: 'default' }
        });

        if (!announcement) {
            return NextResponse.json({ isVisible: false });
        }

        return NextResponse.json(announcement);
    } catch (error) {
        console.error('Error fetching public announcement:', error);
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
    }
}
