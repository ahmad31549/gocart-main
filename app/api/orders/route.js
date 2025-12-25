import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Helper to generate ID if crypto is missing (polyfilled or custom)
const generateId = () => {
    return Date.now().toString();
}

export async function POST(request) {
    try {
        const body = await request.json()
        const { items, address, totalPrice, paymentMethod } = body

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'No items in cart' }, { status: 400 })
        }

        if (!address) {
            return NextResponse.json({ error: 'Delivery address is required' }, { status: 400 })
        }

        // 1. Resolve User
        let userId = null
        const userEmail = address.email || 'guest@example.com' 
        
        let user = await prisma.user.findUnique({
            where: { email: userEmail }
        })

        if (!user) {
            user = await prisma.user.create({
                data: {
                    id: generateId(), 
                    name: address.name || 'Guest User',
                    email: userEmail,
                    password: 'guest_password_123',
                    image: '',
                    isBlocked: false
                }
            })
        }
        userId = user.id

        // 2. Resolve Address
        let addressId = address.id
        
        if (!addressId) {
            const newAddress = await prisma.address.create({
                data: {
                    userId: userId,
                    name: address.name,
                    email: address.email,
                    street: address.street || address.address || '',
                    city: address.city,
                    state: address.state,
                    zip: address.zip,
                    country: address.country || 'Pakistan',
                    phone: address.phone || ''
                }
            })
            addressId = newAddress.id
        }

        // 3. Create Order
        const order = await prisma.order.create({
            data: {
                userId: userId,
                addressId: addressId,
                total: totalPrice,
                paymentMethod: paymentMethod,
                status: 'ORDER_PLACED',
                isPaid: false,
                shippingCost: 0,
                orderItems: {
                    create: items.map(item => ({
                        productId: item.id || item.productId,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            }
        })

        return NextResponse.json({ 
            success: true, 
            message: 'Order placed successfully',
            order: order
        }, { status: 201 })

    } catch (error) {
        console.error('Order creation error:', error)
        return NextResponse.json({ error: 'Failed to place order', details: error.message }, { status: 500 })
    }
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')
        const email = searchParams.get('email')
        const status = searchParams.get('status')
        
        const where = {}
        
        if (userId || email) {
            where.OR = [
                userId ? { userId: userId } : {},
                email ? { address: { email: email } } : {}
            ].filter(condition => Object.keys(condition).length > 0)
        }
        
        if (status) where.status = status

        const orders = await prisma.order.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                address: true,
                orderItems: {
                    include: {
                        product: { select: { id: true, name: true, images: true } }
                    }
                }
            },
            take: 20
        })

        return NextResponse.json({ orders }, { status: 200 })
    } catch (error) {
        console.error('Fetch user orders error:', error)
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
    }
}
