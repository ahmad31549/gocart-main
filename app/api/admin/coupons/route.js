import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logAdminActivity } from '@/lib/adminActivityLogger';

// GET: Fetch all coupons
export async function GET(request) {
    try {
        const coupons = await prisma.coupon.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(coupons);
    } catch (error) {
        console.error("Coupons Fetch Error:", error);
        return NextResponse.json({ error: "Failed to fetch coupons" }, { status: 500 });
    }
}

// POST: Create a new coupon
export async function POST(request) {
    try {
        const body = await request.json();
        const { code, description, discount, discountType, expiresAt, isPublic, forNewUser } = body;

        // Validation
        if (!code || !discount || !expiresAt) {
             return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Check if exists
        const existing = await prisma.coupon.findUnique({ where: { code } });
        if (existing) {
             return NextResponse.json({ error: "Code already exists" }, { status: 400 });
        }

        const coupon = await prisma.coupon.create({
            data: {
                code: code.toUpperCase(),
                description: description || '',
                discount: parseFloat(discount),
                discountType: discountType || 'percentage',
                expiresAt: new Date(expiresAt),
                isPublic: isPublic || false,
                forNewUser: forNewUser || false
            }
        });

        await logAdminActivity({
            request,
            action: 'Created coupon',
            targetType: 'Coupon',
            targetId: coupon.code,
            details: { discount: coupon.discount, discountType: coupon.discountType, expiresAt: coupon.expiresAt?.toISOString?.() }
        });

        return NextResponse.json(coupon);
    } catch (error) {
        console.error("Coupon Create Error:", error);
        return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 });
    }
}

// DELETE: Remove coupon
export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get('code');

        if (!code) {
             return NextResponse.json({ error: "Code is required" }, { status: 400 });
        }

        const coupon = await prisma.coupon.findUnique({ where: { code } })
        if (!coupon) {
            return NextResponse.json({ error: "Coupon not found" }, { status: 404 })
        }

        await prisma.coupon.delete({ where: { code } });

        await logAdminActivity({
            request,
            action: 'Deleted coupon',
            targetType: 'Coupon',
            targetId: code,
            details: { discount: coupon.discount, discountType: coupon.discountType }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Coupon Delete Error:", error);
        return NextResponse.json({ error: "Failed to delete coupon" }, { status: 500 });
    }
}
