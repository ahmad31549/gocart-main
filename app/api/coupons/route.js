import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET: Fetch all coupons
export async function GET() {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, coupons });
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch coupons" }, { status: 500 });
  }
}

// POST: Create a new coupon
export async function POST(request) {
  try {
    const body = await request.json();
    const { code, description, discount, discountType, forNewUser, forMember, isPublic, expiresAt } = body;

    // Basic validation
    if (!code || !description || !discount || !expiresAt) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // Check if code already exists
    const existingCoupon = await prisma.coupon.findUnique({
      where: { code }
    });

    if (existingCoupon) {
      return NextResponse.json({ success: false, error: "Coupon code already exists" }, { status: 409 });
    }

    const newCoupon = await prisma.coupon.create({
      data: {
        code,
        description,
        discount: parseFloat(discount),
        discountType: discountType || 'percentage',
        forNewUser: forNewUser || false,
        forMember: forMember || false, // Add this if you want to support it
        isPublic: isPublic || false,
        expiresAt: new Date(expiresAt)
      }
    });

    return NextResponse.json({ success: true, coupon: newCoupon });
  } catch (error) {
    console.error("Error creating coupon:", error);
    return NextResponse.json({ success: false, error: "Failed to create coupon" }, { status: 500 });
  }
}

// DELETE: Delete a coupon by code
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.json({ success: false, error: "Coupon code is required" }, { status: 400 });
    }

    await prisma.coupon.delete({
      where: { code }
    });

    return NextResponse.json({ success: true, message: "Coupon deleted successfully" });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return NextResponse.json({ success: false, error: "Failed to delete coupon" }, { status: 500 });
  }
}
