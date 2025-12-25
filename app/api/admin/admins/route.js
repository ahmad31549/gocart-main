import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function GET(request) {
    try {
        const admins = await prisma.admin.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json({ admins }, { status: 200 })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch admins' }, { status: 500 })
    }
}

export async function POST(request) {
    try {
        const body = await request.json()
        const { name, email, password, role } = body

        if (!name || !email || !password || !role) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
        }

        const existing = await prisma.admin.findUnique({ where: { email } })
        if (existing) {
            return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const admin = await prisma.admin.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role
            }
        })

        const { password: _, ...adminData } = admin

        await logAdminActivity({
            request,
            action: 'Created admin',
            targetType: 'Admin',
            targetId: admin.id,
            details: { name, email, role, isActive: true }
        })

        return NextResponse.json({ 
            message: 'Admin created successfully', 
            admin: adminData 
        }, { status: 201 })

    } catch (error) {
        console.error('Create admin error:', error)
        return NextResponse.json({ error: 'Failed to create admin' }, { status: 500 })
    }
}
