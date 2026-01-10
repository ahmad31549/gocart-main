import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// Public API to get all products (for shop page)
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get('category')
        const search = searchParams.get('search')

        const where = {}

        if (category) {
            where.category = {
                name: {
                    contains: category,
                }
            }
        }

        const products = await prisma.product.findMany({
            where,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                rating: {
                    select: {
                        rating: true,
                        review: true,
                        createdAt: true,
                        user: {
                            select: {
                                name: true,
                                image: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Filter by search term if provided
        let filteredProducts = products
        if (search) {
            const searchLower = search.toLowerCase()
            filteredProducts = products.filter(product =>
                product.name.toLowerCase().includes(searchLower) ||
                product.description.toLowerCase().includes(searchLower)
            )
        }

        // Format products with parsed images
        const formattedProducts = filteredProducts.map(product => {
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

            // If no images, use default
            if (images.length === 0) {
                images = ['/default-product.png']
            }

            return {
                id: product.id,
                name: product.name,
                description: product.description,
                mrp: product.mrp,
                price: product.price,
                images: images,
                video: product.video,
                category: product.category,
                inStock: product.inStock,
                stockQuantity: product.stockQuantity,
                rating: product.rating || [], 
                createdAt: product.createdAt
            }
        })

        return NextResponse.json(
            { products: formattedProducts },
            { status: 200 }
        )
    } catch (error) {
        console.error('Fetch products error:', error)
        // Return cached data or empty array on error
        return NextResponse.json(
            { products: [] },
            { status: 200 }
        )
    }
}


















