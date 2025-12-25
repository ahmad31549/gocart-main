import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
        const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')))
        const search = searchParams.get('search')?.trim()
        const role = searchParams.get('role')?.trim()
        const adminId = searchParams.get('adminId')?.trim()
        const actionQuery = searchParams.get('action')?.trim()

        const where = {}

        if (search) {
            where.OR = [
                { action: { contains: search, mode: 'insensitive' } },
                { targetType: { contains: search, mode: 'insensitive' } },
                { targetId: { contains: search, mode: 'insensitive' } },
                { adminName: { contains: search, mode: 'insensitive' } },
                { adminEmail: { contains: search, mode: 'insensitive' } }
            ]
        }

        if (role) {
            where.adminRole = role
        }

        if (adminId) {
            where.adminId = adminId
        }

        if (actionQuery) {
            where.action = { contains: actionQuery, mode: 'insensitive' }
        }

        const skip = (page - 1) * pageSize

        // If prisma client not regenerated yet, fail gracefully
        if (!prisma.adminActivity) {
            return NextResponse.json({
                activities: [],
                page,
                pageSize,
                total: 0,
                totalPages: 1,
                adminOptions: [],
                warning: 'AdminActivity model not generated. Run `npx prisma generate` and migrate.'
            })
        }

        const [activities, total, adminOptions] = await Promise.all([
            prisma.adminActivity.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                include: {
                    admin: {
                        select: { id: true, name: true, email: true, role: true, isActive: true }
                    }
                },
                skip,
                take: pageSize
            }),
            prisma.adminActivity.count({ where }),
            prisma.admin.findMany({
                select: { id: true, name: true, email: true, role: true, isActive: true },
                orderBy: { name: 'asc' }
            })
        ])

        return NextResponse.json({
            activities,
            page,
            pageSize,
            total,
            totalPages: Math.max(1, Math.ceil(total / pageSize)),
            adminOptions
        })
    } catch (error) {
        console.error('Fetch admin activity error:', error)

        // Graceful fallback if table does not exist yet
        const missingTable =
            error.code === 'P2021' ||
            error.code === 'P2022' ||
            error.message?.toLowerCase()?.includes('adminactivity')

        if (missingTable) {
            return NextResponse.json({
                activities: [],
                page: 1,
                pageSize: 20,
                total: 0,
                totalPages: 1,
                adminOptions: [],
                warning: 'AdminActivity table not found. Run `npx prisma migrate dev --name add_admin_activity` (or `prisma db push`) to create it.'
            })
        }

        return NextResponse.json({ error: 'Failed to load activity log' }, { status: 500 })
    }
}

