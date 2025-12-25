import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST: Validate and get coupon details
export async function POST(request) {
  try {
    const body = await request.json();
    const { code, userId, isNewUser } = body;

    if (!code) {
      return NextResponse.json({ 
        success: false, 
        error: "Coupon code is required" 
      }, { status: 400 });
    }

    // Find coupon by code
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() }
    });

    if (!coupon) {
      return NextResponse.json({ 
        success: false, 
        error: "Invalid coupon code" 
      }, { status:404 });
    }

    // Check if coupon has expired
    const now = new Date();
    const expiresAt = new Date(coupon.expiresAt);
    
    if (expiresAt < now) {
      return NextResponse.json({ 
        success: false, 
        error: "This coupon has expired" 
      }, { status: 400 });
    }

    // Check if coupon is public
    if (!coupon.isPublic) {
      return NextResponse.json({ 
        success: false, 
        error: "This coupon is not available" 
      }, { status: 400 });
    }

    // Check if coupon is for new users only
    if (coupon.forNewUser && !isNewUser) {
      return NextResponse.json({ 
        success: false, 
        error: "This coupon is only for new users" 
      }, { status: 400 });
    }

    // Check if coupon is for members only (if userId is provided)
    if (coupon.forMember && !userId) {
      return NextResponse.json({ 
        success: false, 
        error: "This coupon is only for registered members" 
      }, { status: 400 });
    }

    // Return valid coupon
    return NextResponse.json({ 
      success: true, 
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discount: coupon.discount,
        discountType: coupon.discountType,
        forNewUser: coupon.forNewUser,
        forMember: coupon.forMember
      }
    });
  } catch (error) {
    console.error("Error validating coupon:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to validate coupon" 
    }, { status: 500 });
  }
}




