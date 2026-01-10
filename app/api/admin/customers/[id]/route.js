import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'

// Block/Unblock customer
export async function PATCH(request, context) {
    try {
        const { id } = await context.params
        const { isBlocked } = await request.json()

        const customer = await prisma.user.update({
            where: { id },
            data: { isBlocked: isBlocked ?? false },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                isBlocked: true
            }
        })

        await logAdminActivity({
            request,
            action: isBlocked ? 'Blocked customer' : 'Unblocked customer',
            targetType: 'Customer',
            targetId: id,
            details: { name: customer.name, email: customer.email }
        })

        return NextResponse.json(
            { 
                message: isBlocked ? 'Customer blocked' : 'Customer unblocked',
                customer 
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Update customer error:', error)
        return NextResponse.json(
            { error: 'Failed to update customer' },
            { status: 500 }
        )
    }
}

// Get customer details with orders
export async function GET(request, context) {
    try {
        const { id } = await context.params

        const customer = await prisma.user.findUnique({
            where: { id },
            include: {
                buyerOrders: {
                    include: {
                        orderItems: {
                            include: {
                                product: {
                                    select: {
                                        id: true,
                                        name: true,
                                        images: true,
                                        price: true,
                                        mrp: true
                                    }
                                }
                            },
                            orderBy: {
                                productId: 'asc'
                            }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        })

        if (!customer) {
            return NextResponse.json(
                { error: 'Customer not found' },
                { status: 404 }
            )
        }

        return NextResponse.json(
            { customer },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch customer error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch customer' },
            { status: 500 }
        )
    }
}

