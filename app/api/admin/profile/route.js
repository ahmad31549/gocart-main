import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { logAdminActivity } from '@/lib/adminActivityLogger'

// Get Admin Profile
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'Admin ID is required' }, { status: 400 })
        }

        const admin = await prisma.admin.findUnique({
            where: { id }
        })

        if (!admin) {
            return NextResponse.json({ error: 'Admin not found' }, { status: 404 })
        }

        // Remove password from response
        const { password: _, ...adminData } = admin

        return NextResponse.json({ admin: adminData }, { status: 200 })

    } catch (error) {
        console.error('Fetch profile error:', error)
        return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
    }
}

// Update Admin Profile
export async function PUT(request) {
    try {
        const body = await request.json()
        const { id, name, email, currentPassword, newPassword } = body

        if (!id) {
            return NextResponse.json({ error: 'Admin ID is required' }, { status: 400 })
        }

        const admin = await prisma.admin.findUnique({
            where: { id }
        })

        if (!admin) {
            return NextResponse.json({ error: 'Admin not found' }, { status: 404 })
        }

        // If provided, verify current password (required for security if we had sessions, but here it's our main check)
        // We SHOULD require current password for any update to Auth data like email/password.
        // For Name update only, maybe we can skip? 
        // Let's require current password for ANY update to simple verify identity since we lack session.
        if (!currentPassword) {
            return NextResponse.json({ error: 'Current password is required to save changes' }, { status: 400 })
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, admin.password)
        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Incorrect current password' }, { status: 401 })
        }

        // Prepare update data
        const updateData = { name }

        // Handle Email Update
        if (email && email !== admin.email) {
            // Check if email already taken
            const existingEmail = await prisma.admin.findUnique({
                where: { email }
            })
            if (existingEmail) {
                return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
            }
            updateData.email = email
        }

        // Handle Password Update
        if (newPassword) {
            if (newPassword.length < 6) {
                return NextResponse.json({ error: 'New password must be at least 6 characters' }, { status: 400 })
            }
            const hashedPassword = await bcrypt.hash(newPassword, 10)
            updateData.password = hashedPassword
        }

        const updatedAdmin = await prisma.admin.update({
            where: { id },
            data: updateData
        })

        // Remove password
        const { password: _, ...responseData } = updatedAdmin

        await logAdminActivity({
            request,
            action: 'Updated admin profile',
            targetType: 'Admin',
            targetId: id,
            details: { email: responseData.email, name: responseData.name }
        })

        return NextResponse.json({ 
            message: 'Profile updated successfully', 
            admin: responseData 
        }, { status: 200 })

    } catch (error) {
        console.error('Update profile error:', error)
        return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
    }
}
