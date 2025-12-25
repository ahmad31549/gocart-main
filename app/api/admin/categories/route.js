import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAdminActivity } from '@/lib/adminActivityLogger'

// Get all categories
export async function GET(request) {
    try {
        const categories = await prisma.category.findMany({
            include: {
                subcategories: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                products: {
                    select: {
                        id: true
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        })

        // Format categories with counts
        const formattedCategories = categories.map(category => ({
            id: category.id,
            name: category.name,
            description: category.description || '',
            image: category.image || '',
            subcategoryCount: category.subcategories.length,
            productCount: category.products.length,
            createdAt: category.createdAt
        }))

        return NextResponse.json(
            { categories: formattedCategories },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch categories error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch categories' },
            { status: 500 }
        )
    }
}

// Create new category
export async function POST(request) {
    try {
        const body = await request.json()
        const { name, description, image } = body

        console.log('Received category data:', { name, description, image })

        if (!name || !name.trim()) {
            return NextResponse.json(
                { error: 'Category name is required' },
                { status: 400 }
            )
        }

        // Check if category already exists (case-insensitive)
        // Fetch all categories and compare in JavaScript for better MySQL compatibility
        const allCategories = await prisma.category.findMany({
            select: { name: true }
        })
        
        const trimmedName = name.trim()
        const existingCategory = allCategories.find(
            cat => cat.name.toLowerCase() === trimmedName.toLowerCase()
        )

        if (existingCategory) {
            return NextResponse.json(
                { error: 'Category with this name already exists' },
                { status: 400 }
            )
        }

        const category = await prisma.category.create({
            data: {
                name: name.trim(),
                description: description?.trim() || null,
                image: image?.trim() || null
            },
            include: {
                subcategories: {
                    select: {
                        id: true
                    }
                },
                products: {
                    select: {
                        id: true
                    }
                }
            }
        })

        await logAdminActivity({
            request,
            action: 'Created category',
            targetType: 'Category',
            targetId: category.id,
            details: { name: category.name }
        })

        return NextResponse.json(
            { 
                message: 'Category created successfully',
                category: {
                    id: category.id,
                    name: category.name,
                    description: category.description || '',
                    image: category.image || '',
                    subcategoryCount: category.subcategories.length,
                    productCount: category.products.length
                }
            },
            { status: 201 }
        )
    } catch (error) {
        console.error('Create category error:', error)
        console.error('Error details:', {
            code: error.code,
            message: error.message,
            meta: error.meta
        })
        
        // Handle Prisma unique constraint error
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'Category with this name already exists' },
                { status: 400 }
            )
        }
        
        // Handle database connection errors
        if (error.code === 'P1001' || error.message?.includes('connect')) {
            return NextResponse.json(
                { error: 'Database connection failed. Please check your database connection.' },
                { status: 500 }
            )
        }
        
        return NextResponse.json(
            { 
                error: 'Failed to create category',
                message: error.message || 'Unknown error occurred',
                code: error.code,
                details: process.env.NODE_ENV === 'development' ? error.stack : undefined
            },
            { status: 500 }
        )
    }
}

