
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logAdminActivity } from '@/lib/adminActivityLogger';

// GET: Fetch announcement settings
export async function GET() {
    try {
        let announcement = await prisma.announcementBar.findUnique({
            where: { id: 'default' }
        });

        // Create default if not exists
        if (!announcement) {
            announcement = await prisma.announcementBar.create({
                data: {
                    id: 'default',
                    message: 'Get 20% OFF on Your First Order!',
                    buttonText: 'Claim Offer',
                    buttonLink: '/shop',
                    bgColor: '#a855f7',
                    textColor: '#ffffff',
                    isVisible: true
                }
            });
        }

        return NextResponse.json(announcement);
    } catch (error) {
        console.error('Error fetching announcement:', error);
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
    }
}

// PUT: Update announcement settings
export async function PUT(request) {
    try {
        const body = await request.json();
        const { message, buttonText, buttonLink, bgColor, textColor, isVisible } = body;

        const announcement = await prisma.announcementBar.upsert({
            where: { id: 'default' },
            update: {
                message,
                buttonText,
                buttonLink,
                bgColor,
                textColor,
                isVisible
            },
            create: {
                id: 'default',
                message,
                buttonText,
                buttonLink,
                bgColor,
                textColor,
                isVisible
            }
        });

        await logAdminActivity({
            request,
            action: 'Updated announcement bar',
            targetType: 'Announcement',
            targetId: 'default',
            details: { isVisible }
        })

        return NextResponse.json(announcement);
    } catch (error) {
        console.error('Error updating announcement:', error);
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
}
