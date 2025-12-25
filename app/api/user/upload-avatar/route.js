import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

export async function POST(request) {
    try {
        const formData = await request.formData()
        const userId = formData.get('userId')
        const file = formData.get('file')

        if (!userId || !file) {
            return NextResponse.json(
                { error: 'User ID and file are required' },
                { status: 400 }
            )
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            return NextResponse.json(
                { error: 'File must be an image' },
                { status: 400 }
            )
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json(
                { error: 'File size must be less than 5MB' },
                { status: 400 }
            )
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Generate unique filename
        const timestamp = Date.now()
        const extension = file.name.split('.').pop()
        const filename = `avatar_${userId}_${timestamp}.${extension}`

        // Create uploads directory if it doesn't exist
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'avatars')
        if (!existsSync(uploadsDir)) {
            mkdirSync(uploadsDir, { recursive: true })
        }

        // Save file
        const filepath = join(uploadsDir, filename)
        await writeFile(filepath, buffer)

        // Update user in database
        const imageUrl = `/uploads/avatars/${filename}`
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { image: imageUrl },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                isBlocked: true
            }
        })

        return NextResponse.json(
            { 
                message: 'Profile picture updated successfully',
                user: updatedUser,
                imageUrl
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Upload avatar error:', error)
        return NextResponse.json(
            { error: 'Failed to upload profile picture' },
            { status: 500 }
        )
    }
}


















