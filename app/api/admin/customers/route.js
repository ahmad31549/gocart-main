import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request) {
    try {
        // Fetch all customers with their order count
        const customers = await prisma.user.findMany({
            include: {
                buyerOrders: {
                    select: {
                        id: true
                    }
                }
            }
        })

        // Sort by createdAt if available, otherwise by email
        customers.sort((a, b) => {
            if (a.createdAt && b.createdAt) {
                return new Date(b.createdAt) - new Date(a.createdAt)
            }
            return a.email.localeCompare(b.email)
        })

        // Format customers with order count
        const formattedCustomers = customers.map(customer => ({
            id: customer.id,
            name: customer.name,
            email: customer.email,
            image: customer.image,
            isBlocked: customer.isBlocked,
            totalOrders: customer.buyerOrders?.length || 0,
            createdAt: customer.createdAt
        }))

        return NextResponse.json(
            { customers: formattedCustomers },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch customers error:', error)
        
        // Check for specific Prisma errors
        if (error.code === 'P1001') {
            return NextResponse.json(
                { 
                    error: 'Database connection failed',
                    message: 'Cannot reach database server. Please check your database connection.'
                },
                { status: 500 }
            )
        }
        
        if (error.code === 'P2002') {
            return NextResponse.json(
                { 
                    error: 'Database constraint violation',
                    message: error.message
                },
                { status: 400 }
            )
        }
        
        return NextResponse.json(
            { 
                error: 'Failed to fetch customers',
                message: error.message || 'Unknown error occurred',
                code: error.code,
                details: process.env.NODE_ENV === 'development' ? error.stack : undefined
            },
            { status: 500 }
        )
    }
}

