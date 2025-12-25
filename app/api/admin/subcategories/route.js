import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Get all subcategories (optionally filtered by categoryId)
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const categoryId = searchParams.get('categoryId')

        const where = {}
        if (categoryId) {
            where.categoryId = categoryId
        }

        const subcategories = await prisma.subcategory.findMany({
            where,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        })

        return NextResponse.json(
            { subcategories },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch subcategories error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch subcategories', subcategories: [] },
            { status: 500 }
        )
    }
}
