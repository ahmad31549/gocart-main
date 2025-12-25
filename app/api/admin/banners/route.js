import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { logAdminActivity } from '@/lib/adminActivityLogger'

export async function GET() {
    try {
        const banners = await prisma.banner.findMany()
        return NextResponse.json({ banners }, { status: 200 })
    } catch (error) {
        console.error('Fetch banners error:', error)
        return NextResponse.json({ error: 'Failed to fetch banners' }, { status: 500 })
    }
}

export async function POST(request) {
    try {
        const formData = await request.formData()
        const location = formData.get('location')
        
        if (!location) {
            return NextResponse.json({ error: 'Location is required' }, { status: 400 })
        }

        const title = formData.get('title')
        const subtitle = formData.get('subtitle')
        const description = formData.get('description')
        const price = formData.get('price')
        const buttonText = formData.get('buttonText')
        const buttonLink = formData.get('buttonLink')
        const bgColor = formData.get('bgColor')
        const textColor = formData.get('textColor')
        const isActive = formData.get('isActive') === 'true'

        // Handle Image Upload
        const imageFile = formData.get('image')
        let imageUrl = null

        if (imageFile && imageFile instanceof File && imageFile.size > 0) {
            const { writeFile } = await import('fs/promises')
            const { join } = await import('path')
            const { existsSync, mkdirSync } = await import('fs')
            
            // Create uploads directory
            const uploadsDir = join(process.cwd(), 'public', 'uploads', 'banners')
            if (!existsSync(uploadsDir)) {
                mkdirSync(uploadsDir, { recursive: true })
            }

            // Validate file type
            if (imageFile.type.startsWith('image/')) {
                 const bytes = await imageFile.arrayBuffer()
                 const buffer = Buffer.from(bytes)
                 
                 const timestamp = Date.now()
                 const randomStr = Math.random().toString(36).substring(2, 8)
                 const extension = imageFile.name.split('.').pop()
                 const filename = `banner_${location}_${timestamp}_${randomStr}.${extension}`
                 
                 await writeFile(join(uploadsDir, filename), buffer)
                 imageUrl = `/uploads/banners/${filename}`
            }
        } else if (typeof imageFile === 'string' && imageFile.trim()) {
            imageUrl = imageFile.trim()
        }

        // If no new image, try to keep existing one (fetched from DB inside update if undefined? No, user should send existing URL if not changing)
        // Actually, for upsert, if we don't provide image, it might fail or we should handle it. 
        // If imageUrl is null, we can query existing to see if it exists, or user must provide it.
        // But simpler: If imageUrl is null, don't update image field if it exists?
        // Upsert requires create data to have image.
        
        // Let's check if we have data to create/update
        const dataToUpdate = {
            title,
            subtitle,
            description,
            price,
            buttonText,
            buttonLink,
            bgColor,
            textColor,
            isActive
        }
        
        if (imageUrl) {
            dataToUpdate.image = imageUrl
        }

        // We need image for creation.
        // We can do findFirst first.
        const existingBanner = await prisma.banner.findUnique({
            where: { location }
        })

        if (!existingBanner && !imageUrl) {
             return NextResponse.json({ error: 'Image is required for creating a new banner' }, { status: 400 })
        }

        const banner = await prisma.banner.upsert({
            where: { location },
            update: dataToUpdate,
            create: {
                location,
                ...dataToUpdate,
                image: imageUrl || '' // Should not happen due to check above
            }
        })
        
        revalidatePath('/') 

        await logAdminActivity({
            request,
            action: 'Updated banner',
            targetType: 'Banner',
            targetId: banner.id,
            details: { location: banner.location, isActive: banner.isActive }
        })

        return NextResponse.json({ banner }, { status: 200 })

    } catch (error) {
        console.error('Update banner error:', error)
        return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 })
    }
}
