import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'
import bcrypt from 'bcryptjs'


const toNumber = (value) => {
    if (value === null || value === undefined) return null
    const num = Number(value)
    return Number.isFinite(num) ? num : null
}

const toBoolean = (value) => {
    if (value === null || value === undefined) return null
    if (typeof value === 'boolean') return value
    const normalized = String(value).toLowerCase()
    return ['true', '1', 'yes', 'on'].includes(normalized)
}


async function resolveCategoryId(categoryIdFromForm) {
    if (categoryIdFromForm) {
        const category = await prisma.category.findUnique({
            where: { id: categoryIdFromForm },
            select: { id: true }
        })
        if (category) return category.id
    }

    const existing = await prisma.category.findFirst({
        select: { id: true },
        orderBy: { createdAt: 'asc' }
    })
    if (existing) return existing.id

    // Create a default category if none exist to avoid hard failures
    const created = await prisma.category.create({
        data: {
            name: 'General',
            description: 'Auto-created category'
        },
        select: { id: true }
    })
    return created.id
}


// Get all products
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const categoryId = searchParams.get('categoryId')
        const where = {}
        if (categoryId) where.categoryId = categoryId

        const products = await prisma.product.findMany({
            where,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                subcategory: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                rating: {
                    select: {
                        rating: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Format products with parsed images
        const formattedProducts = products.map(product => {
            let images = []
            try {
                if (product.images) {
                    images = typeof product.images === 'string' 
                        ? JSON.parse(product.images) 
                        : product.images
                    if (!Array.isArray(images)) images = []
                }
            } catch (e) {
                images = []
            }

            // Calculate average rating
            const ratings = product.rating || []
            const avgRating = ratings.length > 0
                ? Math.round(ratings.reduce((acc, curr) => acc + curr.rating, 0) / ratings.length)
                : 0

            return {
                id: product.id,
                name: product.name,
                description: product.description,
                mrp: product.mrp,
                price: product.price,
                images: images,
                categoryId: product.categoryId,
                category: product.category,
                subcategoryId: product.subcategoryId,
                subcategory: product.subcategory,
                video: product.video,
                inStock: product.inStock,
                stockQuantity: product.stockQuantity,
                lowStockThreshold: product.lowStockThreshold,
                rating: avgRating,
                createdAt: product.createdAt,
                updatedAt: product.updatedAt
            }
        })

        return NextResponse.json(
            { products: formattedProducts },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch products error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch products', details: error.message },
            { status: 500 }
        )
    }
}

// Create new product
export async function POST(request) {
    try {
        const formData = await request.formData()
        
        const name = formData.get('name')?.trim()
        const description = formData.get('description')?.trim()
        const mrpInput = toNumber(formData.get('mrp'))
        const priceInput = toNumber(formData.get('price'))
        const categoryId = formData.get('categoryId')
        const subcategoryId = formData.get('subcategoryId') || null
        const stockQuantityInput = toNumber(formData.get('stockQuantity'))
        const lowStockThresholdInput = toNumber(formData.get('lowStockThreshold'))
        const inStockFlag = toBoolean(formData.get('inStock'))

        const resolvedCategoryId = await resolveCategoryId(categoryId)

        const price = priceInput
        const mrp = mrpInput ?? priceInput
        const stockQuantity = Number.isFinite(stockQuantityInput) ? stockQuantityInput : 0
        const lowStockThreshold = Number.isFinite(lowStockThresholdInput) ? lowStockThresholdInput : 10
        const inStock = inStockFlag !== null ? inStockFlag : stockQuantity > 0

        // Fill safe defaults to avoid hard fails
        const safeName = name || 'Untitled Product'
        const safeDescription = description || 'No description provided.'
        const safeCategoryId = resolvedCategoryId

        if (!Number.isFinite(price) || !Number.isFinite(mrp)) {
            return NextResponse.json(
                { error: 'Price or MRP is invalid or missing' },
                { status: 400 }
            )
        }


        // Handle image uploads
        // Images can be either File objects or already uploaded URLs (strings)
        const imageFiles = formData.getAll('images')
        const imageUrls = []
        let videoUrl = null
        
        // Handle Video Upload
        const videoFile = formData.get('video')
        if (videoFile && videoFile instanceof File && videoFile.size > 0) {
             const { writeFile } = await import('fs/promises')
             const { join } = await import('path')
             const { existsSync, mkdirSync } = await import('fs')
             
             // Create uploads directory
             const uploadsDir = join(process.cwd(), 'public', 'uploads', 'products')
             if (!existsSync(uploadsDir)) {
                 mkdirSync(uploadsDir, { recursive: true })
             }

             // Validate video type and size (50MB limit)
             if (videoFile.type.startsWith('video/') && videoFile.size <= 50 * 1024 * 1024) {
                 const bytes = await videoFile.arrayBuffer()
                 const buffer = Buffer.from(bytes)
                 
                 const timestamp = Date.now()
                 const randomStr = Math.random().toString(36).substring(2, 8)
                 const extension = videoFile.name.split('.').pop()
                 const filename = `video_${timestamp}_${randomStr}.${extension}`
                 
                 await writeFile(join(uploadsDir, filename), buffer)
                 videoUrl = `/uploads/products/${filename}`
             }
        } else if (typeof videoFile === 'string' && videoFile.trim()) {
            videoUrl = videoFile.trim()
        }

        if (imageFiles && imageFiles.length > 0) {
            for (const item of imageFiles) {
                if (item instanceof File && item.size > 0) {
                    // This is a file - we need to upload it first
                    // For now, save it locally
                    const { writeFile } = await import('fs/promises')
                    const { join } = await import('path')
                    const { existsSync, mkdirSync } = await import('fs')
                    
                    // Create uploads directory if it doesn't exist
                    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'products')
                    if (!existsSync(uploadsDir)) {
                        mkdirSync(uploadsDir, { recursive: true })
                    }

                    // Validate file type
                    if (!item.type.startsWith('image/')) {
                        continue
                    }

                    // Validate file size (max 5MB)
                    if (item.size > 5 * 1024 * 1024) {
                        continue
                    }

                    // Convert file to buffer
                    const bytes = await item.arrayBuffer()
                    const buffer = Buffer.from(bytes)

                    // Generate unique filename
                    const timestamp = Date.now()
                    const randomStr = Math.random().toString(36).substring(2, 8)
                    const extension = item.name.split('.').pop()
                    const filename = `product_${timestamp}_${randomStr}.${extension}`

                    // Save file
                    const filepath = join(uploadsDir, filename)
                    await writeFile(filepath, buffer)

                    imageUrls.push(`/uploads/products/${filename}`)
                } else if (typeof item === 'string' && item.trim()) {
                    // This is already an uploaded URL
                    imageUrls.push(item.trim())
                }
            }
        }

        // If no images provided, use default
        if (imageUrls.length === 0) {
            imageUrls.push('/default-product.png')
        }

        const product = await prisma.product.create({
            data: {
                name: safeName,
                description: safeDescription,
                mrp,
                price,
                images: imageUrls,
                video: videoUrl || null,
                categoryId: safeCategoryId,
                stockQuantity,
                lowStockThreshold,
                inStock
            },
            include: {
                category: {
                    select: {
                        id: true,
                        name: true
                    }
                },
            }
        })

        // Parse images for response
        let images = []
        try {
            images = typeof product.images === 'string' 
                ? JSON.parse(product.images) 
                : product.images
        } catch (e) {
            images = []
        }

        await logAdminActivity({
            request,
            action: 'Created product',
            targetType: 'Product',
            targetId: product.id,
            details: { name: product.name, price: product.price, categoryId }
        })

        return NextResponse.json(
            {
                message: 'Product created successfully',
                product: {
                    ...product,
                    images: images
                }
            },
            { status: 201 }
        )
    } catch (error) {
        console.error('Create product error:', error)
        return NextResponse.json(
            { 
                error: 'Failed to create product',
                message: error.message
            },
            { status: 500 }
        )
    }
}

