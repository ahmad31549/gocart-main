import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function DELETE(request, { params }) {
    try {
        const { id } = await params
        
        // Prevent deleting self (integrity check)
        const requestorId = request.headers.get('x-admin-id')
        if (id === requestorId) {
            return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 })
        }

        const adminToDelete = await prisma.admin.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, role: true }
        })

        if (!adminToDelete) {
            return NextResponse.json({ error: 'Admin not found' }, { status: 404 })
        }

        await prisma.admin.delete({
            where: { id }
        })

        await logAdminActivity({
            request,
            action: 'Deleted admin',
            targetType: 'Admin',
            targetId: id,
            details: { name: adminToDelete.name, email: adminToDelete.email, role: adminToDelete.role }
        })

        return NextResponse.json({ message: 'Admin deleted successfully' }, { status: 200 })
    } catch (error) {
        console.error('Delete admin error:', error)
        return NextResponse.json({ error: 'Failed to delete admin' + error.message }, { status: 500 })
    }
}

export async function PATCH(request, { params }) {
    try {
        const { id } = await params
        const body = await request.json()
        const { isActive, role } = body

        const updateData = {}
        if (isActive !== undefined) updateData.isActive = isActive
        if (role) updateData.role = role

        const admin = await prisma.admin.update({
            where: { id },
            data: updateData
        })

        const { password: _, ...adminData } = admin

        await logAdminActivity({
            request,
            action: 'Updated admin',
            targetType: 'Admin',
            targetId: id,
            details: { isActive, role }
        })

        return NextResponse.json({ 
            message: 'Admin updated successfully', 
            admin: adminData 
        }, { status: 200 })

    } catch (error) {
         console.error('Update admin error:', error)
        return NextResponse.json({ error: 'Failed to update admin' }, { status: 500 })
    }
}
