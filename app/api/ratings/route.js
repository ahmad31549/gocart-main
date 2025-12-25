import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request) {
    try {
        const { orderId, productId, rating, review, userId, email: reqEmail } = await request.json()

        // 1. Basic Validation
        if (!orderId || !productId || !rating || (!userId && !reqEmail)) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 })
        }

        // 2. Verify Order Exists
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { 
                orderItems: true,
                address: true 
            }
        })

        if (!order) {
            return NextResponse.json({ message: 'Order not found' }, { status: 404 })
        }

        // 3. Resolve actual user from DB to ensure valid foreign key
        let activeUser = await prisma.user.findUnique({
            where: { id: userId }
        })

        // If not found by ID, try finding by email (handles stale frontend sessions)
        const checkEmail = reqEmail || order.address?.email;
        if (!activeUser && checkEmail) {
            // Fetch users with matching email (case-insensitive)
            const users = await prisma.user.findMany({
                where: { 
                    email: checkEmail
                }
            })
            activeUser = users[0] || null;
        }

        if (!activeUser) {
            console.error('User not found for ID:', userId, 'or Email:', checkEmail);
            return NextResponse.json({ message: 'User not found' }, { status: 404 })
        }

        // 4. Authorization Check
        const orderEmail = order.address?.email?.toLowerCase();
        const userEmail = activeUser.email?.toLowerCase();
        
        const isOwner = (order.userId === activeUser.id) || (orderEmail && userEmail && orderEmail === userEmail);

        if (!isOwner) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
        }

        if (order.status !== 'DELIVERED') {
            return NextResponse.json({ message: 'Order must be delivered before rating' }, { status: 400 })
        }

        // 5. Verify Product is in Order
        const isProductInOrder = order.orderItems.some(item => item.productId === productId)
        if (!isProductInOrder) {
            return NextResponse.json({ message: 'Product is not part of this order' }, { status: 400 })
        }

        // 6. Create Rating with VALID userId
        const newRating = await prisma.rating.create({
            data: {
                rating: parseInt(rating),
                review: review || '',
                userId: activeUser.id,
                productId,
                orderId
            }
        })

        return NextResponse.json({ rating: newRating }, { status: 201 })

    } catch (error) {
        console.error('Error creating rating:', error)
        if (error.code === 'P2002') {
             return NextResponse.json({ message: 'You have already rated this product for this order' }, { status: 409 })
        }
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
    }
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        let userId = searchParams.get('userId')
        const email = searchParams.get('email')
        const productId = searchParams.get('productId')
        const admin = searchParams.get('admin')

        // If email is provided but userId lookup might be stale, resolve actual userId from email
        if (email && !admin && !productId) {
            const users = await prisma.user.findMany({
                where: { email: email }
            })
            if (users.length > 0) {
                // Get all ratings for all users with this email (in case of duplicates)
                const userIds = users.map(u => u.id)
                const ratings = await prisma.rating.findMany({
                    where: {
                        userId: { in: userIds }
                    },
                    include: {
                        user: { select: { name: true, image: true } },
                        product: { select: { name: true, images: true } }
                    },
                    orderBy: { createdAt: 'desc' }
                })
                return NextResponse.json({ ratings }, { status: 200 })
            }
        }

        const where = {}
        if (userId) where.userId = userId
        if (productId) where.productId = productId

        if (!userId && !productId && !admin) {
             return NextResponse.json({ message: 'UserId or ProductId required' }, { status: 400 })
        }

        const ratings = await prisma.rating.findMany({
            where,
            include: {
                user: { select: { name: true, image: true } },
                product: { select: { name: true, images: true } }
            },
            orderBy: { createdAt: 'desc' }
        })

        return NextResponse.json({ ratings }, { status: 200 })
    } catch (error) {
        console.error('Error fetching ratings:', error)
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
    }
}

export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')
        if (!id) return NextResponse.json({ message: 'ID required' }, { status: 400 })
        await prisma.rating.delete({ where: { id } })
        return NextResponse.json({ message: 'Deleted successfully' }, { status: 200 })
    } catch (error) {
        console.error('Error deleting rating:', error)
        return NextResponse.json({ message: 'Error deleting rating' }, { status: 500 })
    }
}

export async function PATCH(request) {
    try {
        const body = await request.json()
        const { id, rating, review } = body
        if (!id) return NextResponse.json({ message: 'ID required' }, { status: 400 })
        const updated = await prisma.rating.update({
            where: { id },
            data: {
                rating: rating ? parseInt(rating) : undefined,
                review
            }
        })
        return NextResponse.json({ rating: updated }, { status: 200 })
    } catch (error) {
        console.error('Error updating rating:', error)
        return NextResponse.json({ message: 'Error updating rating' }, { status: 500 })
    }
}
