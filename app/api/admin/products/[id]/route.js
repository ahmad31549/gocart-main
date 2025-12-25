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

    const created = await prisma.category.create({
        data: {
            name: 'General',
            description: 'Auto-created category'
        },
        select: { id: true }
    })
    return created.id
}


// Get single product
export async function GET(request, context) {
    try {
        const { id } = await context.params

        const product = await prisma.product.findUnique({
            where: { id },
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
            }
        })

        if (!product) {
            return NextResponse.json(
                { error: 'Product not found' },
                { status: 404 }
            )
        }

        // Parse images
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

        return NextResponse.json(
            {
                product: {
                    ...product,
                    images: images
                }
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Get product error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch product' },
            { status: 500 }
        )
    }
}

// Update product
export async function PATCH(request, context) {
    try {
        const { id } = await context.params
        const formData = await request.formData()

        const name = formData.get('name')?.trim()
        const description = formData.get('description')?.trim()
        const mrp = toNumber(formData.get('mrp'))
        const price = toNumber(formData.get('price'))
        const categoryId = formData.get('categoryId')
        const subcategoryId = formData.get('subcategoryId') || null
        const stockQuantity = toNumber(formData.get('stockQuantity'))
        const lowStockThreshold = toNumber(formData.get('lowStockThreshold'))
        const inStockFlag = toBoolean(formData.get('inStock'))

        const resolvedCategoryId = await resolveCategoryId(categoryId)

        // Build update data object
        const updateData = {}
        if (name) updateData.name = name
        if (description) updateData.description = description
        if (Number.isFinite(mrp)) updateData.mrp = mrp
        if (Number.isFinite(price)) updateData.price = price
        if (resolvedCategoryId) updateData.categoryId = resolvedCategoryId
        if (subcategoryId !== undefined) updateData.subcategoryId = subcategoryId || null
        if (Number.isFinite(stockQuantity)) {
            updateData.stockQuantity = stockQuantity
            updateData.inStock = stockQuantity > 0
        }
        if (Number.isFinite(lowStockThreshold)) updateData.lowStockThreshold = lowStockThreshold
        if (inStockFlag !== null) updateData.inStock = inStockFlag

        // Handle image uploads if provided
        // Images can be either File objects or already uploaded URLs (strings)
        const imageFiles = formData.getAll('images')
        if (imageFiles && imageFiles.length > 0) {
            const imageUrls = []
            
            for (const item of imageFiles) {
                if (item instanceof File && item.size > 0) {
                    // This is a file - upload it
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
            
            if (imageUrls.length > 0) {
                updateData.images = imageUrls
            }
        }

        const product = await prisma.product.update({
            where: { id },
            data: updateData,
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
            action: 'Updated product',
            targetType: 'Product',
            targetId: id,
            details: { name: product.name, categoryId: product.categoryId }
        })

        return NextResponse.json(
            {
                message: 'Product updated successfully',
                product: {
                    ...product,
                    images: images
                }
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Update product error:', error)
        return NextResponse.json(
            { 
                error: 'Failed to update product',
                message: error.message
            },
            { status: 500 }
        )
    }
}

// Delete product
export async function DELETE(request, context) {
    try {
        const { id } = await context.params

        const existing = await prisma.product.findUnique({
            where: { id },
            select: { id: true, name: true, categoryId: true }
        })

        if (!existing) {
            return NextResponse.json(
                { error: 'Product not found' },
                { status: 404 }
            )
        }

        await prisma.product.delete({ where: { id } })

        await logAdminActivity({
            request,
            action: 'Deleted product',
            targetType: 'Product',
            targetId: id,
            details: { name: existing.name, categoryId: existing.categoryId }
        })

        return NextResponse.json(
            { message: 'Product deleted successfully' },
            { status: 200 }
        )
    } catch (error) {
        console.error('Delete product error:', error)
        return NextResponse.json(
            { error: 'Failed to delete product', message: error.message },
            { status: 500 }
        )
    }
}

