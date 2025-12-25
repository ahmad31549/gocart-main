import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function POST(request) {
    try {
        const { email, password } = await request.json()

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
        }

        const admin = await prisma.admin.findUnique({ where: { email } })

        if (!admin || !admin.isActive) {
            return NextResponse.json({ error: 'Invalid credentials or inactive account' }, { status: 401 })
        }

        const isPasswordValid = await bcrypt.compare(password, admin.password)

        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
        }

        // Generate JWT
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key')
        const token = await new SignJWT({ 
            id: admin.id, 
            email: admin.email, 
            role: admin.role 
        })
            .setProtectedHeader({ alg: 'HS256' })
            .setExpirationTime('24h')
            .sign(secret)

        const response = NextResponse.json({ 
            message: 'Login successful',
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                isActive: admin.isActive
            }
        }, { status: 200 })

        // Set Cookie
        response.cookies.set('admin_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 24 hours
            path: '/'
        })

        await logAdminActivity({
            request,
            adminId: admin.id,
            adminName: admin.name,
            adminEmail: admin.email,
            adminRole: admin.role,
            action: 'Logged in',
            targetType: 'Auth',
            details: {
                ip: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
            }
        })

        return response

    } catch (error) {
        console.error('Login error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

