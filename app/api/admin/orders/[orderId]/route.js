import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function PUT(request, context) {
    try {
        const { orderId } = await context.params
        const body = await request.json()
        const { status } = body

        if (!status) {
             return NextResponse.json({ error: 'Status is required' }, { status: 400 })
        }

        const updatedOrder = await prisma.order.update({
            where: { id: orderId },
            data: { status }
        })

        await logAdminActivity({
            request,
            action: 'Updated order status',
            targetType: 'Order',
            targetId: orderId,
            details: { status }
        })

        return NextResponse.json({ success: true, order: updatedOrder }, { status: 200 })
    } catch (error) {
        console.error('Update order status error:', error)
        return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 })
    }
}

export async function DELETE(request, context) {
    try {
        const { orderId } = await context.params
        
        const existingOrder = await prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, status: true, total: true, userId: true }
        })

        if (!existingOrder) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 })
        }

        await prisma.order.delete({ where: { id: orderId } })

        await logAdminActivity({
            request,
            action: 'Deleted order',
            targetType: 'Order',
            targetId: orderId,
            details: { status: existingOrder.status, total: existingOrder.total }
        })

        return NextResponse.json({ success: true, message: 'Order deleted' }, { status: 200 })
    } catch (error) {
        console.error('Delete order error:', error)
        return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 })
    }
}
