import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function POST(request) {
    try {
        const formData = await request.formData()
        const files = formData.getAll('images')

        if (!files || files.length === 0) {
            return NextResponse.json(
                { error: 'No images provided' },
                { status: 400 }
            )
        }

        // Create uploads directory if it doesn't exist
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'products')
        if (!existsSync(uploadsDir)) {
            mkdirSync(uploadsDir, { recursive: true })
        }

        const uploadedImages = []

        for (const file of files) {
            if (file instanceof File && file.size > 0) {
                // Validate file type
                if (!file.type.startsWith('image/')) {
                    continue
                }

                // Validate file size (max 5MB)
                if (file.size > 5 * 1024 * 1024) {
                    continue
                }

                // Convert file to buffer
                const bytes = await file.arrayBuffer()
                const buffer = Buffer.from(bytes)

                // Generate unique filename
                const timestamp = Date.now()
                const randomStr = Math.random().toString(36).substring(2, 8)
                const extension = file.name.split('.').pop()
                const filename = `product_${timestamp}_${randomStr}.${extension}`

                // Save file
                const filepath = join(uploadsDir, filename)
                await writeFile(filepath, buffer)

                uploadedImages.push(`/uploads/products/${filename}`)
            }
        }

        if (uploadedImages.length === 0) {
            return NextResponse.json(
                { error: 'No valid images uploaded' },
                { status: 400 }
            )
        }

        await logAdminActivity({
            request,
            action: 'Uploaded product images',
            targetType: 'ProductMedia',
            details: { uploaded: uploadedImages.length }
        })

        return NextResponse.json(
            {
                message: 'Images uploaded successfully',
                images: uploadedImages
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Upload images error:', error)
        return NextResponse.json(
            { error: 'Failed to upload images' },
            { status: 500 }
        )
    }
}








